import "dotenv/config";
import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function checkEcoleProperty() {
  console.log("🔍 Vérification de la propriété 'Ecole' dans Planning...\n");

  try {
    const database = await notion.databases.retrieve({
      database_id: "c22c0e90-8b14-4f49-9677-7ff014d3df64",
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = database as any;
    const ecoleProperty = db.properties?.["Ecole"];

    if (ecoleProperty) {
      console.log("📊 Propriété 'Ecole' trouvée:");
      console.log(`   Type: ${ecoleProperty.type}`);
      console.log(`   Config:`, JSON.stringify(ecoleProperty, null, 2));

      if (ecoleProperty.type === "relation" && ecoleProperty.relation?.database_id) {
        const ecoleDbId = ecoleProperty.relation.database_id;
        console.log(`\n   📌 ID de la base Ecole: ${ecoleDbId}`);

        try {
          const ecoleDb = await notion.databases.retrieve({
            database_id: ecoleDbId,
          });
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const ecoleDbAny = ecoleDb as any;
          const ecoleName = ecoleDbAny.title?.[0]?.plain_text || "(Sans titre)";
          console.log(`   📌 Nom de la base: ${ecoleName}`);
          console.log(`\n   ✅ La base Ecole est accessible !`);
        } catch (e) {
          console.log(`\n   ⚠️ La base Ecole n'est PAS accessible avec l'intégration`);
          console.log(`   💡 Il faut partager la base ${ecoleDbId} avec l'intégration`);
        }
      }
    } else {
      console.log("❌ Propriété 'Ecole' non trouvée");
    }

    console.log("\n================================================================================");
  } catch (error) {
    console.error("❌ Erreur:", error);
    if (error instanceof Error) {
      console.error(error.message);
    }
  }
}

checkEcoleProperty();
