import "dotenv/config";
import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function checkPlanningRelations() {
  console.log("🔍 Vérification des relations dans Planning...\n");

  try {
    const database = await notion.databases.retrieve({
      database_id: "c22c0e90-8b14-4f49-9677-7ff014d3df64",
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = database as any;
    const properties = db.properties || {};

    console.log("📊 Relations trouvées:\n");

    for (const [name, prop] of Object.entries(properties)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const property = prop as any;
      if (property.type === "relation") {
        console.log(`   • ${name} → ${property.relation?.database_id || "N/A"}`);

        // Try to get the related database name
        if (property.relation?.database_id) {
          try {
            const relatedDb = await notion.databases.retrieve({
              database_id: property.relation.database_id,
            });
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const relatedDbAny = relatedDb as any;
            const relatedTitle = relatedDbAny.title?.[0]?.plain_text || "(Sans titre)";
            console.log(`     Nom de la DB: ${relatedTitle}`);
          } catch (e) {
            console.log(`     ⚠️ DB non accessible (peut-être "Ecole" ?)`);
          }
        }
        console.log();
      }
    }

    console.log("================================================================================");
  } catch (error) {
    console.error("❌ Erreur:", error);
    if (error instanceof Error) {
      console.error(error.message);
    }
  }
}

checkPlanningRelations();
