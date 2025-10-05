"use server";

import { requireTrainerProfile } from "@/lib/auth";
import { trainerDocumentRepository } from "@/data/repositories/document.repository";
import { revalidatePath } from "next/cache";
import { supabaseStorage } from "@/adapters/storage.supabase";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Server Action : Upload d'un document
 */
export async function uploadDocument(formData: FormData): Promise<ActionResult<{ documentId: string }>> {
  try {
    const { trainer } = await requireTrainerProfile();

    // Récupérer les données du formulaire
    const file = formData.get("file") as File;
    const typeId = formData.get("typeId") as string;
    const issuedAt = formData.get("issuedAt") as string | null;

    if (!file || !typeId) {
      return { success: false, error: "Fichier et type de document requis" };
    }

    // Vérifier la taille du fichier (max 10 Mo)
    const maxSize = 10 * 1024 * 1024; // 10 MB
    if (file.size > maxSize) {
      return { success: false, error: "Le fichier ne doit pas dépasser 10 Mo" };
    }

    // Vérifier le type de fichier
    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      return { success: false, error: "Format non supporté. Utilisez PDF, JPG ou PNG" };
    }

    // Générer un nom de fichier unique
    const timestamp = Date.now();
    const extension = file.name.split(".").pop();
    const fileName = `${trainer.id}/${typeId}/${timestamp}.${extension}`;

    // Upload vers Supabase Storage
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const fileUrl = await supabaseStorage.uploadDocument(fileName, buffer, file.type);

    // Créer ou mettre à jour le document dans la DB
    const issuedDate = issuedAt ? new Date(issuedAt) : undefined;

    const document = await trainerDocumentRepository.create({
      trainerId: trainer.id,
      typeId,
      fileUrl,
      issuedAt: issuedDate,
    });

    // Revalider la page des documents
    revalidatePath("/documents");

    return {
      success: true,
      data: { documentId: document.id },
    };
  } catch (error) {
    console.error("uploadDocument error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur lors de l'upload"
    };
  }
}

/**
 * Server Action : Suppression d'un document
 */
export async function deleteDocument(documentId: string): Promise<ActionResult<{ deleted: boolean }>> {
  try {
    const { trainer } = await requireTrainerProfile();

    // TODO: Vérifier que le document appartient bien au formateur
    // TODO: Supprimer le fichier de Supabase Storage
    // TODO: Supprimer l'entrée en DB

    revalidatePath("/documents");

    return {
      success: true,
      data: { deleted: true },
    };
  } catch (error) {
    console.error("deleteDocument error:", error);
    return {
      success: false,
      error: "Erreur lors de la suppression"
    };
  }
}
