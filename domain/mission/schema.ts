import { z } from "zod";

// ────────────────────────────────────────────────────────────
// Enums
// ────────────────────────────────────────────────────────────

export const MissionStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "DONE",
  "CANCELLED",
  "BILLED",
  "PAID",
]);

export const LocationTypeSchema = z.enum(["REMOTE", "ONSITE", "HYBRID"]);

export const RateTypeSchema = z.enum(["DAILY", "HOURLY"]);

export const ApplicationStatusSchema = z.enum([
  "PENDING",
  "SHORTLISTED",
  "REJECTED",
  "WITHDRAWN",
  "ACCEPTED",
]);

export const SessionStatusSchema = z.enum([
  "SCHEDULED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
]);

// ────────────────────────────────────────────────────────────
// Mission
// ────────────────────────────────────────────────────────────

export const MissionSkillSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
});

export const MissionSessionSchema = z.object({
  id: z.string(),
  missionId: z.string(),
  date: z.coerce.date(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/), // HH:mm
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  room: z.string().nullable(),
  url: z.string().url().nullable(),
  status: SessionStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const MissionSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  description: z.string(),
  client: z.string().min(1),
  locationType: LocationTypeSchema,
  address: z.string().nullable(),
  rate: z.number().positive(),
  rateType: RateTypeSchema,
  currency: z.string().default("EUR"),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  sessionsCount: z.number().int().positive(),
  status: MissionStatusSchema,
  createdBy: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  skills: z.array(MissionSkillSchema).optional(),
  sessions: z.array(MissionSessionSchema).optional(),
});

// ────────────────────────────────────────────────────────────
// Inputs
// ────────────────────────────────────────────────────────────

export const CreateMissionInputSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10),
  client: z.string().min(1),
  locationType: LocationTypeSchema,
  address: z.string().optional(),
  rate: z.number().positive(),
  rateType: RateTypeSchema,
  currency: z.string().default("EUR"),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  sessionsCount: z.number().int().positive().default(1),
  skillIds: z.array(z.string()).min(1),
});

export const ListMissionsInputSchema = z.object({
  status: MissionStatusSchema.optional(),
  skillIds: z.array(z.string()).optional(),
  startDateFrom: z.coerce.date().optional(),
  startDateTo: z.coerce.date().optional(),
  search: z.string().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

export const ApplyToMissionInputSchema = z.object({
  missionId: z.string(),
  coverNote: z.string().optional(),
  expectedRate: z.number().positive().optional(),
});

// ────────────────────────────────────────────────────────────
// Application
// ────────────────────────────────────────────────────────────

export const ApplicationSchema = z.object({
  id: z.string(),
  missionId: z.string(),
  trainerId: z.string(),
  coverNote: z.string().nullable(),
  expectedRate: z.number().nullable(),
  status: ApplicationStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const ApplicationWithDetailsSchema = ApplicationSchema.extend({
  mission: MissionSchema.optional(),
  trainer: z
    .object({
      id: z.string(),
      firstName: z.string(),
      lastName: z.string(),
      email: z.string(),
      headline: z.string().nullable(),
    })
    .optional(),
});

// ────────────────────────────────────────────────────────────
// Types inférés
// ────────────────────────────────────────────────────────────

export type Mission = z.infer<typeof MissionSchema>;
export type MissionSession = z.infer<typeof MissionSessionSchema>;
export type MissionSkill = z.infer<typeof MissionSkillSchema>;
export type CreateMissionInput = z.infer<typeof CreateMissionInputSchema>;
export type ListMissionsInput = z.infer<typeof ListMissionsInputSchema>;
export type ApplyToMissionInput = z.infer<typeof ApplyToMissionInputSchema>;
export type Application = z.infer<typeof ApplicationSchema>;
export type ApplicationWithDetails = z.infer<typeof ApplicationWithDetailsSchema>;
