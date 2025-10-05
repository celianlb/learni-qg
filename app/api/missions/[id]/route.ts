import { NextRequest, NextResponse } from "next/server";
import { missionRepository } from "@/data/repositories/mission.repository";
import { ErrorCode } from "@/domain/shared/errors";

type Params = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/missions/[id] - Récupère une mission par ID
 */
export async function GET(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const mission = await missionRepository.findById(id);

    if (!mission) {
      return NextResponse.json({ error: ErrorCode.MISSION_NOT_FOUND }, { status: 404 });
    }

    return NextResponse.json(mission, { status: 200 });
  } catch (error) {
    console.error("GET /api/missions/[id] error:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
