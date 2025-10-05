import { describe, it, expect } from "vitest";
import {
  canApplyToMission,
  calculateMissionMatch,
  validateApplication,
  isMissionOverdue,
} from "@/domain/mission/use-cases";
import { Mission, Application } from "@/domain/mission/schema";
import { ErrorCode } from "@/domain/shared/errors";

describe("Mission Use Cases", () => {
  describe("canApplyToMission", () => {
    const mockMission: Mission = {
      id: "1",
      title: "Test Mission",
      description: "Description",
      client: "Client A",
      locationType: "REMOTE",
      address: null,
      rate: 500,
      rateType: "DAILY",
      currency: "EUR",
      startDate: new Date("2025-12-01"),
      endDate: new Date("2025-12-05"),
      sessionsCount: 5,
      status: "PUBLISHED",
      createdBy: "admin1",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it("should allow application when all conditions are met", () => {
      const result = canApplyToMission({
        mission: mockMission,
        existingApplication: null,
        trainerIsCompliant: true,
      });

      expect(result.canApply).toBe(true);
      expect(result.reason).toBeUndefined();
    });

    it("should reject application when mission is not published", () => {
      const draftMission = { ...mockMission, status: "DRAFT" as const };

      const result = canApplyToMission({
        mission: draftMission,
        existingApplication: null,
        trainerIsCompliant: true,
      });

      expect(result.canApply).toBe(false);
      expect(result.reason).toBe(ErrorCode.MISSION_NOT_PUBLISHED);
    });

    it("should reject application when trainer already applied", () => {
      const existingApp: Application = {
        id: "app1",
        missionId: "1",
        trainerId: "trainer1",
        coverNote: null,
        expectedRate: null,
        status: "PENDING",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = canApplyToMission({
        mission: mockMission,
        existingApplication: existingApp,
        trainerIsCompliant: true,
      });

      expect(result.canApply).toBe(false);
      expect(result.reason).toBe(ErrorCode.ALREADY_APPLIED);
    });

    it("should reject application when trainer is not compliant", () => {
      const result = canApplyToMission({
        mission: mockMission,
        existingApplication: null,
        trainerIsCompliant: false,
      });

      expect(result.canApply).toBe(false);
      expect(result.reason).toBe(ErrorCode.DOCS_MISSING);
    });
  });

  describe("calculateMissionMatch", () => {
    it("should return 100% for exact match", () => {
      const result = calculateMissionMatch({
        missionSkillIds: ["skill1", "skill2", "skill3"],
        trainerSkillIds: ["skill1", "skill2", "skill3"],
      });

      expect(result).toBe(100);
    });

    it("should return 50% for half match", () => {
      const result = calculateMissionMatch({
        missionSkillIds: ["skill1", "skill2"],
        trainerSkillIds: ["skill1", "skill3"],
      });

      expect(result).toBe(50);
    });

    it("should return 0% for no match", () => {
      const result = calculateMissionMatch({
        missionSkillIds: ["skill1", "skill2"],
        trainerSkillIds: ["skill3", "skill4"],
      });

      expect(result).toBe(0);
    });

    it("should return 0% when mission has no skills", () => {
      const result = calculateMissionMatch({
        missionSkillIds: [],
        trainerSkillIds: ["skill1", "skill2"],
      });

      expect(result).toBe(0);
    });
  });

  describe("isMissionOverdue", () => {
    it("should return false for mission ending in future", () => {
      const futureMission: Mission = {
        ...mockMission,
        status: "IN_PROGRESS",
        endDate: new Date("2050-12-31"),
      } as Mission;

      expect(isMissionOverdue(futureMission)).toBe(false);
    });

    it("should return true for mission past end date", () => {
      const pastMission: Mission = {
        ...mockMission,
        status: "IN_PROGRESS",
        endDate: new Date("2020-01-01"),
      } as Mission;

      expect(isMissionOverdue(pastMission)).toBe(true);
    });

    it("should return false for completed mission even if past", () => {
      const completedMission: Mission = {
        ...mockMission,
        status: "DONE",
        endDate: new Date("2020-01-01"),
      } as Mission;

      expect(isMissionOverdue(completedMission)).toBe(false);
    });
  });
});

const mockMission: Mission = {
  id: "1",
  title: "Test",
  description: "Desc",
  client: "Client",
  locationType: "REMOTE",
  address: null,
  rate: 500,
  rateType: "DAILY",
  currency: "EUR",
  startDate: new Date(),
  endDate: new Date(),
  sessionsCount: 1,
  status: "PUBLISHED",
  createdBy: "admin",
  createdAt: new Date(),
  updatedAt: new Date(),
};
