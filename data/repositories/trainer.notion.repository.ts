import { Client } from "@notionhq/client";
import { NotionHelpers as NH } from "@/adapters/database.notion";
import { NOTION_DATABASES, NOTION_PROPERTIES } from "@/lib/notion-config";
import { z } from "zod";

// Lazy client pour éviter les problèmes de chargement
let _notion: Client | null = null;
function getNotion(): Client {
  if (!_notion) {
    _notion = new Client({ auth: process.env.NOTION_API_KEY });
  }
  return _notion;
}

/**
 * Schéma Zod pour un Trainer depuis Notion
 */
export const TrainerNotionSchema = z.object({
  id: z.string(),
  nom: z.string(),
  email: z.string().email().nullable(),
  telephone: z.string().nullable(),
  specialites: z.array(z.string()),
  actif: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
  // Documents (rollups)
  cniUrl: z.string().nullable(),
  ribUrl: z.string().nullable(),
  cvsUrls: z.array(z.string()),
  diplomeUrl: z.string().nullable(),
  attestationInseeUrl: z.string().nullable(),
  attestationVigilanceUrl: z.string().nullable(),
  attestationSecuUrl: z.string().nullable(),
  b3Url: z.string().nullable(),
});

export type TrainerNotion = z.infer<typeof TrainerNotionSchema>;

/**
 * Repository pour gérer les Formateurs via Notion
 */
export const trainerNotionRepository = {
  /**
   * Récupère tous les formateurs actifs
   */
  async listActive(): Promise<TrainerNotion[]> {
    const response = await getNotion().databases.query({
      database_id: NOTION_DATABASES.FORMATEUR,
      filter: {
        property: NOTION_PROPERTIES.FORMATEUR.ACTIF,
        select: {
          equals: "Actif",
        },
      },
      sorts: [
        {
          property: NOTION_PROPERTIES.FORMATEUR.NOM,
          direction: "ascending",
        },
      ],
    });

    return response.results.map((page: any) => {
      const props = page.properties;
      return TrainerNotionSchema.parse({
        id: page.id,
        nom: NH.getTitle(props[NOTION_PROPERTIES.FORMATEUR.NOM]),
        email: extractFirstFromRollup(props[NOTION_PROPERTIES.FORMATEUR.EMAIL]),
        telephone: extractFirstFromRollup(props[NOTION_PROPERTIES.FORMATEUR.TELEPHONE]),
        specialites: NH.getMultiSelect(props[NOTION_PROPERTIES.FORMATEUR.SPECIALITE]),
        actif: NH.getSelect(props[NOTION_PROPERTIES.FORMATEUR.ACTIF]) === "Actif",
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
        // Documents (rollups)
        cniUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.CNI]),
        ribUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.RIB]),
        cvsUrls: extractFilesFromRollup(props[NOTION_PROPERTIES.FORMATEUR.CVS]),
        diplomeUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.DIPLOME]),
        attestationInseeUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.ATTESTATION_INSEE]),
        attestationVigilanceUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.ATTESTATION_VIGILANCE]),
        attestationSecuUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.ATTESTATION_SECU]),
        b3Url: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.B3]),
      });
    });
  },

  /**
   * Récupère un formateur par son ID Notion
   */
  async findById(id: string): Promise<TrainerNotion | null> {
    try {
      const page = await getNotion().pages.retrieve({ page_id: id });
      if (!("properties" in page)) return null;

      const props = page.properties;
      return TrainerNotionSchema.parse({
        id: page.id,
        nom: NH.getTitle(props[NOTION_PROPERTIES.FORMATEUR.NOM]),
        email: extractFirstFromRollup(props[NOTION_PROPERTIES.FORMATEUR.EMAIL]),
        telephone: extractFirstFromRollup(props[NOTION_PROPERTIES.FORMATEUR.TELEPHONE]),
        specialites: NH.getMultiSelect(props[NOTION_PROPERTIES.FORMATEUR.SPECIALITE]),
        actif: NH.getSelect(props[NOTION_PROPERTIES.FORMATEUR.ACTIF]) === "Actif",
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
        // Documents
        cniUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.CNI]),
        ribUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.RIB]),
        cvsUrls: extractFilesFromRollup(props[NOTION_PROPERTIES.FORMATEUR.CVS]),
        diplomeUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.DIPLOME]),
        attestationInseeUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.ATTESTATION_INSEE]),
        attestationVigilanceUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.ATTESTATION_VIGILANCE]),
        attestationSecuUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.ATTESTATION_SECU]),
        b3Url: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.B3]),
      });
    } catch (error) {
      console.error("Error fetching trainer from Notion:", error);
      return null;
    }
  },

  /**
   * Recherche des formateurs par email
   * Note: Filtrage côté client car les rollups ne peuvent pas être filtrés directement
   */
  async findByEmail(email: string): Promise<TrainerNotion | null> {
    // Récupérer tous les formateurs actifs
    const trainers = await this.listActive();

    // Filtrer par email côté client
    const trainer = trainers.find(t => t.email?.toLowerCase() === email.toLowerCase());

    return trainer || null;
  },

  /**
   * Recherche des formateurs par spécialité
   */
  async findBySpeciality(speciality: string): Promise<TrainerNotion[]> {
    const response = await getNotion().databases.query({
      database_id: NOTION_DATABASES.FORMATEUR,
      filter: {
        and: [
          {
            property: NOTION_PROPERTIES.FORMATEUR.ACTIF,
            select: {
              equals: "Actif",
            },
          },
          {
            property: NOTION_PROPERTIES.FORMATEUR.SPECIALITE,
            multi_select: {
              contains: speciality,
            },
          },
        ],
      },
    });

    return response.results.map((page: any) => {
      const props = page.properties;
      return TrainerNotionSchema.parse({
        id: page.id,
        nom: NH.getTitle(props[NOTION_PROPERTIES.FORMATEUR.NOM]),
        email: extractFirstFromRollup(props[NOTION_PROPERTIES.FORMATEUR.EMAIL]),
        telephone: extractFirstFromRollup(props[NOTION_PROPERTIES.FORMATEUR.TELEPHONE]),
        specialites: NH.getMultiSelect(props[NOTION_PROPERTIES.FORMATEUR.SPECIALITE]),
        actif: NH.getSelect(props[NOTION_PROPERTIES.FORMATEUR.ACTIF]) === "Actif",
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
        cniUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.CNI]),
        ribUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.RIB]),
        cvsUrls: extractFilesFromRollup(props[NOTION_PROPERTIES.FORMATEUR.CVS]),
        diplomeUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.DIPLOME]),
        attestationInseeUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.ATTESTATION_INSEE]),
        attestationVigilanceUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.ATTESTATION_VIGILANCE]),
        attestationSecuUrl: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.ATTESTATION_SECU]),
        b3Url: extractFirstFileFromRollup(props[NOTION_PROPERTIES.FORMATEUR.B3]),
      });
    });
  },
};

