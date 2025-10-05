"use server";

import { requireTrainerProfile } from "@/lib/auth";
import { missionRepository, applicationRepository } from "@/data/repositories/mission.repository";
import { documentTypeRepository, trainerDocumentRepository } from "@/data/repositories/document.repository";
import { ApplyToMissionInputSchema } from "@/domain/mission/schema";
import { canApplyToMission, validateApplication } from "@/domain/mission/use-cases";
import { isTrainerCompliant } from "@/domain/documents/use-cases";
import { DomainError, ErrorCode } from "@/domain/shared/errors";
import { revalidateTag } from "next/cache";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; message?: string };

/**
 * Server Action : Candidater à une mission
 */
export async function applyToMission(
  input: unknown
): Promise<ActionResult<{ applicationId: string }>> {
  try {
    // 1. Auth : récupérer le formateur authentifié
    const { user, trainer } = await requireTrainerProfile();

    // 2. Validation input
    const validated = ApplyToMissionInputSchema.parse(input);
    validateApplication(validated);

    // 3. Récupérer la mission
    const mission = await missionRepository.findById(validated.missionId);
    if (!mission) {
      throw new DomainError(ErrorCode.MISSION_NOT_FOUND);
    }

    // 4. Vérifier si candidature existante
    const existingApplication = await applicationRepository.findByMissionAndTrainer(
      validated.missionId,
      trainer.id
    );

    // 5. Vérifier la conformité documentaire
    const requiredDocTypes = await documentTypeRepository.listRequired();
    const trainerDocs = await trainerDocumentRepository.listByTrainer(trainer.id);

    const compliance = isTrainerCompliant({
      requiredDocTypes,
      trainerDocuments: trainerDocs,
    });

    // 6. Use-case : peut candidater ?
    const { canApply, reason } = canApplyToMission({
      mission,
      existingApplication,
      trainerIsCompliant: compliance.isCompliant,
    });

    if (!canApply) {
      throw new DomainError(reason as ErrorCode);
    }

    // 7. Créer la candidature
    const application = await applicationRepository.create({
      missionId: validated.missionId,
      trainerId: trainer.id,
      coverNote: validated.coverNote,
      expectedRate: validated.expectedRate,
    });

    // 8. Revalidate cache
    revalidateTag("applications");

    return {
      success: true,
      data: { applicationId: application.id },
    };
  } catch (error) {
    if (error instanceof DomainError) {
      return { success: false, error: error.code, message: error.message };
    }

    if ((error as Error).message === ErrorCode.UNAUTHORIZED) {
      return { success: false, error: ErrorCode.UNAUTHORIZED };
    }

    console.error("applyToMission error:", error);
    return { success: false, error: "INTERNAL_ERROR" };
  }
}

/**
 * Server Action : Retirer une candidature
 */
export async function withdrawApplication(
  applicationId: string
): Promise<ActionResult<{ withdrawn: boolean }>> {
  try {
    const { trainer } = await requireTrainerProfile();

    // Vérifier que la candidature appartient au formateur
    const application = await applicationRepository.findByMissionAndTrainer(
      applicationId,
      trainer.id
    );

    if (!application) {
      throw new DomainError(ErrorCode.APPLICATION_NOT_FOUND);
    }

    // Changer le statut
    await applicationRepository.updateStatus(application.id, "WITHDRAWN");

    // Revalidate
    revalidateTag("applications");

    return { success: true, data: { withdrawn: true } };
  } catch (error) {
    if (error instanceof DomainError) {
      return { success: false, error: error.code };
    }

    console.error("withdrawApplication error:", error);
    return { success: false, error: "INTERNAL_ERROR" };
  }
}
