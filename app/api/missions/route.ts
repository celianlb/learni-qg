import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { missionRepository } from "@/data/repositories/mission.repository";
import {
  CreateMissionInputSchema,
  ListMissionsInputSchema,
} from "@/domain/mission/schema";
import { DomainError, ErrorCode } from "@/domain/shared/errors";

/**
 * GET /api/missions - Liste les missions
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const input = ListMissionsInputSchema.parse({
      status: searchParams.get("status") || undefined,
      skillIds: searchParams.get("skillIds")?.split(",") || undefined,
      startDateFrom: searchParams.get("startDateFrom") || undefined,
      startDateTo: searchParams.get("startDateTo") || undefined,
      search: searchParams.get("search") || undefined,
      page: parseInt(searchParams.get("page") || "1"),
      limit: parseInt(searchParams.get("limit") || "20"),
    });

    const result = await missionRepository.list(input);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof DomainError) {
      return NextResponse.json({ error: error.code, message: error.message }, { status: 400 });
    }

    console.error("GET /api/missions error:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}

/**
 * POST /api/missions - Crée une mission (Admin uniquement)
 */
export async function POST(req: NextRequest) {
  try {
    const user = await requireAdmin();
    const body = await req.json();

    const input = CreateMissionInputSchema.parse(body);

    const mission = await missionRepository.create(input, user.id);

    return NextResponse.json(mission, { status: 201 });
  } catch (error) {
    if (error instanceof DomainError) {
      return NextResponse.json({ error: error.code, message: error.message }, { status: 400 });
    }

    if ((error as Error).message === ErrorCode.UNAUTHORIZED) {
      return NextResponse.json({ error: ErrorCode.UNAUTHORIZED }, { status: 401 });
    }

    if ((error as Error).message === ErrorCode.FORBIDDEN) {
      return NextResponse.json({ error: ErrorCode.FORBIDDEN }, { status: 403 });
    }

    console.error("POST /api/missions error:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
