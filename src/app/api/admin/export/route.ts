import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { requireAdminApiSession } from "@/lib/auth-server";
import { listSurveyResponses } from "@/lib/repository";
import type { SurveyResponseRecord } from "@/lib/validation";

export const dynamic = "force-dynamic";

function toExportRow(r: SurveyResponseRecord) {
  return {
    ID: r.id,
    Waktu_Masuk: r.created_at,
    Durasi_Detik: r.duration_seconds,
    Q1_Persetujuan_Anonim: r.consent_agreed ? "Ya" : "Tidak",
    Q2_Inisial: r.q2_initial,
    Q3_Rentang_Usia: r.q3_age_range,
    Q4_Status_Aktivitas: r.q4_status,
    Q5_Frekuensi_Belanja: r.q5_shopping_freq,
    Q6_Skala_Banding_Harga: r.q6_compare_freq,
    Q7_Waktu_Banding_Harga: r.q7_compare_time,
    Q8_Kendala_Terbesar: r.q8_pain_points.join(" | "),
    Q9_Alat_Banding_Harga: r.q9_current_tools.join(" | "),
    Q10_Skala_Penyesalan_Harga: r.q10_regret_freq,
    Q11_Tugas_Agen_AI: r.q11_ai_tasks.join(" | "),
    Q12_Kendali_HITL: r.q12_hitl_level,
    Q13_Kekhawatiran_Privasi: r.q13_privacy_concerns.join(" | "),
    Q14_Jaminan_Kepercayaan: r.q14_trust_guarantee,
    Q15_Model_Layanan: r.q15_business_model,
    Q16_Harga_Langganan_WTP: r.q16_wtp_price,
    Q17_Belanja_Bulanan: r.q17_monthly_spend,
    Q18_Skor_Minat_Adopsi: r.q18_adoption_score,
    Q19_Masukan_Terbuka: r.q19_open_feedback || "",
  };
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  // Prevent CSV formula injection in spreadsheet tools
  const safeStr = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safeStr)) {
    return `"${safeStr.replace(/"/g, '""')}"`;
  }
  return safeStr;
}

export async function GET(request: NextRequest) {
  const denied = await requireAdminApiSession();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const format = (searchParams.get("format") || "csv").toLowerCase();
    const rows = await listSurveyResponses();
    const exportRows = rows.map(toExportRow);
    const stamp = new Date().toISOString().slice(0, 10);

    if (format === "xlsx" || format === "excel") {
      const headers = Object.keys(
        exportRows[0] || toExportRow({
          id: "",
          created_at: "",
          duration_seconds: 0,
          consent_agreed: true,
          q2_initial: "",
          q3_age_range: "",
          q4_status: "",
          q5_shopping_freq: "",
          q6_compare_freq: 1,
          q7_compare_time: "",
          q8_pain_points: [],
          q9_current_tools: [],
          q10_regret_freq: 1,
          q11_ai_tasks: [],
          q12_hitl_level: "",
          q13_privacy_concerns: [],
          q14_trust_guarantee: "",
          q15_business_model: "",
          q16_wtp_price: "",
          q17_monthly_spend: "",
          q18_adoption_score: 1,
          q19_open_feedback: null,
        })
      );

      const worksheet =
        exportRows.length > 0
          ? XLSX.utils.json_to_sheet(exportRows, { header: headers })
          : XLSX.utils.aoa_to_sheet([headers]);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Responden PAGER");
      const buffer = XLSX.write(workbook, {
        type: "buffer",
        bookType: "xlsx",
      }) as Buffer;

      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="pager-survey-${stamp}.xlsx"`,
          "Cache-Control": "no-store, private",
        },
      });
    }

    const headers = [
      "ID",
      "Waktu_Masuk",
      "Durasi_Detik",
      "Q1_Persetujuan_Anonim",
      "Q2_Inisial",
      "Q3_Rentang_Usia",
      "Q4_Status_Aktivitas",
      "Q5_Frekuensi_Belanja",
      "Q6_Skala_Banding_Harga",
      "Q7_Waktu_Banding_Harga",
      "Q8_Kendala_Terbesar",
      "Q9_Alat_Banding_Harga",
      "Q10_Skala_Penyesalan_Harga",
      "Q11_Tugas_Agen_AI",
      "Q12_Kendali_HITL",
      "Q13_Kekhawatiran_Privasi",
      "Q14_Jaminan_Kepercayaan",
      "Q15_Model_Layanan",
      "Q16_Harga_Langganan_WTP",
      "Q17_Belanja_Bulanan",
      "Q18_Skor_Minat_Adopsi",
      "Q19_Masukan_Terbuka",
    ] as const;

    const lines = [
      headers.join(","),
      ...exportRows.map((row) =>
        headers.map((key) => escapeCsvCell(row[key])).join(",")
      ),
    ];

    // UTF-8 BOM ensures Excel opens Indonesian characters cleanly
    const csvContent = "\uFEFF" + lines.join("\r\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="pager-survey-${stamp}.csv"`,
        "Cache-Control": "no-store, private",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal mengekspor data survei.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: { "Cache-Control": "no-store, private" } }
    );
  }
}
