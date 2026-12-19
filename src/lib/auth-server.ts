import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "./auth";

export async function requireAdminApiSession(): Promise<NextResponse | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const session = await verifyAdminSessionToken(token);
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Hanya admin terautentikasi yang diizinkan." },
      {
        status: 401,
        headers: { "Cache-Control": "no-store, private" },
      }
    );
  }
  return null;
}
