import "server-only";
import prisma from "@/lib/prisma";
import {
  DocumentType,
  DocumentTypeSchema,
  TrainerDocument,
  TrainerDocumentSchema,
  TrainerDocumentWithType,
  TrainerDocumentWithTypeSchema,
  DocumentCode,
} from "@/domain/documents/schema";

/**
 * Repository pour les DocumentTypes
 */
export class DocumentTypeRepository {
  /**
   * Liste tous les types de documents
   */
  async listAll(): Promise<DocumentType[]> {
    const types = await prisma.documentType.findMany({
      orderBy: { code: "asc" },
    });

    return types.map((t) => DocumentTypeSchema.parse(t));
  }

  /**
   * Récupère un type par code
   */
  async findByCode(code: DocumentCode): Promise<DocumentType | null> {
    const type = await prisma.documentType.findUnique({
      where: { code },
    });

    if (!type) return null;

    return DocumentTypeSchema.parse(type);
  }

  /**
   * Liste les types requis
   */
  async listRequired(): Promise<DocumentType[]> {
    const types = await prisma.documentType.findMany({
      where: { required: true },
      orderBy: { code: "asc" },
    });

    return types.map((t) => DocumentTypeSchema.parse(t));
  }
}

/**
 * Repository pour les TrainerDocuments
 */
export class TrainerDocumentRepository {
  /**
   * Crée un document formateur
   */
  async create(data: {
    trainerId: string;
    typeId: string;
    fileUrl: string;
    issuedAt?: Date;
    expiresAt?: Date | null;
  }): Promise<TrainerDocument> {
    const document = await prisma.trainerDocument.create({
      data: {
        trainerId: data.trainerId,
        typeId: data.typeId,
        fileUrl: data.fileUrl,
        issuedAt: data.issuedAt,
        expiresAt: data.expiresAt,
        status: "PENDING",
      },
    });

    return TrainerDocumentSchema.parse(document);
  }

  /**
   * Liste les documents d'un formateur avec leurs types
   */
  async listByTrainer(trainerId: string): Promise<TrainerDocumentWithType[]> {
    const documents = await prisma.trainerDocument.findMany({
      where: { trainerId },
      include: { type: true },
      orderBy: { createdAt: "desc" },
    });

    return documents.map((d) => TrainerDocumentWithTypeSchema.parse(d));
  }

  /**
   * Récupère un document par ID
   */
  async findById(id: string): Promise<TrainerDocumentWithType | null> {
    const document = await prisma.trainerDocument.findUnique({
      where: { id },
      include: { type: true },
    });

    if (!document) return null;

    return TrainerDocumentWithTypeSchema.parse(document);
  }

  /**
   * Met à jour le statut d'un document (review)
   */
  async updateStatus(
    id: string,
    status: "APPROVED" | "REJECTED",
    reviewerId: string,
    notes?: string
  ): Promise<TrainerDocument> {
    const document = await prisma.trainerDocument.update({
      where: { id },
      data: {
        status,
        reviewerId,
        reviewNotes: notes,
      },
    });

    return TrainerDocumentSchema.parse(document);
  }

  /**
   * Récupère les documents expirant bientôt (pour tous les formateurs)
   */
  async findExpiringSoon(daysThreshold: number): Promise<TrainerDocumentWithType[]> {
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);

    const now = new Date();

    const documents = await prisma.trainerDocument.findMany({
      where: {
        status: "APPROVED",
        expiresAt: {
          not: null,
          gt: now,
          lte: thresholdDate,
        },
      },
      include: { type: true, trainer: true },
      orderBy: { expiresAt: "asc" },
    });

    return documents.map((d) => TrainerDocumentWithTypeSchema.parse(d));
  }

  /**
   * Marque les documents expirés
   */
  async markExpired(): Promise<number> {
    const now = new Date();

    const result = await prisma.trainerDocument.updateMany({
      where: {
        status: "APPROVED",
        expiresAt: {
          not: null,
          lt: now,
        },
      },
      data: {
        status: "EXPIRED",
      },
    });

    return result.count;
  }
}

// Singletons
export const documentTypeRepository = new DocumentTypeRepository();
export const trainerDocumentRepository = new TrainerDocumentRepository();
