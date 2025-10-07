import "dotenv/config";
import { planningNotionRepository } from "../data/repositories/planning.notion.repository";

async function testWithoutTrainerFilter() {
  console.log("🔍 Test du filtre sans formateur...\n");

  try {
    const missions = await planningNotionRepository.findWithoutTrainer();
    console.log(`✅ ${missions.length} missions trouvées avec le filtre\n`);

    // Afficher les 10 premières en octobre/novembre 2025
    const octobreNovembre = missions.filter((m) => {
      if (!m.date) return false;
      const month = m.date.getMonth();
      const year = m.date.getFullYear();
      return (month === 9 || month === 10) && year === 2025; // 9 = octobre, 10 = novembre
    });

    console.log(`📅 Missions en octobre/novembre 2025: ${octobreNovembre.length}\n`);

    octobreNovembre.slice(0, 10).forEach((m) => {
      console.log(`- ${m.nom}`);
      console.log(`  Date: ${m.date?.toLocaleDateString("fr-FR")}`);
      console.log(`  Formateur ID: ${m.formateurId || "NULL"}`);
      console.log();
    });

    // Chercher "initiation"
    const initiation = missions.find((m) =>
      m.nom.toLowerCase().includes("initiation")
    );
    if (initiation) {
      console.log("🔎 Mission 'Initiation' trouvée:");
      console.log(`  Nom: ${initiation.nom}`);
      console.log(`  Date: ${initiation.date?.toLocaleDateString("fr-FR")}`);
      console.log(`  Formateur ID: ${initiation.formateurId || "NULL"}`);
    } else {
      console.log("❌ Aucune mission 'Initiation' trouvée dans les résultats");
    }
  } catch (error) {
    console.error("❌ Erreur:", error);
  }
}

testWithoutTrainerFilter();
