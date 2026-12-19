import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  constantTimeEqual,
  createAdminSessionToken,
  getAdminCredentials,
  SESSION_COOKIE_OPTIONS,
} from "@/lib/auth";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "local";
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = failedAttempts.get(key);
  if (!entry) return true;
  if (now > entry.resetAt) {
    failedAttempts.delete(key);
    return true;
  }
  return entry.count < MAX_ATTEMPTS;
}

function recordFailure(key: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    failedAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export async function POST(request: Request) {
  const clientKey = getClientKey(request);

  if (!checkRateLimit(clientKey)) {
    return NextResponse.json(
      {
        error:
          "Terlalu banyak percobaan login gagal. Coba kembali dalam 10 menit.",
      },
      { status: 429, headers: { "Cache-Control": "no-store, private" } }
    );
  }

  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    const creds = getAdminCredentials();
    if (!creds) {
      return NextResponse.json(
        {
          error:
            "Kredensial admin belum dikonfigurasi pada environment variables server.",
        },
        { status: 503, headers: { "Cache-Control": "no-store, private" } }
      );
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi admin wajib diisi." },
        { status: 400, headers: { "Cache-Control": "no-store, private" } }
      );
    }

    const emailMatch = constantTimeEqual(email, creds.email);
    const passwordMatch = constantTimeEqual(password, creds.password);

    if (!emailMatch || !passwordMatch) {
      recordFailure(clientKey);
      return NextResponse.json(
        { error: "Email atau kata sandi admin tidak sesuai." },
        { status: 401, headers: { "Cache-Control": "no-store, private" } }
      );
    }

    failedAttempts.delete(clientKey);
    const token = await createAdminSessionToken(creds.email);
    const response = NextResponse.json(
      { ok: true, email: creds.email },
      { headers: { "Cache-Control": "no-store, private" } }
    );
    response.cookies.set(ADMIN_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
    return response;
  } catch {
    return NextResponse.json(
      { error: "Permintaan login tidak dapat diproses." },
      { status: 400, headers: { "Cache-Control": "no-store, private" } }
    );
  }
}
