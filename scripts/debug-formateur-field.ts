import "dotenv/config";
import { planningNotionRepository } from "../data/repositories/planning.notion.repository";

async function debugFormateurField() {
  console.log("🔍 Analyse du champ Formateur...\n");

  try {
    const allPlanning = await planningNotionRepository.listAll();
    console.log(`Total missions: ${allPlanning.length}\n`);

    // Analyser les différents cas
    const withFormateur = allPlanning.filter((p) => p.formateurId);
    const withoutFormateur = allPlanning.filter((p) => !p.formateurId);

    console.log("📊 Statistiques:");
    console.log(`   Avec formateur (formateurId truthy): ${withFormateur.length}`);
    console.log(`   Sans formateur (formateurId falsy): ${withoutFormateur.length}\n`);

    // Afficher quelques exemples
    console.log("📋 Exemples de missions AVEC formateur:");
    withFormateur.slice(0, 3).forEach((m) => {
      console.log(`   - ${m.nom}`);
      console.log(`     formateurId: "${m.formateurId}" (type: ${typeof m.formateurId})`);
    });

    console.log("\n📋 Exemples de missions SANS formateur:");
    withoutFormateur.slice(0, 3).forEach((m) => {
      console.log(`   - ${m.nom}`);
      console.log(`     formateurId: "${m.formateurId}" (type: ${typeof m.formateurId})`);
    });

    // Chercher spécifiquement "Initiation programmation"
    console.log("\n🔎 Recherche de 'Initiation programmation':");
    const initProg = allPlanning.find((p) =>
      p.nom.toLowerCase().includes("initiation")
    );
    if (initProg) {
      console.log(`   ✅ Trouvée: ${initProg.nom}`);
      console.log(`   formateurId: ${JSON.stringify(initProg.formateurId)}`);
      console.log(`   Date: ${initProg.date?.toLocaleDateString("fr-FR")}`);
      console.log(`   Filtre !formateurId: ${!initProg.formateurId}`);
    } else {
      console.log("   ❌ Non trouvée");
    }
  } catch (error) {
    console.error("❌ Erreur:", error);
  }
}

debugFormateurField();
