import { Client } from "@notionhq/client";
import { NotionHelpers as NH } from "@/adapters/database.notion";
import { NOTION_DATABASES, NOTION_PROPERTIES } from "@/lib/notion-config";
import { z } from "zod";

// Lazy client
let _notion: Client | null = null;
function getNotion(): Client {
  if (!_notion) {
    _notion = new Client({ auth: process.env.NOTION_API_KEY });
  }
  return _notion;
}

/**
 * Schéma Zod pour un Planning (Mission/Session) depuis Notion
 */
export const PlanningNotionSchema = z.object({
  id: z.string(),
  nom: z.string(), // Nom de la formation (ex: "CDA", "DWWM")
  formateurId: z.string().nullable(), // Relation vers Formateur
  ecoleId: z.string().nullable(), // Relation vers Ecole
  ecoleNom: z.string().nullable(), // Nom de l'école (enrichi)
  date: z.date().nullable(),
  status: z.string().nullable(), // "Présentiel", "Distanciel", etc.
  horaire: z.string().nullable(),
  niveau: z.string().nullable(),
  adresse: z.string().nullable(),
  tjmFormateur: z.number().nullable(),
  tauxHoraire: z.number().nullable(),
  bdc: z.boolean(), // Bon de commande reçu
  bdcSignature: z.string().nullable(),
  bonCommandeUrls: z.array(z.string()),
  factureUrls: z.array(z.string()),
  facturePrestationUrls: z.array(z.string()),
  numDevis: z.string().nullable(),
  statusPaiement: z.string().nullable(),
  commentaire: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type PlanningNotion = z.infer<typeof PlanningNotionSchema>;

/**
 * Fonction helper pour récupérer le nom d'une école depuis son ID
 */
async function getEcoleNom(ecoleId: string | null): Promise<string | null> {
  if (!ecoleId) return null;

  try {
    const page = await getNotion().pages.retrieve({ page_id: ecoleId });
    if (!("properties" in page)) return null;

    // Essayer de récupérer le titre de la page école
    const props = page.properties;

    // Chercher la propriété "Nom" ou "Name" ou la première propriété title
    for (const [key, value] of Object.entries(props)) {
      if (value.type === "title") {
        return NH.getTitle(value) || null;
      }
    }

    return null;
  } catch (error) {
    console.error("Erreur récupération nom école:", error);
    return null;
  }
}

/**
 * Repository pour gérer le Planning (Missions/Sessions) via Notion
 */
export const planningNotionRepository = {
  /**
   * Récupère toutes les sessions de planning (avec pagination)
   */
  async listAll(): Promise<PlanningNotion[]> {
    const allResults: any[] = [];
    let hasMore = true;
    let startCursor: string | undefined = undefined;

    // Parcourir toutes les pages de résultats
    while (hasMore) {
      const response = await getNotion().databases.query({
        database_id: NOTION_DATABASES.PLANNING,
        sorts: [
          {
            property: NOTION_PROPERTIES.PLANNING.DATE,
            direction: "descending",
          },
        ],
        start_cursor: startCursor,
        page_size: 100,
      });

      allResults.push(...response.results);
      hasMore = response.has_more;
      startCursor = response.next_cursor || undefined;
    }

    return allResults.map((page: any) => {
      const props = page.properties;
      return PlanningNotionSchema.parse({
        id: page.id,
        nom: NH.getTitle(props[NOTION_PROPERTIES.PLANNING.NOM]),
        formateurId: NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.FORMATEUR])[0] || null,
        ecoleId: NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.ECOLE])[0] || null,
        ecoleNom: null, // Non enrichi dans listAll pour performance
        date: NH.getDate(props[NOTION_PROPERTIES.PLANNING.DATE]),
        status: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS]),
        horaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.HORAIRE]),
        niveau: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.NIVEAU]),
        adresse: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.ADRESSE]),
        tjmFormateur: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TJM_FORMATEUR]),
        tauxHoraire: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TAUX_HORAIRE]),
        bdc: NH.getCheckbox(props[NOTION_PROPERTIES.PLANNING.BDC]),
        bdcSignature: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.BDC_SIGNATURE]),
        bonCommandeUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.BON_COMMANDE]).map(f => f.url),
        factureUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE]).map(f => f.url),
        facturePrestationUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE_PRESTATION]).map(f => f.url),
        numDevis: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.NUM_DEVIS]),
        statusPaiement: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS_PAIEMENT]),
        commentaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.COMMENTAIRE]),
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
      });
    });
  },

  /**
   * Récupère une session par son ID avec enrichissement école
   */
  async findById(id: string): Promise<PlanningNotion | null> {
    try {
      const page = await getNotion().pages.retrieve({ page_id: id });
      if (!("properties" in page)) return null;

      const props = page.properties;
      const ecoleId = NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.ECOLE])[0] || null;

      // Récupérer le nom de l'école si ID présent
      const ecoleNom = await getEcoleNom(ecoleId);

      return PlanningNotionSchema.parse({
        id: page.id,
        nom: NH.getTitle(props[NOTION_PROPERTIES.PLANNING.NOM]),
        formateurId: NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.FORMATEUR])[0] || null,
        ecoleId,
        ecoleNom,
        date: NH.getDate(props[NOTION_PROPERTIES.PLANNING.DATE]),
        status: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS]),
        horaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.HORAIRE]),
        niveau: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.NIVEAU]),
        adresse: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.ADRESSE]),
        tjmFormateur: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TJM_FORMATEUR]),
        tauxHoraire: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TAUX_HORAIRE]),
        bdc: NH.getCheckbox(props[NOTION_PROPERTIES.PLANNING.BDC]),
        bdcSignature: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.BDC_SIGNATURE]),
        bonCommandeUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.BON_COMMANDE]).map(f => f.url),
        factureUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE]).map(f => f.url),
        facturePrestationUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE_PRESTATION]).map(f => f.url),
        numDevis: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.NUM_DEVIS]),
        statusPaiement: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS_PAIEMENT]),
        commentaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.COMMENTAIRE]),
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
      });
    } catch (error) {
      console.error("Error fetching planning from Notion:", error);
      return null;
    }
  },

  /**
   * Récupère les sessions d'un formateur
   */
  async findByFormateur(formateurId: string): Promise<PlanningNotion[]> {
    const response = await getNotion().databases.query({
      database_id: NOTION_DATABASES.PLANNING,
      filter: {
        property: NOTION_PROPERTIES.PLANNING.FORMATEUR,
        relation: {
          contains: formateurId,
        },
      },
      sorts: [
        {
          property: NOTION_PROPERTIES.PLANNING.DATE,
          direction: "descending",
        },
      ],
    });

    return response.results.map((page: any) => {
      const props = page.properties;
      return PlanningNotionSchema.parse({
        id: page.id,
        nom: NH.getTitle(props[NOTION_PROPERTIES.PLANNING.NOM]),
        formateurId: NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.FORMATEUR])[0] || null,
        ecoleId: NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.ECOLE])[0] || null,
        ecoleNom: null, // Non enrichi pour performance
        date: NH.getDate(props[NOTION_PROPERTIES.PLANNING.DATE]),
        status: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS]),
        horaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.HORAIRE]),
        niveau: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.NIVEAU]),
        adresse: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.ADRESSE]),
        tjmFormateur: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TJM_FORMATEUR]),
        tauxHoraire: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TAUX_HORAIRE]),
        bdc: NH.getCheckbox(props[NOTION_PROPERTIES.PLANNING.BDC]),
        bdcSignature: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.BDC_SIGNATURE]),
        bonCommandeUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.BON_COMMANDE]).map(f => f.url),
        factureUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE]).map(f => f.url),
        facturePrestationUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE_PRESTATION]).map(f => f.url),
        numDevis: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.NUM_DEVIS]),
        statusPaiement: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS_PAIEMENT]),
        commentaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.COMMENTAIRE]),
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
      });
    });
  },

  /**
   * Récupère les missions futures d'un formateur (avec enrichissement école)
   */
  async findUpcomingByFormateur(formateurId: string): Promise<PlanningNotion[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const response = await getNotion().databases.query({
      database_id: NOTION_DATABASES.PLANNING,
      filter: {
        and: [
          {
            property: NOTION_PROPERTIES.PLANNING.FORMATEUR,
            relation: {
              contains: formateurId,
            },
          },
          {
            property: NOTION_PROPERTIES.PLANNING.DATE,
            date: {
              on_or_after: today.toISOString(),
            },
          },
        ],
      },
      sorts: [
        {
          property: NOTION_PROPERTIES.PLANNING.DATE,
          direction: "ascending",
        },
      ],
    });

    // Enrichir avec le nom de l'école pour chaque mission
    const missions = await Promise.all(
      response.results.map(async (page: any) => {
        const props = page.properties;
        const ecoleId = NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.ECOLE])[0] || null;
        const ecoleNom = await getEcoleNom(ecoleId);

        return PlanningNotionSchema.parse({
          id: page.id,
          nom: NH.getTitle(props[NOTION_PROPERTIES.PLANNING.NOM]),
          formateurId: NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.FORMATEUR])[0] || null,
          ecoleId,
          ecoleNom, // Enrichi avec le nom de l'école
          date: NH.getDate(props[NOTION_PROPERTIES.PLANNING.DATE]),
          status: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS]),
          horaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.HORAIRE]),
          niveau: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.NIVEAU]),
          adresse: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.ADRESSE]),
          tjmFormateur: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TJM_FORMATEUR]),
          tauxHoraire: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TAUX_HORAIRE]),
          bdc: NH.getCheckbox(props[NOTION_PROPERTIES.PLANNING.BDC]),
          bdcSignature: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.BDC_SIGNATURE]),
          bonCommandeUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.BON_COMMANDE]).map(f => f.url),
          factureUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE]).map(f => f.url),
          facturePrestationUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE_PRESTATION]).map(f => f.url),
          numDevis: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.NUM_DEVIS]),
          statusPaiement: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS_PAIEMENT]),
          commentaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.COMMENTAIRE]),
          createdAt: new Date(page.created_time),
          updatedAt: new Date(page.last_edited_time),
        });
      })
    );

    return missions;
  },

  /**
   * Récupère les sessions sans formateur assigné (futures uniquement)
   * Note: Dans Notion, "SANS FORMATEUR" est une page formateur spéciale
   */
  async findWithoutTrainer(): Promise<PlanningNotion[]> {
    const allResults: any[] = [];
    let hasMore = true;
    let startCursor: string | undefined = undefined;

    // ID du formateur spécial "SANS FORMATEUR" dans Notion
    const SANS_FORMATEUR_ID = "d6a5f0a6-fe6d-4ab6-8c89-50d25230d651";

    // Date du jour à minuit
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Parcourir toutes les pages de résultats
    while (hasMore) {
      const response = await getNotion().databases.query({
        database_id: NOTION_DATABASES.PLANNING,
        filter: {
          and: [
            {
              // Date >= aujourd'hui
              property: NOTION_PROPERTIES.PLANNING.DATE,
              date: {
                on_or_after: today.toISOString(),
              },
            },
            {
              or: [
                {
                  // Relation vide
                  property: NOTION_PROPERTIES.PLANNING.FORMATEUR,
                  relation: {
                    is_empty: true,
                  },
                },
                {
                  // OU formateur = "SANS FORMATEUR"
                  property: NOTION_PROPERTIES.PLANNING.FORMATEUR,
                  relation: {
                    contains: SANS_FORMATEUR_ID,
                  },
                },
              ],
            },
          ],
        },
        sorts: [
          {
            property: NOTION_PROPERTIES.PLANNING.DATE,
            direction: "ascending", // Tri croissant par défaut
          },
        ],
        start_cursor: startCursor,
        page_size: 100,
      });

      allResults.push(...response.results);
      hasMore = response.has_more;
      startCursor = response.next_cursor || undefined;
    }

    return allResults.map((page: any) => {
      const props = page.properties;
      return PlanningNotionSchema.parse({
        id: page.id,
        nom: NH.getTitle(props[NOTION_PROPERTIES.PLANNING.NOM]),
        formateurId: NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.FORMATEUR])[0] || null,
        ecoleId: NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.ECOLE])[0] || null,
        ecoleNom: null, // Non enrichi dans listAll pour performance
        date: NH.getDate(props[NOTION_PROPERTIES.PLANNING.DATE]),
        status: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS]),
        horaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.HORAIRE]),
        niveau: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.NIVEAU]),
        adresse: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.ADRESSE]),
        tjmFormateur: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TJM_FORMATEUR]),
        tauxHoraire: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TAUX_HORAIRE]),
        bdc: NH.getCheckbox(props[NOTION_PROPERTIES.PLANNING.BDC]),
        bdcSignature: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.BDC_SIGNATURE]),
        bonCommandeUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.BON_COMMANDE]).map(f => f.url),
        factureUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE]).map(f => f.url),
        facturePrestationUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE_PRESTATION]).map(f => f.url),
        numDevis: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.NUM_DEVIS]),
        statusPaiement: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS_PAIEMENT]),
        commentaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.COMMENTAIRE]),
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
      });
    });
  },

  /**
   * Récupère les sessions futures (à partir d'aujourd'hui)
   */
  async findUpcoming(): Promise<PlanningNotion[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const response = await getNotion().databases.query({
      database_id: NOTION_DATABASES.PLANNING,
      filter: {
        property: NOTION_PROPERTIES.PLANNING.DATE,
        date: {
          on_or_after: today.toISOString(),
        },
      },
      sorts: [
        {
          property: NOTION_PROPERTIES.PLANNING.DATE,
          direction: "ascending",
        },
      ],
    });

    return response.results.map((page: any) => {
      const props = page.properties;
      return PlanningNotionSchema.parse({
        id: page.id,
        nom: NH.getTitle(props[NOTION_PROPERTIES.PLANNING.NOM]),
        formateurId: NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.FORMATEUR])[0] || null,
        ecoleId: NH.getRelationIds(props[NOTION_PROPERTIES.PLANNING.ECOLE])[0] || null,
        ecoleNom: null, // Non enrichi pour performance
        date: NH.getDate(props[NOTION_PROPERTIES.PLANNING.DATE]),
        status: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS]),
        horaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.HORAIRE]),
        niveau: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.NIVEAU]),
        adresse: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.ADRESSE]),
        tjmFormateur: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TJM_FORMATEUR]),
        tauxHoraire: NH.getNumber(props[NOTION_PROPERTIES.PLANNING.TAUX_HORAIRE]),
        bdc: NH.getCheckbox(props[NOTION_PROPERTIES.PLANNING.BDC]),
        bdcSignature: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.BDC_SIGNATURE]),
        bonCommandeUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.BON_COMMANDE]).map(f => f.url),
        factureUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE]).map(f => f.url),
        facturePrestationUrls: NH.getFiles(props[NOTION_PROPERTIES.PLANNING.FACTURE_PRESTATION]).map(f => f.url),
        numDevis: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.NUM_DEVIS]),
        statusPaiement: NH.getSelect(props[NOTION_PROPERTIES.PLANNING.STATUS_PAIEMENT]),
        commentaire: NH.getRichText(props[NOTION_PROPERTIES.PLANNING.COMMENTAIRE]),
        createdAt: new Date(page.created_time),
        updatedAt: new Date(page.last_edited_time),
      });
    });
  },
};
