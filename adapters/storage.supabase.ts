import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

export type UploadFileParams = {
  file: File | Buffer;
  folder: string;
  fileName: string;
};

export type UploadFileResult = {
  url: string;
  path: string;
};

/**
 * Upload un fichier vers Supabase Storage (bucket privé)
 */
export async function uploadFile({
  file,
  folder,
  fileName,
}: UploadFileParams): Promise<UploadFileResult> {
  const bucket = env.SUPABASE_STORAGE_BUCKET;
  const filePath = `${folder}/${fileName}`;

  const { data, error } = await supabase.storage.from(bucket).upload(filePath, file, {
    upsert: false,
  });

  if (error) {
    console.error("Supabase upload error:", error);
    throw new Error("FILE_UPLOAD_FAILED");
  }

  // Générer une URL signée (valide 1 heure par défaut)
  const { data: signedData } = await supabase.storage
    .from(bucket)
    .createSignedUrl(data.path, 3600);

  if (!signedData?.signedUrl) {
    throw new Error("SIGNED_URL_GENERATION_FAILED");
  }

  return {
    url: signedData.signedUrl,
    path: data.path,
  };
}

/**
 * Génère une URL signée pour un fichier existant
 */
export async function getSignedUrl(path: string, expiresIn: number = 3600): Promise<string> {
  const bucket = env.SUPABASE_STORAGE_BUCKET;

  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);

  if (error || !data?.signedUrl) {
    console.error("Signed URL error:", error);
    throw new Error("SIGNED_URL_GENERATION_FAILED");
  }

  return data.signedUrl;
}

/**
 * Supprime un fichier
 */
export async function deleteFile(path: string): Promise<void> {
  const bucket = env.SUPABASE_STORAGE_BUCKET;

  const { error } = await supabase.storage.from(bucket).remove([path]);

  if (error) {
    console.error("Supabase delete error:", error);
    throw new Error("FILE_DELETE_FAILED");
  }
}

/**
 * Upload un document et retourne le path (pas d'URL signée car stocké en DB)
 */
export async function uploadDocument(
  filePath: string,
  buffer: Buffer,
  contentType: string
): Promise<string> {
  const bucket = env.SUPABASE_STORAGE_BUCKET;

  const { data, error } = await supabase.storage.from(bucket).upload(filePath, buffer, {
    contentType,
    upsert: true, // Remplace si existe déjà
  });

  if (error) {
    console.error("Supabase document upload error:", error);
    throw new Error("DOCUMENT_UPLOAD_FAILED");
  }

  // Retourner le chemin complet (sera utilisé pour générer des URLs signées)
  return data.path;
}

// Export objet pour faciliter les imports
export const supabaseStorage = {
  uploadFile,
  getSignedUrl,
  deleteFile,
  uploadDocument,
};
