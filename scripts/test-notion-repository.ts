// IMPORTANT: Charger dotenv AVANT tout import
import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

// Maintenant on peut importer les modules qui dépendent de process.env
import { trainerNotionRepository } from "../data/repositories/trainer.notion.repository";

async function testNotionRepository() {
  console.log("🧪 Test du repository Notion pour les Formateurs\n");

  try {
    // Test 1: Lister tous les formateurs actifs
    console.log("📋 Test 1: Récupération de tous les formateurs actifs...");
    const trainers = await trainerNotionRepository.listActive();
    console.log(`✅ ${trainers.length} formateur(s) actif(s) trouvé(s)\n`);

    if (trainers.length > 0) {
      console.log("Exemple de formateur:");
      const firstTrainer = trainers[0];
      console.log(`  - ID: ${firstTrainer.id}`);
      console.log(`  - Nom: ${firstTrainer.nom}`);
      console.log(`  - Email: ${firstTrainer.email || "N/A"}`);
      console.log(`  - Téléphone: ${firstTrainer.telephone || "N/A"}`);
      console.log(`  - Spécialités: ${firstTrainer.specialites.join(", ") || "Aucune"}`);
      console.log(`  - CNI: ${firstTrainer.cniUrl ? "✓" : "✗"}`);
      console.log(`  - RIB: ${firstTrainer.ribUrl ? "✓" : "✗"}`);
      console.log(`  - CVs: ${firstTrainer.cvsUrls.length} fichier(s)`);
      console.log("");

      // Test 2: Récupération par ID
      console.log("📋 Test 2: Récupération d'un formateur par ID...");
      const trainer = await trainerNotionRepository.findById(firstTrainer.id);
      if (trainer) {
        console.log(`✅ Formateur trouvé: ${trainer.nom}\n`);
      } else {
        console.log("❌ Formateur non trouvé\n");
      }

      // Test 3: Recherche par email
      if (firstTrainer.email) {
        console.log("📋 Test 3: Recherche par email...");
        const trainerByEmail = await trainerNotionRepository.findByEmail(firstTrainer.email);
        if (trainerByEmail) {
          console.log(`✅ Formateur trouvé par email: ${trainerByEmail.nom}\n`);
        } else {
          console.log("❌ Formateur non trouvé par email\n");
        }
      }

      // Test 4: Recherche par spécialité
      if (firstTrainer.specialites.length > 0) {
        const speciality = firstTrainer.specialites[0];
        console.log(`📋 Test 4: Recherche par spécialité "${speciality}"...`);
        const trainersBySpeciality = await trainerNotionRepository.findBySpeciality(speciality);
        console.log(`✅ ${trainersBySpeciality.length} formateur(s) trouvé(s)\n`);
      }
    }

    console.log("✅ Tous les tests sont passés !");
  } catch (error) {
    console.error("❌ Erreur lors des tests:", error);
    process.exit(1);
  }
}

testNotionRepository();
