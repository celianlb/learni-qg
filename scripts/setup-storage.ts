import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { z } from "zod";
import { resolve } from "path";

// Charger les variables d'environnement
config({ path: resolve(process.cwd(), ".env.local") });

const EnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_STORAGE_BUCKET: z.string().default("skool-documents"),
});

const env = EnvSchema.parse(process.env);

/**
 * Script pour créer le bucket de stockage Supabase si il n'existe pas
 */
async function setupStorage() {
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  try {
    // Vérifier si le bucket existe
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();

    if (listError) {
      console.error("❌ Erreur lors de la récupération des buckets:", listError);
      process.exit(1);
    }

    const bucketExists = buckets?.some((b) => b.name === env.SUPABASE_STORAGE_BUCKET);

    if (bucketExists) {
      console.log(`✅ Le bucket "${env.SUPABASE_STORAGE_BUCKET}" existe déjà`);
      return;
    }

    // Créer le bucket (privé par défaut)
    const { data, error } = await supabase.storage.createBucket(env.SUPABASE_STORAGE_BUCKET, {
      public: false,
      fileSizeLimit: 10485760, // 10 MB
      allowedMimeTypes: [
        "application/pdf",
        "image/jpeg",
        "image/jpg",
        "image/png",
      ],
    });

    if (error) {
      console.error("❌ Erreur lors de la création du bucket:", error);
      process.exit(1);
    }

    console.log(`✅ Bucket "${env.SUPABASE_STORAGE_BUCKET}" créé avec succès !`);
  } catch (error) {
    console.error("❌ Erreur:", error);
    process.exit(1);
  }
}

setupStorage();
