import { Client } from "@notionhq/client";
import { config } from "dotenv";
import { resolve } from "path";

// Charger les variables d'environnement
config({ path: resolve(process.cwd(), ".env.local") });

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function analyzeNotion() {
  try {
    console.log("🔍 Analyse de votre espace Notion...\n");

    // Récupérer toutes les pages/bases de données
    const response = await notion.search({
      sort: { direction: "descending", timestamp: "last_edited_time" },
    });

    const databases = response.results.filter((item: any) => {
      // Vérifier si c'est une base de données (a des properties mais pas de parent de type page)
      return (
        item.parent &&
        item.properties &&
        Object.keys(item.properties).length > 0
      );
    });

    if (databases.length === 0) {
      console.log("❌ Aucune base de données trouvée.");
      console.log(
        "💡 Assurez-vous d'avoir partagé vos bases avec l'intégration Notion."
      );
      console.log(
        `\nℹ️ Nombre total d'éléments trouvés: ${response.results.length}`
      );

      // Debug: afficher les types d'objets trouvés
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const types = response.results.map((item: any) => item.object);
      console.log(`Types trouvés: ${[...new Set(types)].join(", ")}`);
      process.exit(1);
    }

    console.log(`✅ ${databases.length} base(s) de données trouvée(s):\n`);

    for (const db of databases) {
      const database = db as any;
      const title = database.title?.[0]?.plain_text || "Sans titre";
      const id = database.id;

      console.log(`📊 ${title}`);
      console.log(`   ID: ${id}`);
      console.log(`   Propriétés:`);

      // Analyser les propriétés
      const properties = database.properties;
      for (const [propName, propData] of Object.entries(properties)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const prop = propData as any;
        console.log(`     - ${propName} (${prop.type})`);
      }
      console.log("");

      console.log("─".repeat(80));
      console.log("");
    }

    console.log("\n✅ Analyse terminée !");
    console.log("\n📋 Résumé:");
    console.log(`   - ${databases.length} base(s) de données`);
    console.log(
      `   - Prochaine étape: mapper ces bases vers nos entités (Trainer, Mission, etc.)`
    );
  } catch (error) {
    console.error("❌ Erreur lors de l'analyse:", error);
    process.exit(1);
  }
}

analyzeNotion();
