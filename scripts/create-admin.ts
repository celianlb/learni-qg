/**
 * Script pour créer un compte administrateur
 * Usage: pnpm tsx scripts/create-admin.ts <email>
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2];

  if (!email) {
    console.error("❌ Usage: pnpm tsx scripts/create-admin.ts <email>");
    process.exit(1);
  }

  console.log(`\n🔧 Création d'un compte administrateur pour: ${email}\n`);

  // Vérifier si l'utilisateur existe déjà
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    // Mettre à jour le rôle
    const updatedUser = await prisma.user.update({
      where: { email },
      data: { role: "ADMIN" },
    });

    console.log("✅ Utilisateur existant mis à jour en tant qu'ADMIN");
    console.log(`   ID: ${updatedUser.id}`);
    console.log(`   Email: ${updatedUser.email}`);
    console.log(`   Rôle: ${updatedUser.role}`);

    // Vérifier si un profil trainer existe, sinon le créer
    const existingTrainer = await prisma.trainer.findUnique({
      where: { userId: updatedUser.id },
    });

    if (!existingTrainer) {
      console.log("\n📝 Création d'un profil formateur pour l'admin...");
      await prisma.trainer.create({
        data: {
          userId: updatedUser.id,
          firstName: "Admin",
          lastName: "User",
        },
      });
      console.log("✅ Profil formateur créé (permet l'accès au dashboard)");
    } else {
      console.log("\n✅ Profil formateur déjà existant");
    }
  } else {
    console.log("⚠️  L'utilisateur n'existe pas encore dans la base de données.");
    console.log("   Veuillez d'abord vous inscrire via Clerk, puis relancez ce script.");
    console.log("\n📝 Étapes:");
    console.log("   1. Allez sur http://localhost:3000/sign-up");
    console.log(`   2. Inscrivez-vous avec l'email: ${email}`);
    console.log("   3. Relancez ce script: pnpm tsx scripts/create-admin.ts " + email);
  }

  console.log("\n⚠️  IMPORTANT: Pour que le middleware fonctionne, vous devez aussi:");
  console.log("   1. Aller dans Clerk Dashboard (https://dashboard.clerk.com)");
  console.log("   2. Configurer -> Sessions -> Customize session token");
  console.log("   3. Ajouter ce JSON dans les claims:");
  console.log(`
{
  "metadata": {
    "role": "{{user.public_metadata.role}}"
  }
}
  `);
  console.log("   4. Sauvegarder et attendre 1-2 minutes");
  console.log("\n   Ensuite, mettez à jour le public_metadata de votre utilisateur:");
  console.log("   Clerk Dashboard -> Users -> Votre utilisateur -> Metadata -> Public");
  console.log(`   Ajoutez: { "role": "ADMIN" }`);
}

main()
  .catch((e) => {
    console.error("❌ Erreur:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
