import "dotenv/config";
import { trainerNotionRepository } from "../data/repositories/trainer.notion.repository";

async function checkSansFormateurId() {
  console.log("🔍 Recherche du formateur 'SANS FORMATEUR'...\n");

  try {
    const trainers = await trainerNotionRepository.listActive();

    // Chercher un formateur avec "SANS" dans le nom
    const sansFormateur = trainers.find(t =>
      t.nom.toUpperCase().includes("SANS")
    );

    if (sansFormateur) {
      console.log("✅ Formateur 'SANS FORMATEUR' trouvé:");
      console.log(`   ID: ${sansFormateur.id}`);
      console.log(`   Nom: ${sansFormateur.nom}`);
      console.log(`   Email: ${sansFormateur.email || "N/A"}`);
      console.log(`   Actif: ${sansFormateur.actif}`);
    } else {
      console.log("❌ Aucun formateur avec 'SANS' trouvé");

      // Afficher tous les formateurs
      console.log("\n📋 Tous les formateurs actifs:");
      trainers.slice(0, 10).forEach(t => {
        console.log(`   - ${t.nom} (${t.id})`);
      });
    }
  } catch (error) {
    console.error("❌ Erreur:", error);
  }
}

checkSansFormateurId();
