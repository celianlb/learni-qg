import { add } from "date-fns";
import { DocumentType, TrainerDocument, TrainerDocumentWithType } from "./schema";
import { DomainError, ErrorCode } from "../shared/errors";

/**
 * Use-case : Calcule la date d'expiration d'un document
 */
export function calculateExpirationDate(params: {
  documentType: DocumentType;
  issuedAt: Date;
}): Date | null {
  const { documentType, issuedAt } = params;

  if (!documentType.validityDays) {
    return null; // Document sans expiration
  }

  return add(issuedAt, { days: documentType.validityDays });
}

/**
 * Use-case : Vérifie si un document est expiré
 */
export function isDocumentExpired(document: TrainerDocumentWithType, now: Date = new Date()): boolean {
  if (!document.expiresAt) {
    return false; // Pas de date d'expiration
  }

  return document.expiresAt < now;
}

/**
 * Use-case : Vérifie si le formateur est conforme (tous documents requis valides)
 */
export function isTrainerCompliant(params: {
  requiredDocTypes: DocumentType[];
  trainerDocuments: TrainerDocumentWithType[];
}): { isCompliant: boolean; missingDocs: string[]; expiredDocs: string[] } {
  const { requiredDocTypes, trainerDocuments } = params;
  const now = new Date();

  const missingDocs: string[] = [];
  const expiredDocs: string[] = [];

  for (const docType of requiredDocTypes) {
    if (!docType.required) continue;

    const trainerDoc = trainerDocuments.find((d) => d.typeId === docType.id);

    // Document manquant
    if (!trainerDoc) {
      missingDocs.push(docType.code);
      continue;
    }

    // Document pas encore approuvé
    if (trainerDoc.status !== "APPROVED") {
      missingDocs.push(docType.code);
      continue;
    }

    // Document expiré
    if (trainerDoc.expiresAt && trainerDoc.expiresAt < now) {
      expiredDocs.push(docType.code);
    }
  }

  return {
    isCompliant: missingDocs.length === 0 && expiredDocs.length === 0,
    missingDocs,
    expiredDocs,
  };
}

/**
 * Use-case : Récupère les documents expirant bientôt
 */
export function getExpiringDocuments(
  documents: TrainerDocumentWithType[],
  daysThreshold: number = 30
): TrainerDocumentWithType[] {
  const now = new Date();
  const thresholdDate = add(now, { days: daysThreshold });

  return documents.filter(
    (doc) =>
      doc.status === "APPROVED" &&
      doc.expiresAt &&
      doc.expiresAt > now &&
      doc.expiresAt <= thresholdDate
  );
}
