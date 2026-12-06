import { NextResponse, type NextRequest } from "next/server";
import { API_URL, ROLE_COOKIE, TOKEN_COOKIE, cookieOptions } from "@/lib/server";

export async function POST(request: NextRequest) {
  const body = await request.text();
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { data: null, resultCode: "503", resultDesc: "Không kết nối được máy chủ ngân hàng" },
      { status: 503 },
    );
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) return NextResponse.json(payload, { status: res.status });

  const { token, expiresInMs, role, username, fullName } = payload.data;
  const maxAge = Math.floor(Number(expiresInMs ?? 86_400_000) / 1000);
  const response = NextResponse.json({
    data: { username, role, fullName },
    resultCode: "200",
    resultDesc: payload.resultDesc,
  });
  response.cookies.set(TOKEN_COOKIE, token, cookieOptions(maxAge));
  response.cookies.set(ROLE_COOKIE, role, cookieOptions(maxAge, false));
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ data: null, resultCode: "200", resultDesc: "Đã đăng xuất" });
  response.cookies.set(TOKEN_COOKIE, "", cookieOptions(0));
  response.cookies.set(ROLE_COOKIE, "", cookieOptions(0, false));
  return response;
}
