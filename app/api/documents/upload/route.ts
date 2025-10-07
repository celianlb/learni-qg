import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { trainerNotionRepository } from "@/data/repositories/trainer.notion.repository";
import { documentNotionRepository } from "@/data/repositories/document.notion.repository";
import { Client } from "@notionhq/client";
import { z } from "zod";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

const UploadSchema = z.object({
  documentType: z.enum([
    "cni",
    "rib",
    "cv",
    "diplome",
    "attestation-insee",
    "attestation-vigilance",
    "attestation-secu",
    "b3",
    "nda",
    "rc-pro",
  ]),
  fileUrl: z.string().url(),
  fileName: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    // Vérifier l'authentification
    const clerkUser = await currentUser();
    if (!clerkUser) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const email = clerkUser.emailAddresses[0]?.emailAddress;
    if (!email) {
      return NextResponse.json({ error: "Email non trouvé" }, { status: 400 });
    }

    // Récupérer le formateur
    const trainer = await trainerNotionRepository.findByEmail(email);
    if (!trainer) {
      return NextResponse.json(
        { error: "Formateur non trouvé" },
        { status: 404 }
      );
    }

    // Parser la requête
    const body = await request.json();
    const { documentType, fileUrl, fileName } = UploadSchema.parse(body);

    // Récupérer le document existant du formateur
    const documents = await documentNotionRepository.findByFormateur(trainer.id);
    let documentId = documents[0]?.id;

    // Si aucun document n'existe, créer une nouvelle page dans Notion
    if (!documentId) {
      return NextResponse.json(
        {
          error:
            "Aucun document existant trouvé. Contactez l'administrateur pour créer votre profil document.",
        },
        { status: 404 }
      );
    }

    // Mapper le type de document vers la propriété Notion
    const propertyMap: Record<string, string> = {
      cni: "CNI",
      rib: "RIB",
      cv: "CVs",
      diplome: "Diplome",
      "attestation-insee": "Attestation INSEE",
      "attestation-vigilance": "Attestation Vigilance",
      "attestation-secu": "Attestation Sécu",
      b3: "B3",
      nda: "NDA",
      "rc-pro": "RC PRO",
    };

    const propertyName = propertyMap[documentType];

    // Mettre à jour la page Notion avec le nouveau fichier
    // IMPORTANT: L'API Notion nécessite une URL publique hébergée
    await notion.pages.update({
      page_id: documentId,
      properties: {
        [propertyName]: {
          files: [
            {
              type: "external",
              name: fileName,
              external: {
                url: fileUrl,
              },
            },
          ],
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Document mis à jour avec succès",
    });
  } catch (error) {
    console.error("Erreur upload document:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Données invalides", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Erreur lors de l'upload" },
      { status: 500 }
    );
  }
}
