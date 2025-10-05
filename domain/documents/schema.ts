import { z } from "zod";

// ────────────────────────────────────────────────────────────
// Enums
// ────────────────────────────────────────────────────────────

export const DocumentStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED", "EXPIRED"]);

export const DocumentCodeSchema = z.enum([
  "CNI",
  "B3",
  "INSEE",
  "VIGILANCE",
  "RIB",
  "CV",
  "DIPLOME",
  "RCPRO",
  "NDA",
]);

// ────────────────────────────────────────────────────────────
// DocumentType
// ────────────────────────────────────────────────────────────

export const DocumentTypeSchema = z.object({
  id: z.string(),
  code: DocumentCodeSchema,
  displayName: z.string(),
  required: z.boolean(),
  validityDays: z.number().int().nullable(),
});

// ────────────────────────────────────────────────────────────
// TrainerDocument
// ────────────────────────────────────────────────────────────

export const TrainerDocumentSchema = z.object({
  id: z.string(),
  trainerId: z.string(),
  typeId: z.string(),
  fileUrl: z.string(),
  issuedAt: z.coerce.date().nullable(),
  expiresAt: z.coerce.date().nullable(),
  status: DocumentStatusSchema,
  reviewerId: z.string().nullable(),
  reviewNotes: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const TrainerDocumentWithTypeSchema = TrainerDocumentSchema.extend({
  type: DocumentTypeSchema,
});

// ────────────────────────────────────────────────────────────
// Inputs
// ────────────────────────────────────────────────────────────

export const UploadDocumentInputSchema = z.object({
  typeId: z.string(),
  file: z.instanceof(File),
  issuedAt: z.coerce.date().optional(),
});

export const ReviewDocumentInputSchema = z.object({
  documentId: z.string(),
  status: z.enum(["APPROVED", "REJECTED"]),
  notes: z.string().optional(),
});

// ────────────────────────────────────────────────────────────
// Types inférés
// ────────────────────────────────────────────────────────────

export type DocumentType = z.infer<typeof DocumentTypeSchema>;
export type TrainerDocument = z.infer<typeof TrainerDocumentSchema>;
export type TrainerDocumentWithType = z.infer<typeof TrainerDocumentWithTypeSchema>;
export type UploadDocumentInput = z.infer<typeof UploadDocumentInputSchema>;
export type ReviewDocumentInput = z.infer<typeof ReviewDocumentInputSchema>;
export type DocumentCode = z.infer<typeof DocumentCodeSchema>;
