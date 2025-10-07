import "dotenv/config";
import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function samplePlanning() {
  console.log("🔍 Échantillon d'entrées Planning...\n");

  try {
    const response = await notion.databases.query({
      database_id: "c22c0e90-8b14-4f49-9677-7ff014d3df64",
      page_size: 5,
    });

    console.log(`✅ ${response.results.length} entrée(s) trouvée(s):\n`);
    console.log("================================================================================\n");

    for (const page of response.results) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = page as any;
      const props = p.properties;

      const nom = props.Nom?.title?.[0]?.plain_text || "(Sans nom)";
      const date = props.Date?.date?.start || "N/A";
      const formateur = props.Formateur?.relation?.[0]?.id || "N/A";

      console.log(`📅 ${nom}`);
      console.log(`   Date: ${date}`);
      console.log(`   Formateur ID: ${formateur}`);
      console.log(`   Propriétés disponibles: ${Object.keys(props).join(", ")}`);
      console.log();
    }

    console.log("================================================================================");
  } catch (error) {
    console.error("❌ Erreur:", error);
    if (error instanceof Error) {
      console.error(error.message);
    }
  }
}

samplePlanning();
