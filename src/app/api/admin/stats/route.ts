import { NextResponse } from "next/server";
import { computeAdminStats } from "@/lib/analytics";
import { requireAdminApiSession } from "@/lib/auth-server";
import {
  getStorageBackend,
  getSurveySiteConfig,
  listSurveyResponses,
} from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  try {
    const backend = getStorageBackend();
    const [rows, siteConfig] = await Promise.all([
      listSurveyResponses(),
      getSurveySiteConfig(),
    ]);
    const stats = computeAdminStats(rows, backend, siteConfig.targetRespondents);
    return NextResponse.json(stats, {
      headers: { "Cache-Control": "no-store, private" },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memuat statistik survei.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: { "Cache-Control": "no-store, private" } }
    );
  }
}
