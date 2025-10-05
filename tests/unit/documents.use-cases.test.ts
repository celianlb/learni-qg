import { describe, it, expect } from "vitest";
import {
  calculateExpirationDate,
  isDocumentExpired,
  isTrainerCompliant,
  getExpiringDocuments,
} from "@/domain/documents/use-cases";
import { DocumentType, TrainerDocumentWithType } from "@/domain/documents/schema";

describe("Documents Use Cases", () => {
  describe("calculateExpirationDate", () => {
    it("should calculate expiration date correctly", () => {
      const docType: DocumentType = {
        id: "1",
        code: "CNI",
        displayName: "CNI",
        required: true,
        validityDays: 3650, // 10 ans
      };

      const issuedAt = new Date("2025-01-01");
      const expiresAt = calculateExpirationDate({ documentType: docType, issuedAt });

      // 3650 jours ajoutés à 2025-01-01 (années bissextiles incluses)
      expect(expiresAt).toEqual(new Date("2034-12-30"));
    });

    it("should return null for documents with no expiration", () => {
      const docType: DocumentType = {
        id: "2",
        code: "CV",
        displayName: "CV",
        required: true,
        validityDays: null,
      };

      const expiresAt = calculateExpirationDate({
        documentType: docType,
        issuedAt: new Date(),
      });

      expect(expiresAt).toBeNull();
    });
  });

  describe("isDocumentExpired", () => {
    it("should return true if document is expired", () => {
      const doc: TrainerDocumentWithType = {
        id: "1",
        trainerId: "t1",
        typeId: "dt1",
        fileUrl: "url",
        issuedAt: new Date("2020-01-01"),
        expiresAt: new Date("2020-12-31"),
        status: "APPROVED",
        reviewerId: null,
        reviewNotes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        type: {
          id: "dt1",
          code: "B3",
          displayName: "B3",
          required: true,
          validityDays: 90,
        },
      };

      const now = new Date("2025-01-01");
      expect(isDocumentExpired(doc, now)).toBe(true);
    });

    it("should return false if document is not expired", () => {
      const doc: TrainerDocumentWithType = {
        id: "1",
        trainerId: "t1",
        typeId: "dt1",
        fileUrl: "url",
        issuedAt: new Date("2025-01-01"),
        expiresAt: new Date("2050-12-31"),
        status: "APPROVED",
        reviewerId: null,
        reviewNotes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        type: {
          id: "dt1",
          code: "CNI",
          displayName: "CNI",
          required: true,
          validityDays: 3650,
        },
      };

      const now = new Date("2025-06-01");
      expect(isDocumentExpired(doc, now)).toBe(false);
    });

    it("should return false if document has no expiration date", () => {
      const doc: TrainerDocumentWithType = {
        id: "1",
        trainerId: "t1",
        typeId: "dt1",
        fileUrl: "url",
        issuedAt: new Date("2025-01-01"),
        expiresAt: null,
        status: "APPROVED",
        reviewerId: null,
        reviewNotes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        type: {
          id: "dt1",
          code: "CV",
          displayName: "CV",
          required: true,
          validityDays: null,
        },
      };

      expect(isDocumentExpired(doc)).toBe(false);
    });
  });

  describe("isTrainerCompliant", () => {
    const requiredDocs: DocumentType[] = [
      { id: "1", code: "CNI", displayName: "CNI", required: true, validityDays: 3650 },
      { id: "2", code: "B3", displayName: "B3", required: true, validityDays: 90 },
      { id: "3", code: "RIB", displayName: "RIB", required: true, validityDays: null },
    ];

    it("should return compliant when all required docs are present and valid", () => {
      const trainerDocs: TrainerDocumentWithType[] = [
        {
          id: "d1",
          trainerId: "t1",
          typeId: "1",
          fileUrl: "url1",
          issuedAt: new Date("2024-01-01"),
          expiresAt: new Date("2034-01-01"),
          status: "APPROVED",
          reviewerId: null,
          reviewNotes: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          type: requiredDocs[0],
        },
        {
          id: "d2",
          trainerId: "t1",
          typeId: "2",
          fileUrl: "url2",
          issuedAt: new Date("2025-09-01"),
          expiresAt: new Date("2025-11-30"), // Pas encore expiré
          status: "APPROVED",
          reviewerId: null,
          reviewNotes: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          type: requiredDocs[1],
        },
        {
          id: "d3",
          trainerId: "t1",
          typeId: "3",
          fileUrl: "url3",
          issuedAt: new Date("2024-01-01"),
          expiresAt: null,
          status: "APPROVED",
          reviewerId: null,
          reviewNotes: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          type: requiredDocs[2],
        },
      ];

      const result = isTrainerCompliant({ requiredDocTypes: requiredDocs, trainerDocuments: trainerDocs });

      expect(result.isCompliant).toBe(true);
      expect(result.missingDocs).toEqual([]);
      expect(result.expiredDocs).toEqual([]);
    });

    it("should return non-compliant when docs are missing", () => {
      const trainerDocs: TrainerDocumentWithType[] = []; // Aucun document

      const result = isTrainerCompliant({ requiredDocTypes: requiredDocs, trainerDocuments: trainerDocs });

      expect(result.isCompliant).toBe(false);
      expect(result.missingDocs).toEqual(["CNI", "B3", "RIB"]);
      expect(result.expiredDocs).toEqual([]);
    });

    it("should return non-compliant when docs are expired", () => {
      const trainerDocs: TrainerDocumentWithType[] = [
        {
          id: "d1",
          trainerId: "t1",
          typeId: "1",
          fileUrl: "url1",
          issuedAt: new Date("2015-01-01"),
          expiresAt: new Date("2020-01-01"), // Expiré
          status: "APPROVED",
          reviewerId: null,
          reviewNotes: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          type: requiredDocs[0],
        },
        {
          id: "d2",
          trainerId: "t1",
          typeId: "2",
          fileUrl: "url2",
          issuedAt: new Date("2025-01-01"),
          expiresAt: new Date("2025-04-01"),
          status: "APPROVED",
          reviewerId: null,
          reviewNotes: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          type: requiredDocs[1],
        },
        {
          id: "d3",
          trainerId: "t1",
          typeId: "3",
          fileUrl: "url3",
          issuedAt: new Date("2024-01-01"),
          expiresAt: null,
          status: "APPROVED",
          reviewerId: null,
          reviewNotes: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          type: requiredDocs[2],
        },
      ];

      const result = isTrainerCompliant({ requiredDocTypes: requiredDocs, trainerDocuments: trainerDocs });

      expect(result.isCompliant).toBe(false);
      expect(result.expiredDocs).toContain("CNI");
    });
  });
});
