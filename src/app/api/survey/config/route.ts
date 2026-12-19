import { NextResponse } from "next/server";
import { getSurveySiteConfig } from "@/lib/repository";

export const dynamic = "force-dynamic";

// Public read-only endpoint returning only survey copy and question definitions
export async function GET() {
  const config = await getSurveySiteConfig();
  return NextResponse.json(
    {
      landing: config.landing,
      aiContext: config.aiContext,
      questions: config.questions,
      updatedAt: config.updatedAt,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
