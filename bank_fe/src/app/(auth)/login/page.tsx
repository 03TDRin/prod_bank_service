"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ErrorBox, Field, Notice } from "@/components/ui";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setExpired(new URLSearchParams(location.search).has("expired"));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.resultDesc ?? "Đăng nhập không thành công");
        return;
      }
      const next = new URLSearchParams(location.search).get("next");
      const home = payload.data.role === "ADMIN" ? "/admin" : "/";
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
      location.href = safeNext && safeNext.startsWith("/admin") === (home === "/admin") ? safeNext : home;
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Đăng nhập</h1>
      <p className="mt-1 mb-6 text-sm text-muted">Dùng tên đăng nhập và mật khẩu bạn đã đăng ký.</p>
      {expired && (
        <div className="mb-4">
          <Notice>Phiên đăng nhập đã hết hạn. Đăng nhập lại để tiếp tục.</Notice>
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <Field label="Tên đăng nhập">
          <input className="input" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
        </Field>
        <Field label="Mật khẩu">
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <ErrorBox message={error} />
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Đang đăng nhập…" : "Đăng nhập"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Chưa có tài khoản?{" "}
        <Link href="/register" className="btn-link">
          Đăng ký
        </Link>
      </p>
      <details className="mt-8 rounded-lg border border-line bg-surface p-4 text-sm">
        <summary className="cursor-pointer font-semibold">Tài khoản dùng thử</summary>
        <ul className="mt-3 space-y-1 text-muted">
          <li>
            Khách hàng: <b className="text-ink">demo1</b> hoặc <b className="text-ink">demo2</b>, mật khẩu <b className="text-ink">Demo@123</b>
          </li>
          <li>
            Quản trị: <b className="text-ink">admin</b>, mật khẩu <b className="text-ink">Admin@123</b>
          </li>
        </ul>
      </details>
    </>
  );
}
