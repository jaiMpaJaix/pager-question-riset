import { NextResponse } from "next/server";
import { getSurveySiteConfig, insertSurveyResponse } from "@/lib/repository";
import { buildSurveySubmitSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const config = await getSurveySiteConfig();
    const q8 = config.questions.find((q) => q.id === "q8_pain_points");
    const q11 = config.questions.find((q) => q.id === "q11_ai_tasks");
    const schema = buildSurveySubmitSchema({
      q8MaxSelect: q8?.maxSelect ?? 10,
      q11MaxSelect: q11?.maxSelect ?? 10,
    });
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message || "Data survei belum lengkap atau tidak valid.",
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const saved = await insertSurveyResponse(parsed.data);
    return NextResponse.json(
      {
        id: saved.id,
        created_at: saved.created_at,
        message: "Jawaban survei berhasil disimpan.",
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Terjadi kesalahan saat menyimpan jawaban survei.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
