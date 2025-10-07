import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const bucketName = process.env.SUPABASE_STORAGE_BUCKET || "skool-documents";

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupBucket() {
  console.log("🔧 Configuration du bucket Supabase...\n");

  try {
    // Vérifier si le bucket existe
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();

    if (listError) {
      console.error("❌ Erreur lors de la récupération des buckets:", listError);
      return;
    }

    const existingBucket = buckets?.find((b) => b.name === bucketName);

    if (existingBucket) {
      console.log(`✅ Le bucket "${bucketName}" existe déjà`);
      console.log(`   Public: ${existingBucket.public ? "OUI ✅" : "NON ❌"}`);

      if (!existingBucket.public) {
        console.log("\n⚠️  ATTENTION: Le bucket doit être PUBLIC pour que Notion puisse accéder aux URLs");
        console.log("\n📝 Pour le rendre public:");
        console.log(`   1. Aller sur: https://supabase.com/dashboard/project/${supabaseUrl.split(".")[0].replace("https://", "")}/storage/buckets`);
        console.log(`   2. Sélectionner le bucket "${bucketName}"`);
        console.log("   3. Configuration → Make bucket public");
      }
    } else {
      console.log(`📦 Création du bucket "${bucketName}" (public)...`);

      const { data, error: createError } = await supabase.storage.createBucket(bucketName, {
        public: true,
        fileSizeLimit: 10485760, // 10 Mo
        allowedMimeTypes: [
          "application/pdf",
          "image/jpeg",
          "image/png",
          "image/jpg",
        ],
      });

      if (createError) {
        console.error("❌ Erreur lors de la création du bucket:", createError);
        return;
      }

      console.log("✅ Bucket créé avec succès (public)");
    }

    console.log("\n✨ Configuration terminée !");
  } catch (error) {
    console.error("❌ Erreur:", error);
  }
}

setupBucket();
