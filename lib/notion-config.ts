/**
 * Configuration des bases de données Notion
 * IDs des bases principales utilisées par l'application
 */

export const NOTION_DATABASES = {
  // IDs réels récupérés via l'API Notion (toutes accessibles avec l'intégration)
  FORMATEUR: "1cd973a9-7e80-4c36-b39d-173248e8734b",
  DOCUMENT_FREELANCE: "0f83c465-41b8-4979-8f57-e5b249bcfe85",
  PLANNING: "c22c0e90-8b14-4f49-9677-7ff014d3df64",
  PLANNING_ALT: "1a1b67cb-5224-80e0-ae7d-f34d48d61b0d", // Planning (1) - backup/alternative
  // ECOLE: Non trouvée - soit pas partagée avec l'intégration, soit intégrée dans Planning
} as const;

/**
 * Mapping des propriétés Notion vers nos entités
 */
export const NOTION_PROPERTIES = {
  FORMATEUR: {
    NOM: "Nom",
    SPECIALITE: "Spécialité",
    EMAIL: "E-mail",
    TELEPHONE: "Téléphone",
    ACTIF: "Actif",
    PERSONNE: "Personne",
    FORMATEUR_REFERENT: "Formateur Référent",
    DOCUMENT: "Document → https://tally.so/r/w4x0RX",
    // Rollups depuis Document Freelance
    CNI: "CNI",
    RIB: "RIB",
    CVS: "CVs",
    DIPLOME: "Diplome",
    ATTESTATION_INSEE: "Attestation INSEE",
    ATTESTATION_VIGILANCE: "Attestation Vigilance",
    ATTESTATION_SECU: "Attestation Sécu",
    B3: "B3",
    // Fichiers directs
    CVS_ANONYMISES: "Cvs Anonymisés",
  },
  DOCUMENT_FREELANCE: {
    ID: "ID",
    NOM_COMPLET: "Nom Complet",
    EMAIL: "E-mail",
    TELEPHONE: "Téléphone",
    FORMATEUR: "Formateur",
    NIVEAU_TRAITEMENT: "Niveau de traitement",
    DATE: "Date",
    DATE_CREATION: "Date de création",
    PERSONNE: "Personne",
    // Documents (files)
    CNI: "CNI",
    RIB: "RIB",
    CVS: "CVs",
    DIPLOME: "Diplome",
    ATTESTATION_INSEE: "Attestation INSEE",
    ATTESTATION_VIGILANCE: "Attestation Vigilance",
    ATTESTATION_SECU: "Attestation Sécu",
    B3: "B3",
    NDA: "NDA",
    RC_PRO: "RC PRO",
    TEXTE: "Texte",
  },
  PLANNING: {
    NOM: "Nom",
    FORMATEUR: "Formateur",
    ECOLE: "Ecole",
    DATE: "Date",
    STATUS: "Status",
    HORAIRE: "horaire",
    NIVEAU: "Niveau",
    ADRESSE: "Adresse",
    BDC: "BDC",
    BDC_SIGNATURE: "BDC en signature ?",
    BON_COMMANDE: "Bon de commande",
    FACTURE: "Facture",
    FACTURE_PRESTATION: "Facture prestation",
    NUM_DEVIS: "N° Devis",
    PAIEMENT: "Paiement ",
    PERSONNE: "Personne",
    STATUS_PAIEMENT: "Status paiement",
    TAUX_HORAIRE: "TAUX HORAIRE",
    TJM_FORMATEUR: "TJM Formateur",
    COMMENTAIRE: "commentaire",
  },
} as const;
