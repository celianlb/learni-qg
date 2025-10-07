import { Client } from "@notionhq/client";

/**
 * Client Notion singleton pour accéder aux bases de données
 */
class NotionClient {
  private static instance: Client;

  static getInstance(): Client {
    if (!NotionClient.instance) {
      // Utiliser directement process.env pour éviter les problèmes avec les scripts
      const apiKey = process.env.NOTION_API_KEY;
      if (!apiKey) {
        throw new Error("NOTION_API_KEY n'est pas défini dans les variables d'environnement");
      }
      NotionClient.instance = new Client({
        auth: apiKey,
      });
    }
    return NotionClient.instance;
  }
}

// Lazy getter pour permettre le chargement après que dotenv ait chargé les variables
let _cachedClient: Client | null = null;

export const notionClient: Client = new Proxy({} as Client, {
  get(_target, prop: string | symbol) {
    if (_cachedClient === null) {
      _cachedClient = NotionClient.getInstance();
    }
    const value = (_cachedClient as any)[prop];
    // Si c'est une fonction, bind this correctement
    if (typeof value === "function") {
      return value.bind(_cachedClient);
    }
    return value;
  },
});

/**
 * Helpers pour extraire les valeurs des propriétés Notion
 */
export const NotionHelpers = {
  /**
   * Extrait le texte d'une propriété title
   */
  getTitle(property: any): string {
    return property?.title?.[0]?.plain_text || "";
  },

  /**
   * Extrait le texte d'une propriété rich_text
   */
  getRichText(property: any): string {
    return property?.rich_text?.[0]?.plain_text || "";
  },

  /**
   * Extrait un email
   */
  getEmail(property: any): string {
    return property?.email || "";
  },

  /**
   * Extrait un numéro de téléphone
   */
  getPhoneNumber(property: any): string {
    return property?.phone_number || "";
  },

  /**
   * Extrait une date
   */
  getDate(property: any): Date | null {
    const dateStr = property?.date?.start;
    return dateStr ? new Date(dateStr) : null;
  },

  /**
   * Extrait un select
   */
  getSelect(property: any): string | null {
    return property?.select?.name || null;
  },

  /**
   * Extrait un multi_select
   */
  getMultiSelect(property: any): string[] {
    return property?.multi_select?.map((s: any) => s.name) || [];
  },

  /**
   * Extrait un checkbox
   */
  getCheckbox(property: any): boolean {
    return property?.checkbox || false;
  },

  /**
   * Extrait un number
   */
  getNumber(property: any): number | null {
    return property?.number ?? null;
  },

  /**
   * Extrait une URL
   */
  getUrl(property: any): string | null {
    return property?.url || null;
  },

  /**
   * Extrait les IDs de relation
   */
  getRelationIds(property: any): string[] {
    return property?.relation?.map((r: any) => r.id) || [];
  },

  /**
   * Extrait les fichiers (URLs)
   */
  getFiles(property: any): Array<{ name: string; url: string }> {
    return (
      property?.files?.map((f: any) => ({
        name: f.name,
        url: f.file?.url || f.external?.url || "",
      })) || []
    );
  },

  /**
   * Extrait le premier fichier d'une propriété files
   */
  getFirstFileUrl(property: any): string | null {
    const files = NotionHelpers.getFiles(property);
    return files.length > 0 ? files[0].url : null;
  },

  /**
   * Extrait les personnes (people)
   */
  getPeople(property: any): string[] {
    return property?.people?.map((p: any) => p.id) || [];
  },

  /**
   * Extrait une valeur de rollup (selon le type)
   */
  getRollup(property: any): any {
    const rollup = property?.rollup;
    if (!rollup) return null;

    switch (rollup.type) {
      case "array":
        return rollup.array || [];
      case "number":
        return rollup.number;
      case "date":
        return rollup.date?.start ? new Date(rollup.date.start) : null;
      default:
        return null;
    }
  },

  /**
   * Extrait created_time
   */
  getCreatedTime(property: any): Date {
    return new Date(property?.created_time || Date.now());
  },

  /**
   * Extrait last_edited_time
   */
  getLastEditedTime(property: any): Date {
    return new Date(property?.last_edited_time || Date.now());
  },
};

/**
 * Helpers pour créer des propriétés Notion
 */
export const NotionPropertyBuilders = {
  title(text: string) {
    return {
      title: [{ text: { content: text } }],
    };
  },

  richText(text: string) {
    return {
      rich_text: [{ text: { content: text } }],
    };
  },

  email(email: string) {
    return { email };
  },

  phoneNumber(phone: string) {
    return { phone_number: phone };
  },

  date(date: Date | string) {
    const dateStr = typeof date === "string" ? date : date.toISOString().split("T")[0];
    return {
      date: { start: dateStr },
    };
  },

  select(name: string) {
    return {
      select: { name },
    };
  },

  multiSelect(names: string[]) {
    return {
      multi_select: names.map((name) => ({ name })),
    };
  },

  checkbox(checked: boolean) {
    return { checkbox: checked };
  },

  number(num: number) {
    return { number: num };
  },

  url(url: string) {
    return { url };
  },

  relation(pageIds: string[]) {
    return {
      relation: pageIds.map((id) => ({ id })),
    };
  },

  people(userIds: string[]) {
    return {
      people: userIds.map((id) => ({ id })),
    };
  },
};