/**
 * Helper pour extraire le premier élément d'un rollup de type array
 */
function extractFirstFromRollup(property: any): string | null {
  const rollup = NH.getRollup(property);
  if (Array.isArray(rollup) && rollup.length > 0) {
    const first = rollup[0];
    // Selon le type de la propriété rollup
    if (first.email) return first.email;
    if (first.phone_number) return first.phone_number;
    if (first.rich_text?.[0]?.plain_text) return first.rich_text[0].plain_text;
  }
  return null;
}

/**
 * Helper pour extraire le premier fichier d'un rollup
 */
function extractFirstFileFromRollup(property: any): string | null {
  const rollup = NH.getRollup(property);
  if (Array.isArray(rollup) && rollup.length > 0) {
    const first = rollup[0];
    if (first.files && first.files.length > 0) {
      const file = first.files[0];
      return file.file?.url || file.external?.url || null;
    }
  }
  return null;
}

/**
 * Helper pour extraire tous les fichiers d'un rollup
 */
function extractFilesFromRollup(property: any): string[] {
  const rollup = NH.getRollup(property);
  if (Array.isArray(rollup) && rollup.length > 0) {
    const files: string[] = [];
    for (const item of rollup) {
      if (item.files) {
        for (const file of item.files) {
          const url = file.file?.url || file.external?.url;
          if (url) files.push(url);
        }
      }
    }
    return files;
  }
  return [];
}
