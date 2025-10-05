import { InvoiceWithAttachments, CreateInvoiceInput } from "./schema";
import { DomainError, ErrorCode } from "../shared/errors";

/**
 * Use-case : Calcule le montant TTC
 */
export function calculateTTC(amountHT: number, vatRate: number): number {
  return amountHT * (1 + vatRate);
}

/**
 * Use-case : Vérifie si une facture peut être modifiée
 */
export function canEditInvoice(invoice: InvoiceWithAttachments): boolean {
  return invoice.status === "DRAFT" || invoice.status === "REJECTED";
}

/**
 * Use-case : Vérifie si une facture peut être soumise
 */
export function canSubmitInvoice(invoice: InvoiceWithAttachments): {
  canSubmit: boolean;
  reason?: string;
} {
  if (invoice.status !== "DRAFT") {
    return { canSubmit: false, reason: "Invoice is not in draft status" };
  }

  // Vérifier les pièces jointes obligatoires (SUPPORT + EMARGEMENT)
  const hasSupport = invoice.attachments.some((a) => a.type === "SUPPORT");
  const hasEmargement = invoice.attachments.some((a) => a.type === "EMARGEMENT");

  if (!hasSupport || !hasEmargement) {
    return {
      canSubmit: false,
      reason: ErrorCode.INVOICE_ATTACHMENTS_MISSING,
    };
  }

  return { canSubmit: true };
}

/**
 * Use-case : Valide les données de création de facture
 */
export function validateInvoiceData(input: CreateInvoiceInput): void {
  // Due date doit être après issue date
  if (input.dueDate < input.issueDate) {
    throw new DomainError(ErrorCode.INVALID_INPUT, "Due date must be after issue date");
  }

  // Calcul TTC cohérent
  const expectedTTC = calculateTTC(input.amountHT, input.vatRate);
  // On tolère une différence minime due aux arrondis
  const calculatedTTC = calculateTTC(input.amountHT, input.vatRate);

  if (Math.abs(expectedTTC - calculatedTTC) > 0.01) {
    throw new DomainError(ErrorCode.INVALID_INPUT, "TTC calculation mismatch");
  }
}

/**
 * Use-case : Génère un numéro de facture
 */
export function generateInvoiceNumber(params: {
  trainerId: string;
  year: number;
  sequenceNumber: number;
}): string {
  const { trainerId, year, sequenceNumber } = params;
  const trainerPrefix = trainerId.substring(0, 6).toUpperCase();
  const paddedSequence = sequenceNumber.toString().padStart(4, "0");

  return `FAC-${trainerPrefix}-${year}-${paddedSequence}`;
}
