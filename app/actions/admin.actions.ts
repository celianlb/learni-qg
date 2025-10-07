"use server";

import { auth } from "@clerk/nextjs/server";
import { applicationRepository } from "@/data/repositories/mission.repository";
import { sendEmail, buildApplicationAcceptedEmail, buildApplicationRejectedEmail } from "@/adapters/email.resend";
import { revalidateTag } from "next/cache";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Server Action : Accepter une candidature
 */
export async function acceptApplication(
  applicationId: string
): Promise<ActionResult<{ accepted: boolean }>> {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { success: false, error: "Non authentifié" };
    }

    // TODO: Vérifier que l'utilisateur est admin
    // const user = await userRepository.findById(userId);
    // if (user?.role !== "ADMIN") {
    //   return { success: false, error: "Non autorisé" };
    // }

    // TODO: Récupérer la candidature avec détails
    // Pour l'instant, on simule
    const application = {
      id: applicationId,
      trainerId: "trainer-1",
      missionId: "mission-1",
      trainer: {
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean.dupont@example.com",
      },
      mission: {
        title: "Formation React Avancé",
        startDate: new Date("2025-11-15"),
      },
    };

    // Mettre à jour le statut
    // await applicationRepository.accept(applicationId, userId);

    // Envoyer email au formateur
    await sendEmail({
      to: application.trainer.email,
      subject: `Candidature acceptée : ${application.mission.title}`,
      html: buildApplicationAcceptedEmail({
        trainerName: `${application.trainer.firstName} ${application.trainer.lastName}`,
        missionTitle: application.mission.title,
        missionDate: format(application.mission.startDate, "d MMMM yyyy", {
          locale: fr,
        }),
        missionUrl: `${process.env.NEXT_PUBLIC_APP_URL}/missions/${application.missionId}`,
      }),
    });

    // TODO: Créer une notification pour le formateur
    // await notificationRepository.create({
    //   userId: application.trainerId,
    //   type: "APPLICATION_ACCEPTED",
    //   payload: { applicationId, missionId: application.missionId },
    // });

    // Revalidate
    revalidateTag("applications");

    return {
      success: true,
      data: { accepted: true },
    };
  } catch (error) {
    console.error("acceptApplication error:", error);
    return {
      success: false,
      error: "Une erreur est survenue lors de l'acceptation",
    };
  }
}

/**
 * Server Action : Rejeter une candidature avec motif
 */
export async function rejectApplication(input: {
  applicationId: string;
  rejectionNote: string;
}): Promise<ActionResult<{ rejected: boolean }>> {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { success: false, error: "Non authentifié" };
    }

    // TODO: Vérifier que l'utilisateur est admin

    if (!input.rejectionNote.trim()) {
      return { success: false, error: "Le motif du rejet est requis" };
    }

    // TODO: Récupérer la candidature avec détails
    const application = {
      id: input.applicationId,
      trainerId: "trainer-1",
      missionId: "mission-1",
      trainer: {
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean.dupont@example.com",
      },
      mission: {
        title: "Formation React Avancé",
      },
    };

    // Mettre à jour le statut avec motif
    // await applicationRepository.reject(
    //   input.applicationId,
    //   userId,
    //   input.rejectionNote
    // );

    // Envoyer email au formateur
    await sendEmail({
      to: application.trainer.email,
      subject: `Candidature non retenue : ${application.mission.title}`,
      html: buildApplicationRejectedEmail({
        trainerName: `${application.trainer.firstName} ${application.trainer.lastName}`,
        missionTitle: application.mission.title,
        rejectionNote: input.rejectionNote,
      }),
    });

    // TODO: Créer une notification pour le formateur
    // await notificationRepository.create({
    //   userId: application.trainerId,
    //   type: "APPLICATION_REJECTED",
    //   payload: {
    //     applicationId: input.applicationId,
    //     rejectionNote: input.rejectionNote,
    //   },
    // });

    // Revalidate
    revalidateTag("applications");

    return {
      success: true,
      data: { rejected: true },
    };
  } catch (error) {
    console.error("rejectApplication error:", error);
    return {
      success: false,
      error: "Une erreur est survenue lors du rejet",
    };
  }
}
