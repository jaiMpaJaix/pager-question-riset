import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth-server";
import {
  getStorageBackend,
  getSurveySiteConfig,
  listSurveyResponses,
} from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const segment = searchParams.get("segment") || undefined;
    const search = searchParams.get("search") || undefined;

    const [rows, siteConfig] = await Promise.all([
      listSurveyResponses({ segment, search }),
      getSurveySiteConfig(),
    ]);
    const allRows =
      segment || search ? await listSurveyResponses() : rows;

    const segments = Array.from(
      new Set(allRows.map((r) => r.q4_status).filter(Boolean))
    ).sort();

    return NextResponse.json(
      {
        storageBackend: getStorageBackend(),
        targetRespondents: siteConfig.targetRespondents,
        total: allRows.length,
        filteredTotal: rows.length,
        segments,
        responses: rows,
      },
      { headers: { "Cache-Control": "no-store, private" } }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memuat data responden.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: { "Cache-Control": "no-store, private" } }
    );
  }
}
