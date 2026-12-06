"use client";

import Link from "next/link";
import { useState } from "react";
import { ErrorBox, Field } from "@/components/ui";
import { api, useSubmit } from "@/lib/api";
import { accountNo } from "@/lib/format";

const empty = { lastName: "", firstName: "", email: "", phoneNumber: "", username: "", password: "" };

export default function RegisterPage() {
  const [form, setForm] = useState(empty);
  const [confirm, setConfirm] = useState("");
  const [created, setCreated] = useState<string | null>(null);
  const { busy, error, fields, run, setError } = useSubmit();

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== confirm) {
      setError("Mật khẩu nhập lại không khớp.");
      return;
    }
    const result = await run(() => api<{ accountNumber: string }>("/auth/register", { method: "POST", body: form }));
    if (result) setCreated(result.accountNumber);
  }

  async function continueToApp() {
    const res = await fetch("/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: form.username, password: form.password }),
    });
    location.href = res.ok ? "/" : "/login";
  }

  if (created) {
    return (
      <>
        <h1 className="text-2xl font-bold">Mở tài khoản thành công</h1>
        <p className="mt-1 text-sm text-muted">Số tài khoản thanh toán của bạn:</p>
        <p className="num mt-4 rounded-xl bg-jade-soft px-5 py-4 text-2xl font-bold tracking-wide text-jade-strong">
          {accountNo(created)}
        </p>
        <button className="btn-primary mt-6 w-full" onClick={continueToApp}>
          Vào trang tài khoản
        </button>
      </>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Đăng ký</h1>
      <p className="mt-1 mb-6 text-sm text-muted">Mở tài khoản thanh toán miễn phí trong một bước.</p>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Họ và tên đệm" error={fields.lastName}>
            <input className="input" autoComplete="family-name" value={form.lastName} onChange={set("lastName")} aria-invalid={!!fields.lastName} />
          </Field>
          <Field label="Tên" error={fields.firstName}>
            <input className="input" autoComplete="given-name" value={form.firstName} onChange={set("firstName")} aria-invalid={!!fields.firstName} />
          </Field>
        </div>
        <Field label="Email" error={fields.email}>
          <input className="input" type="email" autoComplete="email" value={form.email} onChange={set("email")} aria-invalid={!!fields.email} />
        </Field>
        <Field label="Số điện thoại" error={fields.phoneNumber}>
          <input className="input" type="tel" inputMode="tel" autoComplete="tel" value={form.phoneNumber} onChange={set("phoneNumber")} aria-invalid={!!fields.phoneNumber} />
        </Field>
        <Field label="Tên đăng nhập" error={fields.username}>
          <input className="input" autoComplete="username" value={form.username} onChange={set("username")} aria-invalid={!!fields.username} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Mật khẩu" error={fields.password}>
            <input className="input" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} aria-invalid={!!fields.password} />
          </Field>
          <Field label="Nhập lại mật khẩu">
            <input className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
        </div>
        <ErrorBox message={error} />
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Đang tạo tài khoản…" : "Đăng ký"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Đã có tài khoản?{" "}
        <Link href="/login" className="btn-link">
          Đăng nhập
        </Link>
      </p>
    </>
  );
}

