import "dotenv/config";
import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function inspectDatabase(databaseId: string) {
  console.log(`🔍 Inspection de la base de données: ${databaseId}\n`);

  try {
    // Get database schema
    const database = await notion.databases.retrieve({
      database_id: databaseId,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = database as any;
    const title = db.title?.[0]?.plain_text || "(Sans titre)";

    console.log(`📊 Nom: ${title}`);
    console.log(`📝 Propriétés:\n`);

    const properties = db.properties || {};
    for (const [name, prop] of Object.entries(properties)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const property = prop as any;
      console.log(`   • ${name} (${property.type})`);
    }

    console.log("\n================================================================================");
  } catch (error) {
    console.error("❌ Erreur:", error);
    if (error instanceof Error) {
      console.error(error.message);
    }
  }
}

const dbId = process.argv[2];
if (!dbId) {
  console.error("❌ Usage: pnpm tsx scripts/inspect-database.ts <database_id>");
  process.exit(1);
}

inspectDatabase(dbId);
