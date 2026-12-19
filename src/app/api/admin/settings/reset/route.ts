import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth-server";
import { resetSurveySiteConfig } from "@/lib/repository";

export async function POST(request: Request) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      scope?: "all" | "landing" | "questions";
    };
    const scope =
      body.scope === "landing" || body.scope === "questions"
        ? body.scope
        : "all";
    const config = await resetSurveySiteConfig(scope);
    return NextResponse.json(
      { ok: true, config },
      { headers: { "Cache-Control": "no-store, private" } }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal mengembalikan pengaturan.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: { "Cache-Control": "no-store, private" } }
    );
  }
}
