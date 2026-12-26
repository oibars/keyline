import { NextRequest, NextResponse } from "next/server";
import { getCatalogStats, listBlueprints } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") ?? "";
    const category = searchParams.get("category") ?? "";
    const state = searchParams.get("state") ?? "";
    const limit = Number(searchParams.get("limit") ?? "40");

    const [blueprints, stats] = await Promise.all([
      listBlueprints({ q, category, state, limit }),
      getCatalogStats(),
    ]);

    return NextResponse.json({ blueprints, stats });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load blueprints" },
      { status: 500 }
    );
  }
}
