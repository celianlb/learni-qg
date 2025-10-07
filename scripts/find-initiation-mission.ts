import "dotenv/config";
import { Client } from "@notionhq/client";
import { NOTION_DATABASES } from "../lib/notion-config";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function findInitiationMission() {
  console.log("🔍 Recherche de toutes les missions 'Initiation'...\n");

  try {
    // Chercher toutes les pages contenant "initiation" dans le titre
    const response = await notion.databases.query({
      database_id: NOTION_DATABASES.PLANNING,
      filter: {
        property: "Nom",
        title: {
          contains: "Initiation",
        },
      },
    });

    console.log(`✅ ${response.results.length} mission(s) trouvée(s)\n`);

    for (const page of response.results) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = page as any;
      const nom = p.properties.Nom?.title?.[0]?.plain_text || "N/A";
      const date = p.properties.Date?.date?.start || "N/A";
      const formateurRelation = p.properties.Formateur?.relation || [];

      console.log(`📋 ${nom}`);
      console.log(`   Date: ${date}`);
      console.log(`   Formateur relation: ${JSON.stringify(formateurRelation)}`);
      console.log(`   Nombre de formateurs: ${formateurRelation.length}`);
      console.log(`   Est vide?: ${formateurRelation.length === 0}`);
      console.log();
    }
  } catch (error) {
    console.error("❌ Erreur:", error);
  }
}

findInitiationMission();
