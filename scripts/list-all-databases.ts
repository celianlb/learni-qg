import "dotenv/config";
import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function listAllDatabases() {
  console.log("🔍 Recherche de toutes les bases de données accessibles...\n");

  try {
    // Search for all databases
    const response = await notion.search({
      filter: {
        property: "object",
        value: "database",
      },
      page_size: 100,
    });

    console.log(`✅ ${response.results.length} base(s) de données trouvée(s):\n`);
    console.log("================================================================================\n");

    for (const db of response.results) {
      if (db.object === "database") {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const database = db as any;
        const title =
          database.title?.[0]?.plain_text || "(Sans titre)";
        const id = database.id;
        const url = database.url;

        console.log(`📊 ${title}`);
        console.log(`   ID: ${id}`);
        console.log(`   URL: ${url}`);
        console.log();
      }
    }

    console.log("================================================================================");
    console.log("\n💡 Copiez les IDs ci-dessus dans lib/notion-config.ts");
  } catch (error) {
    console.error("❌ Erreur:", error);
    if (error instanceof Error) {
      console.error(error.message);
    }
  }
}

listAllDatabases();
