"use server";

import { requireTrainerProfile } from "@/lib/auth";
import { missionRepository, applicationRepository } from "@/data/repositories/mission.repository";
import { documentTypeRepository, trainerDocumentRepository } from "@/data/repositories/document.repository";
import { planningNotionRepository } from "@/data/repositories/planning.notion.repository";
import { ApplyToMissionInputSchema } from "@/domain/mission/schema";
import { canApplyToMission, validateApplication } from "@/domain/mission/use-cases";
import { isTrainerCompliant } from "@/domain/documents/use-cases";
import { DomainError, ErrorCode } from "@/domain/shared/errors";
import { revalidateTag } from "next/cache";
import { sendEmail, buildApplicationNotificationEmail } from "@/adapters/email.resend";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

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

    // 3. Récupérer la mission depuis Notion
    const missionNotion = await planningNotionRepository.findById(validated.missionId);
    if (!missionNotion) {
      throw new DomainError(ErrorCode.MISSION_NOT_FOUND);
    }

    // 4. Vérifier si candidature existante
    const existingApplication = await applicationRepository.findByMissionAndTrainer(
      validated.missionId,
      trainer.id
    );

    if (existingApplication) {
      throw new DomainError(ErrorCode.ALREADY_APPLIED);
    }

    // 5. Pour l'instant, on skip la vérification de conformité documentaire (optionnel)
    // const requiredDocTypes = await documentTypeRepository.listRequired();
    // const trainerDocs = await trainerDocumentRepository.listByTrainer(trainer.id);
    // const compliance = isTrainerCompliant({
    //   requiredDocTypes,
    //   trainerDocuments: trainerDocs,
    // });

    // 6. Pour l'instant, on autorise toujours la candidature
    // const { canApply, reason } = canApplyToMission({
    //   mission: missionNotion,
    //   existingApplication,
    //   trainerIsCompliant: compliance.isCompliant,
    // });

    // 7. Créer la candidature dans Supabase
    // Note: missionId ici est l'ID Notion de la mission (pas l'ID Prisma Mission)
    const application = await applicationRepository.create({
      missionId: validated.missionId,
      trainerId: trainer.id,
      coverNote: validated.coverNote,
      expectedRate: validated.expectedRate,
    });

    // 8. Envoyer email à l'admin
    const adminEmail = process.env.ADMIN_EMAIL || "admin@skool.com";
    const applicationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/admin/candidatures/${application.id}`;

    await sendEmail({
      to: adminEmail,
      subject: `Nouvelle candidature : ${missionNotion.nom}`,
      html: buildApplicationNotificationEmail({
        trainerName: `${trainer.firstName} ${trainer.lastName}`,
        trainerEmail: user.email,
        missionTitle: missionNotion.nom,
        missionDate: missionNotion.date ? format(missionNotion.date, "d MMMM yyyy", { locale: fr }) : "Date non définie",
        coverNote: validated.coverNote,
        applicationUrl,
      }),
    });

    // 9. TODO: Créer une notification dans la DB pour l'admin
    // await notificationRepository.create({
    //   userId: ADMIN_USER_ID,
    //   type: "NEW_APPLICATION",
    //   payload: JSON.stringify({ applicationId: application.id }),
    // });

    // 10. Revalidate cache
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
