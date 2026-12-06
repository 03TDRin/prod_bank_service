"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/components/shell";
import { StatusHistoryTable } from "@/components/status-history";
import { Empty, ErrorBox, Field, Loading, Notice, PageTitle } from "@/components/ui";
import { api, useApi, useSubmit } from "@/lib/api";
import { accountNo, customerTypeLabel, date } from "@/lib/format";
import type { Customer, StatusHistory } from "@/lib/types";

export default function ProfilePage() {
  const profile = useApi(() => api<Customer>("/customers/me"), []);
  return (
    <>
      <PageTitle title="Hồ sơ" description="Thông tin liên hệ, mật khẩu và lịch sử trạng thái tài khoản." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <h2 className="mb-4 font-bold">Thông tin cá nhân</h2>
          {profile.error ? (
            <ErrorBox message={profile.error} onRetry={profile.reload} />
          ) : !profile.data ? (
            <Loading rows={4} />
          ) : (
            <ProfileForm customer={profile.data} onSaved={(c) => profile.setData(c)} />
          )}
        </section>
        <section className="card p-5 sm:p-6">
          <h2 className="mb-4 font-bold">Đổi mật khẩu</h2>
          <PasswordForm />
        </section>
      </div>
      <StatusHistorySection />
    </>
  );
}

function ProfileForm({ customer, onSaved }: { customer: Customer; onSaved: (c: Customer) => void }) {
  const { refresh, me } = useSession();
  const [form, setForm] = useState({
    lastName: customer.lastName,
    firstName: customer.firstName,
    email: customer.email,
    phoneNumber: customer.phoneNumber,
  });
  const [saved, setSaved] = useState(false);
  const save = useSubmit();
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setSaved(false);
    setForm({ ...form, [k]: e.target.value });
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await save.run(() => api<Customer>(`/customers/update/${customer.publicId}`, { method: "PUT", body: form }));
    if (r) {
      onSaved(r);
      setSaved(true);
      refresh().catch(() => {});
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-muted">
        @{me?.username} · {customerTypeLabel[customer.type]} · khách hàng từ {date(customer.createdDate)}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Họ và tên đệm" error={save.fields.lastName}>
          <input className="input" value={form.lastName} onChange={set("lastName")} aria-invalid={!!save.fields.lastName} />
        </Field>
        <Field label="Tên" error={save.fields.firstName}>
          <input className="input" value={form.firstName} onChange={set("firstName")} aria-invalid={!!save.fields.firstName} />
        </Field>
      </div>
      <Field label="Email" error={save.fields.email}>
        <input className="input" type="email" value={form.email} onChange={set("email")} aria-invalid={!!save.fields.email} />
      </Field>
      <Field label="Số điện thoại" error={save.fields.phoneNumber}>
        <input className="input" type="tel" value={form.phoneNumber} onChange={set("phoneNumber")} aria-invalid={!!save.fields.phoneNumber} />
      </Field>
      {save.error && <ErrorBox message={save.error} />}
      {saved && <Notice>Đã lưu thông tin.</Notice>}
      <button className="btn-primary" disabled={save.busy}>
        {save.busy ? "Đang lưu…" : "Lưu thông tin"}
      </button>
    </form>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const save = useSubmit();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setDone(false);
    if (next !== confirm) {
      save.setError("Mật khẩu mới nhập lại không khớp.");
      return;
    }
    const ok = await save.run(() =>
      api("/auth/change-password", { method: "PUT", body: { currentPassword: current, newPassword: next } }).then(() => true),
    );
    if (ok) {
      setDone(true);
      setCurrent("");
      setNext("");
      setConfirm("");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Mật khẩu hiện tại" error={save.fields.currentPassword}>
        <input className="input" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
      </Field>
      <Field label="Mật khẩu mới" error={save.fields.newPassword} hint="Tối thiểu 6 ký tự">
        <input className="input" type="password" autoComplete="new-password" required value={next} onChange={(e) => setNext(e.target.value)} />
      </Field>
      <Field label="Nhập lại mật khẩu mới">
        <input className="input" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </Field>
      {save.error && <ErrorBox message={save.error} />}
      {done && <Notice>Đã đổi mật khẩu. Lần đăng nhập sau dùng mật khẩu mới.</Notice>}
      <button className="btn-primary" disabled={save.busy}>
        {save.busy ? "Đang đổi…" : "Đổi mật khẩu"}
      </button>
    </form>
  );
}

function StatusHistorySection() {
  const { me } = useSession();
  const accounts = me?.accounts ?? [];
  const [account, setAccount] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!account && accounts.length) setAccount(accounts[0].accountNumber);
  }, [accounts, account]);

  const list = useApi(
    () => (account ? api<StatusHistory[]>(`/account-status-history/${account}`) : Promise.resolve(null)),
    [account],
  );

  return (
    <section className="card mt-6 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="font-bold">Lịch sử trạng thái tài khoản</h2>
        {accounts.length > 1 && (
          <select className="input num w-auto" value={account} onChange={(e) => setAccount(e.target.value)} aria-label="Chọn tài khoản">
            {accounts.map((a) => (
              <option key={a.accountNumber} value={a.accountNumber}>
                {accountNo(a.accountNumber)}
              </option>
            ))}
          </select>
        )}
      </div>
      {list.error ? (
        <div className="p-4">
          <ErrorBox message={list.error} onRetry={list.reload} />
        </div>
      ) : list.loading && !list.data ? (
        <Loading />
      ) : list.data && list.data.length > 0 ? (
        <StatusHistoryTable items={list.data} showAccount={false} />
      ) : (
        <Empty title="Chưa có thay đổi trạng thái nào" />
      )}
    </section>
  );
}
