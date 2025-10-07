import "dotenv/config";
import { Client } from "@notionhq/client";
import { NOTION_DATABASES } from "../lib/notion-config";

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function analyzeFormateurProperty() {
  console.log("🔍 Analyse de la propriété Formateur...\n");

  try {
    // Récupérer le schéma de la base
    const database = await notion.databases.retrieve({
      database_id: NOTION_DATABASES.PLANNING,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = database as any;
    const formateurProp = db.properties?.Formateur;

    console.log("📊 Structure de la propriété Formateur:");
    console.log(JSON.stringify(formateurProp, null, 2));
    console.log();

    // Récupérer quelques exemples
    const response = await notion.databases.query({
      database_id: NOTION_DATABASES.PLANNING,
      page_size: 10,
    });

    console.log("📋 Exemples de valeurs:");
    for (const page of response.results) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = page as any;
      const nom = p.properties.Nom?.title?.[0]?.plain_text || "N/A";
      const formateurValue = p.properties.Formateur;

      console.log(`\n- ${nom}`);
      console.log(`  Formateur complet: ${JSON.stringify(formateurValue, null, 2)}`);
    }

    // Chercher spécifiquement "Initiation programmation"
    const initResponse = await notion.databases.query({
      database_id: NOTION_DATABASES.PLANNING,
      filter: {
        property: "Nom",
        title: {
          equals: "Initiation programmation",
        },
      },
      page_size: 1,
    });

    if (initResponse.results.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const page = initResponse.results[0] as any;
      console.log('\n\n🔎 "Initiation programmation" - Propriété Formateur:');
      console.log(JSON.stringify(page.properties.Formateur, null, 2));
    }
  } catch (error) {
    console.error("❌ Erreur:", error);
  }
}

analyzeFormateurProperty();
