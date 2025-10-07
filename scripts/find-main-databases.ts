import { Client } from "@notionhq/client";
import { config } from "dotenv";
import { resolve } from "path";

// Charger les variables d'environnement
config({ path: resolve(process.cwd(), ".env.local") });

const notion = new Client({ auth: process.env.NOTION_API_KEY });

const TARGET_DATABASES = [
  "Formateur",
  "Document Freelance",
  "Ecole",
  "Planning Detail"
];

async function findMainDatabases() {
  try {
    console.log("🔍 Recherche des bases de données principales...\n");

    const response = await notion.search({
      sort: { direction: "descending", timestamp: "last_edited_time" },
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const databases = response.results.filter((item: any) => {
      return item.parent && item.properties && Object.keys(item.properties).length > 0;
    });

    console.log(`📊 Total: ${databases.length} bases trouvées\n`);
    console.log("🎯 Bases principales identifiées:\n");

    const foundDatabases: Record<string, { id: string; properties: string[] }> = {};

    for (const db of databases) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const database = db as any;
      const title = database.title?.[0]?.plain_text || "Sans titre";

      // Vérifier si c'est une des bases recherchées
      if (TARGET_DATABASES.some(target =>
        title.toLowerCase().includes(target.toLowerCase()) ||
        target.toLowerCase().includes(title.toLowerCase())
      )) {
        const id = database.id;
        const properties = Object.keys(database.properties);

        if (!foundDatabases[title] || foundDatabases[title].properties.length < properties.length) {
          foundDatabases[title] = { id, properties };
        }
      }
    }

    // Afficher les résultats
    for (const [name, data] of Object.entries(foundDatabases)) {
      console.log(`✅ ${name}`);
      console.log(`   ID: ${data.id}`);
      console.log(`   Propriétés (${data.properties.length}):`);

      // Grouper par type pour mieux visualiser
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const db = databases.find((d: any) => d.id === data.id) as any;
      const propsByType: Record<string, string[]> = {};

      for (const [propName, propData] of Object.entries(db.properties)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const type = (propData as any).type;
        if (!propsByType[type]) propsByType[type] = [];
        propsByType[type].push(propName);
      }

      for (const [type, props] of Object.entries(propsByType).sort()) {
        console.log(`     ${type}:`);
        props.forEach(p => console.log(`       - ${p}`));
      }
      console.log("");
    }

    // Bases manquantes
    const foundNames = Object.keys(foundDatabases);
    const missing = TARGET_DATABASES.filter(target =>
      !foundNames.some(found =>
        found.toLowerCase().includes(target.toLowerCase()) ||
        target.toLowerCase().includes(found.toLowerCase())
      )
    );

    if (missing.length > 0) {
      console.log("\n⚠️ Bases manquantes:");
      missing.forEach(name => console.log(`   - ${name}`));
    }

    console.log("\n✅ Analyse terminée !");

    // Sauvegarder les IDs dans un fichier pour utilisation ultérieure
    const mapping = Object.entries(foundDatabases).reduce((acc, [name, data]) => {
      acc[name] = data.id;
      return acc;
    }, {} as Record<string, string>);

    console.log("\n📝 Mapping des IDs:");
    console.log(JSON.stringify(mapping, null, 2));

  } catch (error) {
    console.error("❌ Erreur:", error);
    process.exit(1);
  }
}

findMainDatabases();
