import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth-server";
import {
  getStorageBackend,
  getSurveySiteConfig,
  listSurveyResponses,
  updateSurveySiteConfig,
} from "@/lib/repository";
import { surveySettingsUpdateSchema } from "@/lib/survey-config";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  try {
    const [config, responses] = await Promise.all([
      getSurveySiteConfig(),
      listSurveyResponses(),
    ]);
    return NextResponse.json(
      {
        storageBackend: getStorageBackend(),
        totalRespondents: responses.length,
        config,
      },
      { headers: { "Cache-Control": "no-store, private" } }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memuat pengaturan survei.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: { "Cache-Control": "no-store, private" } }
    );
  }
}

export async function PUT(request: Request) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  try {
    const body = await request.json();
    const parsed = surveySettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        {
          error:
            first?.message ||
            "Pengaturan tidak valid. Periksa kembali kolom yang diisi.",
          issues: parsed.error.issues,
        },
        { status: 400, headers: { "Cache-Control": "no-store, private" } }
      );
    }

    const updated = await updateSurveySiteConfig({
      targetRespondents: parsed.data.targetRespondents,
      landing: parsed.data.landing,
      aiContext: parsed.data.aiContext,
      questions: parsed.data.questions?.map((q) => ({
        ...q,
        maxSelect: q.maxSelect ?? undefined,
      })),
    });

    return NextResponse.json(
      { ok: true, config: updated },
      { headers: { "Cache-Control": "no-store, private" } }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menyimpan pengaturan survei.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: { "Cache-Control": "no-store, private" } }
    );
  }
}
