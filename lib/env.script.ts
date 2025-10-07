/**
 * Configuration d'environnement pour les scripts Node (non Next.js)
 * Utilise directement process.env sans validation stricte
 */

export const scriptEnv = {
  NOTION_API_KEY: process.env.NOTION_API_KEY || "",
  DATABASE_URL: process.env.DATABASE_URL || "",
  NODE_ENV: process.env.NODE_ENV || "development",
};
