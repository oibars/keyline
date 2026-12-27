import { NextRequest, NextResponse } from "next/server";
import { getCatalogStats, queryBlueprints } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") ?? "";
    const category = searchParams.get("category") ?? "";
    const state = searchParams.get("state") ?? "";
    const theme = searchParams.get("theme") ?? "";
    const industry = searchParams.get("industry") ?? "";
    const density = searchParams.get("density") ?? "";
    const captureTypeParam = searchParams.get("captureType") ?? "all";
    const captureType =
      captureTypeParam === "live" || captureTypeParam === "blueprint"
        ? captureTypeParam
        : "all";
    const sortParam = searchParams.get("sort") ?? "featured";
    const sort =
      sortParam === "newest" || sortParam === "quality" || sortParam === "alpha"
        ? sortParam
        : "featured";
    const limit = Number(searchParams.get("limit") ?? "24");
    const offset = Number(searchParams.get("offset") ?? "0");
    const includeStats = searchParams.get("stats") === "1";

    const result = await queryBlueprints({
      q,
      category,
      state,
      theme,
      industry,
      density,
      captureType,
      sort,
      limit,
      offset,
    });

    const stats = includeStats ? await getCatalogStats() : undefined;
    return NextResponse.json({ ...result, stats });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load blueprints" },
      { status: 500 }
    );
  }
}
