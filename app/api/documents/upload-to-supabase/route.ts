import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { trainerNotionRepository } from "@/data/repositories/trainer.notion.repository";
import { documentNotionRepository } from "@/data/repositories/document.notion.repository";
import { Client } from "@notionhq/client";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import { nanoid } from "nanoid";

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

export async function POST(request: NextRequest) {
  try {
    // 1. Vérifier l'authentification
    const clerkUser = await currentUser();
    if (!clerkUser) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const email = clerkUser.emailAddresses[0]?.emailAddress;
    if (!email) {
      return NextResponse.json({ error: "Email non trouvé" }, { status: 400 });
    }

    // 2. Récupérer le formateur
    const trainer = await trainerNotionRepository.findByEmail(email);
    if (!trainer) {
      return NextResponse.json(
        { error: "Formateur non trouvé" },
        { status: 404 }
      );
    }

    // 3. Parser le FormData
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const documentType = formData.get("documentType") as string;

    if (!file || !documentType) {
      return NextResponse.json(
        { error: "Fichier ou type de document manquant" },
        { status: 400 }
      );
    }

    // 4. Valider le fichier
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Format non autorisé. Utilisez PDF, JPG ou PNG" },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Le fichier ne doit pas dépasser 10 Mo" },
        { status: 400 }
      );
    }

    // 5. Uploader vers Supabase Storage
    const fileExt = file.name.split(".").pop();
    const fileName = `${trainer.id}/${documentType}/${nanoid()}.${fileExt}`;
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(env.SUPABASE_STORAGE_BUCKET)
      .upload(fileName, fileBuffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      console.error("Erreur upload Supabase:", uploadError);
      return NextResponse.json(
        { error: "Erreur lors de l'upload vers Supabase" },
        { status: 500 }
      );
    }

    // 6. Générer une URL publique
    const { data: publicUrlData } = supabase.storage
      .from(env.SUPABASE_STORAGE_BUCKET)
      .getPublicUrl(uploadData.path);

    const publicUrl = publicUrlData.publicUrl;

    // 7. Récupérer le document Notion du formateur
    const documents = await documentNotionRepository.findByFormateur(trainer.id);
    const documentId = documents[0]?.id;

    if (!documentId) {
      return NextResponse.json(
        {
          error:
            "Aucun document Notion trouvé. Contactez l'administrateur.",
        },
        { status: 404 }
      );
    }

    // 8. Mapper le type de document vers la propriété Notion
    const propertyMap: Record<string, string> = {
      cni: "CNI",
      rib: "RIB",
      cv: "CVs",
      diplome: "Diplome",
      "attestation-insee": "Attestation INSEE",
      "attestation-vigilance": "Attestation Vigilance",
      "attestation-secu": "Attestation Sécu",
      b3: "B3",
      "rc-pro": "RC PRO",
    };

    const propertyName = propertyMap[documentType];
    if (!propertyName) {
      return NextResponse.json(
        { error: "Type de document invalide" },
        { status: 400 }
      );
    }

    // 9. Mettre à jour la page Notion avec le fichier
    await notion.pages.update({
      page_id: documentId,
      properties: {
        [propertyName]: {
          files: [
            {
              type: "external",
              name: file.name,
              external: {
                url: publicUrl,
              },
            },
          ],
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Document uploadé avec succès",
      url: publicUrl,
    });
  } catch (error) {
    console.error("Erreur upload document:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'upload" },
      { status: 500 }
    );
  }
}
