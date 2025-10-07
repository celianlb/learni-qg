import "dotenv/config";
import { planningNotionRepository } from "../data/repositories/planning.notion.repository";

async function checkMissionsWithoutTrainer() {
  console.log("🔍 Vérification des missions sans formateur...\n");

  try {
    // Récupérer toutes les missions
    const allPlanning = await planningNotionRepository.listAll();
    console.log(`✅ Total de missions: ${allPlanning.length}`);

    // Filtrer celles sans formateur
    const withoutTrainer = allPlanning.filter((p) => !p.formateurId);
    console.log(`✅ Missions sans formateur: ${withoutTrainer.length}\n`);

    if (withoutTrainer.length > 0) {
      console.log("📋 Liste des missions sans formateur:\n");
      withoutTrainer.slice(0, 10).forEach((mission, index) => {
        console.log(`${index + 1}. ${mission.nom}`);
        console.log(`   ID: ${mission.id}`);
        console.log(`   Date: ${mission.date?.toLocaleDateString("fr-FR") || "N/A"}`);
        console.log(`   Status: ${mission.status || "N/A"}`);
        console.log(`   Formateur ID: ${mission.formateurId || "NULL"}`);
        console.log();
      });

      if (withoutTrainer.length > 10) {
        console.log(`... et ${withoutTrainer.length - 10} autres\n`);
      }
    } else {
      console.log("⚠️  Aucune mission sans formateur trouvée");
      console.log("\n📊 Analyse:");
      const withTrainer = allPlanning.filter((p) => p.formateurId);
      console.log(`   - Missions avec formateur: ${withTrainer.length}`);
      console.log(`   - Missions sans formateur: ${withoutTrainer.length}`);

      if (allPlanning.length > 0) {
        console.log("\n📋 Exemple de mission avec formateur:");
        const example = withTrainer[0];
        console.log(`   Nom: ${example.nom}`);
        console.log(`   Formateur ID: ${example.formateurId}`);
      }
    }
  } catch (error) {
    console.error("❌ Erreur:", error);
  }
}

checkMissionsWithoutTrainer();
