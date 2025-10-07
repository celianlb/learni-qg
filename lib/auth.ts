import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "./prisma";
import { UserRole } from "@prisma/client";

export type AuthUser = {
  id: string;
  email: string;
  role: UserRole;
};

/**
 * Synchronise l'utilisateur Clerk avec la DB Prisma
 * Crée l'utilisateur s'il n'existe pas
 */
async function syncUserFromClerk(userId: string): Promise<AuthUser> {
  const clerkUser = await currentUser();

  if (!clerkUser) {
    throw new Error("UNAUTHORIZED");
  }

  const email = clerkUser.emailAddresses[0]?.emailAddress;
  if (!email) {
    throw new Error("NO_EMAIL_FOUND");
  }

  // Vérifier si l'utilisateur existe déjà
  let user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });

  // Si l'utilisateur n'existe pas, le créer avec le rôle TRAINER par défaut
  if (!user) {
    user = await prisma.user.create({
      data: {
        id: userId,
        email,
        role: "TRAINER", // Rôle par défaut
      },
      select: { id: true, email: true, role: true },
    });
  }

  return user;
}

/**
 * Récupère l'utilisateur authentifié depuis Clerk + DB
 * @throws Error si non authentifié
 */
export async function requireAuth(): Promise<AuthUser> {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("UNAUTHORIZED");
  }

  // Synchroniser l'utilisateur depuis Clerk si nécessaire
  const user = await syncUserFromClerk(userId);

  return user;
}

/**
 * Récupère l'utilisateur authentifié ou null
 */
export async function getAuthUser(): Promise<AuthUser | null> {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });

  return user;
}

/**
 * Vérifie si l'utilisateur a le rôle requis
 * @throws Error si le rôle ne correspond pas
 */
export async function requireRole(roles: UserRole | UserRole[]): Promise<AuthUser> {
  const user = await requireAuth();
  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  if (!allowedRoles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }

  return user;
}

/**
 * Vérifie si l'utilisateur est Admin
 */
export async function requireAdmin(): Promise<AuthUser> {
  return requireRole("ADMIN");
}

/**
 * Vérifie si l'utilisateur est Trainer
 */
export async function requireTrainer(): Promise<AuthUser> {
  return requireRole("TRAINER");
}

/**
 * Vérifie si l'utilisateur est Admin ou Staff
 */
export async function requireStaff(): Promise<AuthUser> {
  return requireRole(["ADMIN", "STAFF"]);
}

type TrainerWithSkills = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  address: string | null;
  biography: string | null;
  headline: string | null;
  availability: string | null;
  languages: string | null;
  rating: number;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  trainerSkills: Array<{
    trainerId: string;
    skillId: string;
    level: string;
    createdAt: Date;
    skill: {
      id: string;
      name: string;
      slug: string;
      createdAt: Date;
      updatedAt: Date;
    };
  }>;
};

/**
 * Récupère le profil trainer de l'utilisateur authentifié
 * Crée le profil si nécessaire (première connexion)
 * Les admins peuvent aussi accéder au dashboard formateur
 */
export async function requireTrainerProfile(): Promise<{
  user: AuthUser;
  trainer: TrainerWithSkills;
}> {
  // Permettre aux admins et trainers d'accéder
  const user = await requireRole(["TRAINER", "ADMIN", "STAFF"]);
  const clerkUser = await currentUser();

  if (!clerkUser) {
    throw new Error("UNAUTHORIZED");
  }

  let trainer = await prisma.trainer.findUnique({
    where: { userId: user.id },
    include: {
      trainerSkills: {
        include: { skill: true },
      },
    },
  });

  // Si le profil n'existe pas, le créer avec les données Clerk
  if (!trainer) {
    const firstName = clerkUser.firstName || "Formateur";
    const lastName = clerkUser.lastName || "";

    trainer = await prisma.trainer.create({
      data: {
        userId: user.id,
        firstName,
        lastName,
        phone: clerkUser.phoneNumbers[0]?.phoneNumber || null,
        biography: null,
        headline: null,
        availability: null,
        languages: null,
      },
      include: {
        trainerSkills: {
          include: { skill: true },
        },
      },
    });
  }

  return { user, trainer };
}
