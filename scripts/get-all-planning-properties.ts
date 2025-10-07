import "dotenv/config";
import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function getAllPlanningProperties() {
  console.log("🔍 Toutes les propriétés de Planning...\n");

  try {
    // Get database schema
    const database = await notion.databases.retrieve({
      database_id: "c22c0e90-8b14-4f49-9677-7ff014d3df64",
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = database as any;
    const properties = db.properties || {};

    console.log("📊 Propriétés du schéma DB:");
    Object.keys(properties).sort().forEach((name) => {
      console.log(`   • ${name}`);
    });

    // Get one page to see ALL properties (including those not in schema)
    const response = await notion.databases.query({
      database_id: "c22c0e90-8b14-4f49-9677-7ff014d3df64",
      page_size: 1,
    });

    if (response.results.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const page = response.results[0] as any;
      const pageProps = page.properties || {};

      console.log("\n📄 Propriétés dans une page réelle:");
      Object.keys(pageProps).sort().forEach((name) => {
        console.log(`   • ${name}`);
      });
    }

    console.log("\n================================================================================");
  } catch (error) {
    console.error("❌ Erreur:", error);
  }
}

getAllPlanningProperties();
