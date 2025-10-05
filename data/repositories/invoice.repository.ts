import "server-only";
import prisma from "@/lib/prisma";
import {
  Invoice,
  InvoiceSchema,
  InvoiceWithAttachments,
  InvoiceWithAttachmentsSchema,
  InvoiceAttachment,
  InvoiceAttachmentSchema,
} from "@/domain/billing/schema";

/**
 * Repository pour les Invoices
 */
export class InvoiceRepository {
  /**
   * Crée une facture (transaction)
   */
  async create(data: {
    trainerId: string;
    missionId: string;
    number: string;
    issueDate: Date;
    dueDate: Date;
    amountHT: number;
    vatRate: number;
    amountTTC: number;
    currency: string;
    pdfUrl?: string;
  }): Promise<Invoice> {
    const invoice = await prisma.invoice.create({
      data: {
        trainerId: data.trainerId,
        missionId: data.missionId,
        number: data.number,
        issueDate: data.issueDate,
        dueDate: data.dueDate,
        amountHT: data.amountHT,
        vatRate: data.vatRate,
        amountTTC: data.amountTTC,
        currency: data.currency,
        pdfUrl: data.pdfUrl,
        status: "DRAFT",
      },
    });

    return InvoiceSchema.parse(invoice);
  }

  /**
   * Récupère une facture avec ses pièces jointes
   */
  async findByIdWithAttachments(id: string): Promise<InvoiceWithAttachments | null> {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        attachments: true,
      },
    });

    if (!invoice) return null;

    return InvoiceWithAttachmentsSchema.parse(invoice);
  }

  /**
   * Liste les factures d'un formateur
   */
  async listByTrainer(trainerId: string): Promise<InvoiceWithAttachments[]> {
    const invoices = await prisma.invoice.findMany({
      where: { trainerId },
      include: {
        attachments: true,
      },
      orderBy: { issueDate: "desc" },
    });

    return invoices.map((inv) => InvoiceWithAttachmentsSchema.parse(inv));
  }

  /**
   * Ajoute une pièce jointe à une facture
   */
  async addAttachment(data: {
    invoiceId: string;
    type: "SUPPORT" | "EMARGEMENT" | "AUTRE";
    fileUrl: string;
  }): Promise<InvoiceAttachment> {
    const attachment = await prisma.invoiceAttachment.create({
      data: {
        invoiceId: data.invoiceId,
        type: data.type,
        fileUrl: data.fileUrl,
      },
    });

    return InvoiceAttachmentSchema.parse(attachment);
  }

  /**
   * Soumet une facture (transaction : vérification + changement de statut)
   */
  async submit(invoiceId: string): Promise<InvoiceWithAttachments> {
    const result = await prisma.$transaction(async (tx) => {
      // Récupère la facture avec pièces jointes
      const invoice = await tx.invoice.findUnique({
        where: { id: invoiceId },
        include: { attachments: true },
      });

      if (!invoice) {
        throw new Error("INVOICE_NOT_FOUND");
      }

      if (invoice.status !== "DRAFT") {
        throw new Error("INVOICE_CANNOT_BE_EDITED");
      }

      // Vérifie la présence des pièces obligatoires
      const hasSupport = invoice.attachments.some((a) => a.type === "SUPPORT");
      const hasEmargement = invoice.attachments.some((a) => a.type === "EMARGEMENT");

      if (!hasSupport || !hasEmargement) {
        throw new Error("INVOICE_ATTACHMENTS_MISSING");
      }

      // Change le statut
      const updated = await tx.invoice.update({
        where: { id: invoiceId },
        data: { status: "SUBMITTED" },
        include: { attachments: true },
      });

      return updated;
    });

    return InvoiceWithAttachmentsSchema.parse(result);
  }

  /**
   * Review d'une facture (Admin)
   */
  async review(
    invoiceId: string,
    status: "APPROVED" | "REJECTED",
    reviewerId: string,
    notes?: string
  ): Promise<Invoice> {
    const invoice = await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status,
        reviewerId,
        reviewNotes: notes,
      },
    });

    return InvoiceSchema.parse(invoice);
  }

  /**
   * Marque une facture comme payée (transaction avec création de Payout)
   */
  async markAsPaid(
    invoiceId: string,
    paymentData: {
      paidAt: Date;
      method: string;
      reference?: string;
    }
  ): Promise<Invoice> {
    const result = await prisma.$transaction(async (tx) => {
      // Met à jour le statut de la facture
      const invoice = await tx.invoice.update({
        where: { id: invoiceId },
        data: { status: "PAID" },
      });

      // Crée le payout
      await tx.payout.create({
        data: {
          invoiceId,
          paidAt: paymentData.paidAt,
          method: paymentData.method,
          reference: paymentData.reference,
        },
      });

      return invoice;
    });

    return InvoiceSchema.parse(result);
  }

  /**
   * Liste les factures en attente de review (Admin)
   */
  async listPendingReview(): Promise<InvoiceWithAttachments[]> {
    const invoices = await prisma.invoice.findMany({
      where: { status: "SUBMITTED" },
      include: {
        attachments: true,
        trainer: {
          include: {
            user: {
              select: { email: true },
            },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return invoices.map((inv) => InvoiceWithAttachmentsSchema.parse(inv));
  }
}

// Singleton
export const invoiceRepository = new InvoiceRepository();
