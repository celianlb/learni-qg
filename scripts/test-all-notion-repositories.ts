// IMPORTANT: Charger dotenv AVANT tout import
import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(process.cwd(), ".env.local") });

// Maintenant on peut importer les modules
import { trainerNotionRepository } from "../data/repositories/trainer.notion.repository";
import { planningNotionRepository } from "../data/repositories/planning.notion.repository";
import { documentNotionRepository } from "../data/repositories/document.notion.repository";

async function testAllRepositories() {
  console.log("🧪 Test de tous les repositories Notion\n");
  console.log("=".repeat(80));

  try {
    // ========== TEST FORMATEURS ==========
    console.log("\n📋 TEST FORMATEURS");
    console.log("-".repeat(80));

    const trainers = await trainerNotionRepository.listActive();
    console.log(`✅ ${trainers.length} formateur(s) actif(s) trouvé(s)`);

    if (trainers.length > 0) {
      const firstTrainer = trainers[0];
      console.log(`\nExemple: ${firstTrainer.nom}`);
      console.log(`  - ID: ${firstTrainer.id}`);
      console.log(`  - Email: ${firstTrainer.email || "N/A"}`);
      console.log(`  - Spécialités: ${firstTrainer.specialites.join(", ") || "Aucune"}`);
    }

    // ========== TEST DOCUMENTS ==========
    console.log("\n\n📋 TEST DOCUMENTS FREELANCE");
    console.log("-".repeat(80));

    const documents = await documentNotionRepository.listAll();
    console.log(`✅ ${documents.length} document(s) freelance trouvé(s)`);

    if (documents.length > 0) {
      const firstDoc = documents[0];
      console.log(`\nExemple: ${firstDoc.idCustom}`);
      console.log(`  - ID: ${firstDoc.id}`);
      console.log(`  - Nom: ${firstDoc.nomComplet || "N/A"}`);
      console.log(`  - Email: ${firstDoc.email || "N/A"}`);
      console.log(`  - Niveau traitement: ${firstDoc.niveauTraitement || "N/A"}`);
      console.log(`  - CNI: ${firstDoc.cniUrls.length} fichier(s)`);
      console.log(`  - RIB: ${firstDoc.ribUrls.length} fichier(s)`);
    }

    // ========== TEST PLANNING ==========
    console.log("\n\n📋 TEST PLANNING");
    console.log("-".repeat(80));

    const allPlanning = await planningNotionRepository.listAll();
    console.log(`✅ ${allPlanning.length} session(s) de planning trouvée(s)`);

    if (allPlanning.length > 0) {
      const firstSession = allPlanning[0];
      console.log(`\nExemple: ${firstSession.nom}`);
      console.log(`  - ID: ${firstSession.id}`);
      console.log(`  - Date: ${firstSession.date?.toLocaleDateString("fr-FR") || "N/A"}`);
      console.log(`  - Status: ${firstSession.status || "N/A"}`);
      console.log(`  - TJM: ${firstSession.tjmFormateur ? firstSession.tjmFormateur + "€" : "N/A"}`);
      console.log(`  - BDC reçu: ${firstSession.bdc ? "Oui" : "Non"}`);
    }

    // Test sessions futures
    const upcomingSessions = await planningNotionRepository.findUpcoming();
    console.log(`\n✅ ${upcomingSessions.length} session(s) future(s)`);

    // ========== TEST RELATIONS ==========
    console.log("\n\n📋 TEST RELATIONS");
    console.log("-".repeat(80));

    if (trainers.length > 0 && allPlanning.length > 0) {
      // Trouver un formateur qui a des sessions
      const trainerWithSessions = trainers.find(t => {
        const sessions = allPlanning.filter(p => p.formateurId === t.id);
        return sessions.length > 0;
      });

      if (trainerWithSessions) {
        const sessions = await planningNotionRepository.findByFormateur(trainerWithSessions.id);
        console.log(`✅ Formateur "${trainerWithSessions.nom}" a ${sessions.length} session(s)`);
      }
    }

    // ========== RÉSUMÉ ==========
    console.log("\n\n" + "=".repeat(80));
    console.log("📊 RÉSUMÉ");
    console.log("=".repeat(80));
    console.log(`✅ Formateurs actifs: ${trainers.length}`);
    console.log(`✅ Documents freelance: ${documents.length}`);
    console.log(`✅ Sessions planning: ${allPlanning.length}`);
    console.log(`✅ Sessions futures: ${upcomingSessions.length}`);
    console.log("\n✅ TOUS LES TESTS SONT PASSÉS ! 🎉\n");

  } catch (error) {
    console.error("\n❌ Erreur lors des tests:", error);
    process.exit(1);
  }
}

testAllRepositories();
