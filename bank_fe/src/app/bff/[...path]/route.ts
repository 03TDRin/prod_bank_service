import { NextResponse, type NextRequest } from "next/server";
import { API_URL, ROLE_COOKIE, TOKEN_COOKIE, cookieOptions } from "@/lib/server";

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, { params }: Context) {
  const { path } = await params;
  const target = `${API_URL}/api/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const hasBody = !["GET", "HEAD"].includes(request.method);
  if (hasBody) headers["Content-Type"] = request.headers.get("content-type") ?? "application/json";

  let res: Response;
  try {
    res = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.text() : undefined,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { data: null, resultCode: "503", resultDesc: "Không kết nối được máy chủ ngân hàng" },
      { status: 503 },
    );
  }

  const text = await res.text();
  const response = new NextResponse(text || null, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
  });
  if (res.status === 401) {
    response.cookies.set(TOKEN_COOKIE, "", cookieOptions(0));
    response.cookies.set(ROLE_COOKIE, "", cookieOptions(0, false));
  }
  return response;
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
