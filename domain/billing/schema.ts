import { z } from "zod";

// ────────────────────────────────────────────────────────────
// Enums
// ────────────────────────────────────────────────────────────

export const InvoiceStatusSchema = z.enum([
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "PAID",
]);

export const AttachmentTypeSchema = z.enum(["SUPPORT", "EMARGEMENT", "AUTRE"]);

// ────────────────────────────────────────────────────────────
// Invoice
// ────────────────────────────────────────────────────────────

export const InvoiceAttachmentSchema = z.object({
  id: z.string(),
  invoiceId: z.string(),
  type: AttachmentTypeSchema,
  fileUrl: z.string(),
  createdAt: z.coerce.date(),
});

export const InvoiceSchema = z.object({
  id: z.string(),
  trainerId: z.string(),
  missionId: z.string(),
  number: z.string(),
  issueDate: z.coerce.date(),
  dueDate: z.coerce.date(),
  amountHT: z.number().positive(),
  vatRate: z.number().min(0).max(1),
  amountTTC: z.number().positive(),
  currency: z.string().default("EUR"),
  status: InvoiceStatusSchema,
  pdfUrl: z.string().nullable(),
  reviewerId: z.string().nullable(),
  reviewNotes: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const InvoiceWithAttachmentsSchema = InvoiceSchema.extend({
  attachments: z.array(InvoiceAttachmentSchema),
});

// ────────────────────────────────────────────────────────────
// Inputs
// ────────────────────────────────────────────────────────────

export const CreateInvoiceInputSchema = z.object({
  missionId: z.string(),
  number: z.string().min(1),
  issueDate: z.coerce.date(),
  dueDate: z.coerce.date(),
  amountHT: z.number().positive(),
  vatRate: z.number().min(0).max(1).default(0.2),
  currency: z.string().default("EUR"),
  pdfFile: z.instanceof(File).optional(),
  attachments: z
    .array(
      z.object({
        type: AttachmentTypeSchema,
        file: z.instanceof(File),
      })
    )
    .optional(),
});

export const SubmitInvoiceInputSchema = z.object({
  invoiceId: z.string(),
  attachments: z.array(
    z.object({
      type: AttachmentTypeSchema,
      file: z.instanceof(File),
    })
  ),
});

export const ReviewInvoiceInputSchema = z.object({
  invoiceId: z.string(),
  status: z.enum(["APPROVED", "REJECTED"]),
  notes: z.string().optional(),
});

// ────────────────────────────────────────────────────────────
// Types inférés
// ────────────────────────────────────────────────────────────

export type Invoice = z.infer<typeof InvoiceSchema>;
export type InvoiceWithAttachments = z.infer<typeof InvoiceWithAttachmentsSchema>;
export type InvoiceAttachment = z.infer<typeof InvoiceAttachmentSchema>;
export type CreateInvoiceInput = z.infer<typeof CreateInvoiceInputSchema>;
export type SubmitInvoiceInput = z.infer<typeof SubmitInvoiceInputSchema>;
export type ReviewInvoiceInput = z.infer<typeof ReviewInvoiceInputSchema>;
