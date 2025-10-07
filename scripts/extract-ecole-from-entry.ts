import "dotenv/config";
import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function extractEcoleFromEntry() {
  console.log("🔍 Extraction de la propriété Ecole depuis une entrée...\n");

  try {
    const response = await notion.databases.query({
      database_id: "c22c0e90-8b14-4f49-9677-7ff014d3df64",
      page_size: 1,
    });

    if (response.results.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const page = response.results[0] as any;
      const ecoleProperty = page.properties?.["Ecole"];

      console.log("📊 Propriété 'Ecole' dans une entrée:");
      console.log(JSON.stringify(ecoleProperty, null, 2));

      if (ecoleProperty?.type === "relation" && ecoleProperty.relation?.length > 0) {
        const ecoleDbId = ecoleProperty.relation[0].id;
        console.log(`\n📌 ID de l'Ecole liée: ${ecoleDbId}`);

        // Try to get the Ecole page
        try {
          const ecolePage = await notion.pages.retrieve({
            page_id: ecoleDbId,
          });
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const ecolePageAny = ecolePage as any;
          console.log(`\n✅ Page Ecole accessible !`);
          console.log(`   Parent DB: ${ecolePageAny.parent?.database_id || "N/A"}`);

          // Get the database
          if (ecolePageAny.parent?.database_id) {
            const ecoleDb = await notion.databases.retrieve({
              database_id: ecolePageAny.parent.database_id,
            });
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const ecoleDbAny = ecoleDb as any;
            const dbName = ecoleDbAny.title?.[0]?.plain_text || "(Sans titre)";
            console.log(`   Nom de la DB Ecole: ${dbName}`);
            console.log(`   ID de la DB Ecole: ${ecolePageAny.parent.database_id}`);
          }
        } catch (e) {
          console.log(`\n⚠️ Page/DB Ecole non accessible`);
        }
      }
    }

    console.log("\n================================================================================");
  } catch (error) {
    console.error("❌ Erreur:", error);
    if (error instanceof Error) {
      console.error(error.message);
    }
  }
}

extractEcoleFromEntry();
