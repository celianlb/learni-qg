import "dotenv/config";
import { trainerNotionRepository } from "../data/repositories/trainer.notion.repository";

async function findTrainerByEmail() {
  const email = "celianlebacle06@gmail.com";
  console.log(`🔍 Recherche du formateur avec email: ${email}\n`);

  try {
    const trainer = await trainerNotionRepository.findByEmail(email);

    if (trainer) {
      console.log("✅ Formateur trouvé:");
      console.log(JSON.stringify(trainer, null, 2));
    } else {
      console.log("❌ Aucun formateur trouvé avec cet email");
    }
  } catch (error) {
    console.error("❌ Erreur:", error);
  }
}

findTrainerByEmail();
