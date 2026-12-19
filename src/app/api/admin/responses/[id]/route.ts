import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth-server";
import { deleteSurveyResponseById } from "@/lib/repository";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    if (!id || id.trim().length < 4) {
      return NextResponse.json(
        { error: "ID responden tidak valid." },
        { status: 400, headers: { "Cache-Control": "no-store, private" } }
      );
    }

    const deleted = await deleteSurveyResponseById(id.trim());
    if (!deleted) {
      return NextResponse.json(
        { error: "Data responden tidak ditemukan." },
        { status: 404, headers: { "Cache-Control": "no-store, private" } }
      );
    }

    return NextResponse.json(
      { ok: true, id },
      { headers: { "Cache-Control": "no-store, private" } }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menghapus data responden.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: { "Cache-Control": "no-store, private" } }
    );
  }
}
