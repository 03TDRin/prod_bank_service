import "server-only";

export const API_URL = (process.env.API_URL ?? "http://localhost:8090").replace(/\/$/, "");

export const TOKEN_COOKIE = "vnb_token";
export const ROLE_COOKIE = "vnb_role";

export function cookieOptions(maxAgeSeconds: number, httpOnly = true) {
  return {
    httpOnly,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
