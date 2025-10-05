import { DomainError, ErrorCode } from "../shared/errors";
import { Mission, Application, ApplyToMissionInput } from "./schema";

/**
 * Use-case : Vérifie si un formateur peut candidater à une mission
 */
export function canApplyToMission(params: {
  mission: Mission;
  existingApplication?: Application | null;
  trainerIsCompliant: boolean;
}): { canApply: boolean; reason?: string } {
  const { mission, existingApplication, trainerIsCompliant } = params;

  // Mission doit être PUBLISHED
  if (mission.status !== "PUBLISHED") {
    return {
      canApply: false,
      reason: ErrorCode.MISSION_NOT_PUBLISHED,
    };
  }

  // Pas de candidature en double
  if (existingApplication) {
    return {
      canApply: false,
      reason: ErrorCode.ALREADY_APPLIED,
    };
  }

  // Documents obligatoires doivent être valides
  if (!trainerIsCompliant) {
    return {
      canApply: false,
      reason: ErrorCode.DOCS_MISSING,
    };
  }

  return { canApply: true };
}

/**
 * Use-case : Calcule un score de matching entre formateur et mission
 */
export function calculateMissionMatch(params: {
  missionSkillIds: string[];
  trainerSkillIds: string[];
}): number {
  const { missionSkillIds, trainerSkillIds } = params;

  if (missionSkillIds.length === 0) return 0;

  const matchingSkills = missionSkillIds.filter((skillId) => trainerSkillIds.includes(skillId));

  return (matchingSkills.length / missionSkillIds.length) * 100;
}

/**
 * Use-case : Valide les données d'une candidature
 */
export function validateApplication(input: ApplyToMissionInput): void {
  // Vérifications métier supplémentaires si nécessaire
  if (input.expectedRate && input.expectedRate < 0) {
    throw new DomainError(ErrorCode.RATE_OUT_OF_RANGE, "Expected rate cannot be negative");
  }

  // Autres validations business...
}

/**
 * Use-case : Détermine si une mission est en retard
 */
export function isMissionOverdue(mission: Mission): boolean {
  return mission.status !== "DONE" && mission.status !== "CANCELLED" && mission.endDate < new Date();
}
