import "dotenv/config";
import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function findPlanningWithEcole() {
  console.log("🔍 Recherche d'une entrée Planning avec Ecole...\n");

  try {
    const response = await notion.databases.query({
      database_id: "c22c0e90-8b14-4f49-9677-7ff014d3df64",
      page_size: 100,
    });

    for (const page of response.results) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = page as any;
      const ecoleProperty = p.properties?.["Ecole"];

      if (ecoleProperty?.relation?.length > 0) {
        const nom = p.properties.Nom?.title?.[0]?.plain_text || "(Sans nom)";
        const ecoleId = ecoleProperty.relation[0].id;

        console.log(`✅ Entrée avec Ecole trouvée: ${nom}`);
        console.log(`   ID de l'Ecole: ${ecoleId}`);

        // Try to get the Ecole page
        try {
          const ecolePage = await notion.pages.retrieve({
            page_id: ecoleId,
          });
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const ecolePageAny = ecolePage as any;

          if (ecolePageAny.parent?.database_id) {
            const ecoleDbId = ecolePageAny.parent.database_id;
            console.log(`   📌 ID de la DB Ecole: ${ecoleDbId}`);

            // Try to get DB name
            try {
              const ecoleDb = await notion.databases.retrieve({
                database_id: ecoleDbId,
              });
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const ecoleDbAny = ecoleDb as any;
              const dbName = ecoleDbAny.title?.[0]?.plain_text || "(Sans titre)";
              console.log(`   📌 Nom de la DB: ${dbName}`);
              console.log(`\n   ✅ TROUVÉ ! Utilisez cet ID pour ECOLE: ${ecoleDbId}`);
            } catch (e) {
              console.log(`   ⚠️ DB Ecole non accessible (${ecoleDbId})`);
              console.log(`   💡 Il faut partager cette DB avec l'intégration`);
            }
          }

          break;
        } catch (e) {
          console.log(`   ⚠️ Page Ecole non accessible`);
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

findPlanningWithEcole();
