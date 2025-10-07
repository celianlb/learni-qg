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
 * Schéma Zod pour un Document Freelance depuis Notion
 */
export const DocumentNotionSchema = z.object({
  id: z.string(),
  idCustom: z.string(), // ID personnalisé (title)
  nomComplet: z.string().nullable(),
  email: z.string().email().nullable(),
  telephone: z.string().nullable(),
  formateurId: z.string().nullable(), // Relation vers Formateur
  niveauTraitement: z.string().nullable(), // "En attente", "Validé", etc.
  date: z.date().nullable(),
  // Documents (file URLs)
  cniUrls: z.array(z.string()),
  ribUrls: z.array(z.string()),
  cvsUrls: z.array(z.string()),
  diplomeUrls: z.array(z.string()),
  attestationInseeUrls: z.array(z.string()),
  attestationVigilanceUrls: z.array(z.string()),
  attestationSecuUrls: z.array(z.string()),
  b3Urls: z.array(z.string()),
  ndaUrls: z.array(z.string()),
  rcProUrls: z.array(z.string()),
  texte: z.string().nullable(),
  createdAt: z.date(),
});

export type DocumentNotion = z.infer<typeof DocumentNotionSchema>;

/**
 * Repository pour gérer les Documents Freelance via Notion
 */
export const documentNotionRepository = {
  /**
   * Récupère tous les documents
   */
  async listAll(): Promise<DocumentNotion[]> {
    const response = await getNotion().databases.query({
      database_id: NOTION_DATABASES.DOCUMENT_FREELANCE,
      sorts: [
        {
          property: NOTION_PROPERTIES.DOCUMENT_FREELANCE.DATE_CREATION,
          direction: "descending",
        },
      ],
    });

    return response.results.map((page: any) => {
      const props = page.properties;
      return DocumentNotionSchema.parse({
        id: page.id,
        idCustom: NH.getTitle(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ID]),
        nomComplet: NH.getRichText(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NOM_COMPLET]),
        email: NH.getEmail(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.EMAIL]),
        telephone: NH.getPhoneNumber(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.TELEPHONE]),
        formateurId: NH.getRelationIds(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.FORMATEUR])[0] || null,
        niveauTraitement: NH.getSelect(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NIVEAU_TRAITEMENT]),
        date: NH.getDate(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.DATE]),
        cniUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.CNI]).map(f => f.url),
        ribUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.RIB]).map(f => f.url),
        cvsUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.CVS]).map(f => f.url),
        diplomeUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.DIPLOME]).map(f => f.url),
        attestationInseeUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_INSEE]).map(f => f.url),
        attestationVigilanceUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_VIGILANCE]).map(f => f.url),
        attestationSecuUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_SECU]).map(f => f.url),
        b3Urls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.B3]).map(f => f.url),
        ndaUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NDA]).map(f => f.url),
        rcProUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.RC_PRO]).map(f => f.url),
        texte: NH.getRichText(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.TEXTE]),
        createdAt: new Date(page.created_time),
      });
    });
  },

  /**
   * Récupère un document par son ID Notion
   */
  async findById(id: string): Promise<DocumentNotion | null> {
    try {
      const page = await getNotion().pages.retrieve({ page_id: id });
      if (!("properties" in page)) return null;

      const props = page.properties;
      return DocumentNotionSchema.parse({
        id: page.id,
        idCustom: NH.getTitle(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ID]),
        nomComplet: NH.getRichText(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NOM_COMPLET]),
        email: NH.getEmail(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.EMAIL]),
        telephone: NH.getPhoneNumber(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.TELEPHONE]),
        formateurId: NH.getRelationIds(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.FORMATEUR])[0] || null,
        niveauTraitement: NH.getSelect(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NIVEAU_TRAITEMENT]),
        date: NH.getDate(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.DATE]),
        cniUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.CNI]).map(f => f.url),
        ribUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.RIB]).map(f => f.url),
        cvsUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.CVS]).map(f => f.url),
        diplomeUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.DIPLOME]).map(f => f.url),
        attestationInseeUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_INSEE]).map(f => f.url),
        attestationVigilanceUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_VIGILANCE]).map(f => f.url),
        attestationSecuUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_SECU]).map(f => f.url),
        b3Urls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.B3]).map(f => f.url),
        ndaUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NDA]).map(f => f.url),
        rcProUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.RC_PRO]).map(f => f.url),
        texte: NH.getRichText(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.TEXTE]),
        createdAt: new Date(page.created_time),
      });
    } catch (error) {
      console.error("Error fetching document from Notion:", error);
      return null;
    }
  },

  /**
   * Récupère les documents d'un formateur
   */
  async findByFormateur(formateurId: string): Promise<DocumentNotion[]> {
    const response = await getNotion().databases.query({
      database_id: NOTION_DATABASES.DOCUMENT_FREELANCE,
      filter: {
        property: NOTION_PROPERTIES.DOCUMENT_FREELANCE.FORMATEUR,
        relation: {
          contains: formateurId,
        },
      },
    });

    return response.results.map((page: any) => {
      const props = page.properties;
      return DocumentNotionSchema.parse({
        id: page.id,
        idCustom: NH.getTitle(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ID]),
        nomComplet: NH.getRichText(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NOM_COMPLET]),
        email: NH.getEmail(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.EMAIL]),
        telephone: NH.getPhoneNumber(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.TELEPHONE]),
        formateurId: NH.getRelationIds(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.FORMATEUR])[0] || null,
        niveauTraitement: NH.getSelect(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NIVEAU_TRAITEMENT]),
        date: NH.getDate(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.DATE]),
        cniUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.CNI]).map(f => f.url),
        ribUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.RIB]).map(f => f.url),
        cvsUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.CVS]).map(f => f.url),
        diplomeUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.DIPLOME]).map(f => f.url),
        attestationInseeUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_INSEE]).map(f => f.url),
        attestationVigilanceUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_VIGILANCE]).map(f => f.url),
        attestationSecuUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_SECU]).map(f => f.url),
        b3Urls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.B3]).map(f => f.url),
        ndaUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NDA]).map(f => f.url),
        rcProUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.RC_PRO]).map(f => f.url),
        texte: NH.getRichText(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.TEXTE]),
        createdAt: new Date(page.created_time),
      });
    });
  },

  /**
   * Récupère les documents par niveau de traitement
   */
  async findByNiveauTraitement(niveau: string): Promise<DocumentNotion[]> {
    const response = await getNotion().databases.query({
      database_id: NOTION_DATABASES.DOCUMENT_FREELANCE,
      filter: {
        property: NOTION_PROPERTIES.DOCUMENT_FREELANCE.NIVEAU_TRAITEMENT,
        select: {
          equals: niveau,
        },
      },
    });

    return response.results.map((page: any) => {
      const props = page.properties;
      return DocumentNotionSchema.parse({
        id: page.id,
        idCustom: NH.getTitle(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ID]),
        nomComplet: NH.getRichText(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NOM_COMPLET]),
        email: NH.getEmail(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.EMAIL]),
        telephone: NH.getPhoneNumber(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.TELEPHONE]),
        formateurId: NH.getRelationIds(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.FORMATEUR])[0] || null,
        niveauTraitement: NH.getSelect(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NIVEAU_TRAITEMENT]),
        date: NH.getDate(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.DATE]),
        cniUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.CNI]).map(f => f.url),
        ribUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.RIB]).map(f => f.url),
        cvsUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.CVS]).map(f => f.url),
        diplomeUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.DIPLOME]).map(f => f.url),
        attestationInseeUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_INSEE]).map(f => f.url),
        attestationVigilanceUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_VIGILANCE]).map(f => f.url),
        attestationSecuUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.ATTESTATION_SECU]).map(f => f.url),
        b3Urls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.B3]).map(f => f.url),
        ndaUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.NDA]).map(f => f.url),
        rcProUrls: NH.getFiles(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.RC_PRO]).map(f => f.url),
        texte: NH.getRichText(props[NOTION_PROPERTIES.DOCUMENT_FREELANCE.TEXTE]),
        createdAt: new Date(page.created_time),
      });
    });
  },
};
