import {
  Application,
  ApplicationSchema,
  ApplicationWithDetails,
  ApplicationWithDetailsSchema,
  CreateMissionInput,
  ListMissionsInput,
  Mission,
  MissionSchema,
} from "@/domain/mission/schema";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import "server-only";

/**
 * Repository pour les Missions
 */
export class MissionRepository {
  /**
   * Liste les missions avec filtres et pagination
   */
  async list(
    input: ListMissionsInput
  ): Promise<{ missions: Mission[]; total: number }> {
    const {
      status,
      skillIds,
      startDateFrom,
      startDateTo,
      search,
      page,
      limit,
    } = input;

    const where: Prisma.MissionWhereInput = {
      AND: [
        status ? { status } : {},
        startDateFrom ? { startDate: { gte: startDateFrom } } : {},
        startDateTo ? { startDate: { lte: startDateTo } } : {},
        skillIds && skillIds.length > 0
          ? {
              skills: {
                some: {
                  skillId: { in: skillIds },
                },
              },
            }
          : {},
        search
          ? {
              OR: [
                { title: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
                { client: { contains: search, mode: "insensitive" } },
              ],
            }
          : {},
      ],
    };

    const [missions, total] = await prisma.$transaction([
      prisma.mission.findMany({
        where,
        include: {
          skills: {
            include: { skill: true },
          },
          sessions: true,
        },
        orderBy: { startDate: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.mission.count({ where }),
    ]);

    // Validate avec Zod
    const validated = missions.map((m) =>
      MissionSchema.parse({
        ...m,
        skills: m.skills.map((s) => s.skill),
      })
    );

    return { missions: validated, total };
  }

  /**
   * Récupère une mission par ID
   */
  async findById(id: string): Promise<Mission | null> {
    const mission = await prisma.mission.findUnique({
      where: { id },
      include: {
        skills: {
          include: { skill: true },
        },
        sessions: true,
      },
    });

    if (!mission) return null;

    return MissionSchema.parse({
      ...mission,
      skills: mission.skills.map((s) => s.skill),
    });
  }

  /**
   * Crée une mission
   */
  async create(input: CreateMissionInput, createdBy: string): Promise<Mission> {
    const { skillIds, ...missionData } = input;

    const mission = await prisma.mission.create({
      data: {
        ...missionData,
        createdBy,
        skills: {
          create: skillIds.map((skillId) => ({ skillId })),
        },
      },
      include: {
        skills: {
          include: { skill: true },
        },
        sessions: true,
      },
    });

    return MissionSchema.parse({
      ...mission,
      skills: mission.skills.map((s) => s.skill),
    });
  }

  /**
   * Met à jour le statut d'une mission
   */
  async updateStatus(id: string, status: Mission["status"]): Promise<Mission> {
    const mission = await prisma.mission.update({
      where: { id },
      data: { status },
      include: {
        skills: {
          include: { skill: true },
        },
        sessions: true,
      },
    });

    return MissionSchema.parse({
      ...mission,
      skills: mission.skills.map((s) => s.skill),
    });
  }

  /**
   * Trouve une candidature pour une mission et un formateur
   */
  async findApplicationByMissionAndTrainer(
    missionId: string,
    trainerId: string
  ): Promise<Application | null> {
    const application = await prisma.application.findUnique({
      where: {
        missionId_trainerId: { missionId, trainerId },
      },
    });

    if (!application) return null;

    return ApplicationSchema.parse(application);
  }
}

/**
 * Repository pour les Candidatures (Applications)
 */
export class ApplicationRepository {
  /**
   * Crée une candidature
   */
  async create(data: {
    missionId: string;
    trainerId: string;
    coverNote?: string;
    expectedRate?: number;
  }): Promise<Application> {
    const application = await prisma.application.create({
      data: {
        missionId: data.missionId,
        trainerId: data.trainerId,
        coverNote: data.coverNote,
        expectedRate: data.expectedRate,
        status: "PENDING",
      },
    });

    return ApplicationSchema.parse(application);
  }

  /**
   * Récupère une candidature
   */
  async findByMissionAndTrainer(
    missionId: string,
    trainerId: string
  ): Promise<Application | null> {
    const application = await prisma.application.findUnique({
      where: {
        missionId_trainerId: { missionId, trainerId },
      },
    });

    if (!application) return null;

    return ApplicationSchema.parse(application);
  }

  /**
   * Liste les candidatures d'une mission avec détails
   */
  async listByMission(missionId: string): Promise<ApplicationWithDetails[]> {
    const applications = await prisma.application.findMany({
      where: { missionId },
      include: {
        trainer: {
          include: {
            user: {
              select: { email: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return applications.map((app) =>
      ApplicationWithDetailsSchema.parse({
        ...app,
        trainer: {
          id: app.trainer.id,
          firstName: app.trainer.firstName,
          lastName: app.trainer.lastName,
          email: app.trainer.user.email,
          headline: app.trainer.headline,
        },
      })
    );
  }

  /**
   * Met à jour le statut d'une candidature
   */
  async updateStatus(
    id: string,
    status: Application["status"]
  ): Promise<Application> {
    const application = await prisma.application.update({
      where: { id },
      data: { status },
    });

    return ApplicationSchema.parse(application);
  }

  /**
   * Accepte une candidature
   */
  async accept(id: string, reviewedBy: string): Promise<Application> {
    const application = await prisma.application.update({
      where: { id },
      data: {
        status: "ACCEPTED",
        reviewedBy,
        reviewedAt: new Date(),
      },
    });

    return ApplicationSchema.parse(application);
  }

  /**
   * Rejette une candidature avec motif
   */
  async reject(
    id: string,
    reviewedBy: string,
    rejectionNote: string
  ): Promise<Application> {
    const application = await prisma.application.update({
      where: { id },
      data: {
        status: "REJECTED",
        reviewedBy,
        reviewedAt: new Date(),
        rejectionNote,
      },
    });

    return ApplicationSchema.parse(application);
  }

  /**
   * Liste toutes les candidatures en attente (pour admin)
   */
  async listPending(): Promise<ApplicationWithDetails[]> {
    const applications = await prisma.application.findMany({
      where: { status: "PENDING" },
      include: {
        trainer: {
          include: {
            user: {
              select: { email: true },
            },
          },
        },
        mission: {
          select: {
            id: true,
            title: true,
            startDate: true,
            endDate: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return applications.map((app) =>
      ApplicationWithDetailsSchema.parse({
        ...app,
        trainer: {
          id: app.trainer.id,
          firstName: app.trainer.firstName,
          lastName: app.trainer.lastName,
          email: app.trainer.user.email,
          headline: app.trainer.headline,
        },
      })
    );
  }
}

// Singletons
export const missionRepository = new MissionRepository();
export const applicationRepository = new ApplicationRepository();
