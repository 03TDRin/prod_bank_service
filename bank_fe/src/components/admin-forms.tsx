"use client";

import { useState } from "react";
import { api, useSubmit } from "@/lib/api";
import { accountNo, accountStatusLabel, money } from "@/lib/format";
import type { Account, AccountRow, AccountStatus } from "@/lib/types";
import { ErrorBox, Field, MoneyInput, Select } from "./ui";

function FormError({ error, fields }: { error: string | null; fields: Record<string, string> }) {
  return error && !Object.keys(fields).length ? <ErrorBox message={error} /> : null;
}

export function DepositForm({ account, onDone }: { account: AccountRow; onDone: () => void }) {
  const [amount, setAmount] = useState<number | "">("");
  const [description, setDescription] = useState("");
  const save = useSubmit();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await save.run(() =>
      api<Account>("/accounts/deposit", {
        method: "POST",
        body: { accountNumber: account.accountNumber, amount, description: description.trim() },
      }),
    );
    if (r) onDone();
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <AccountSummary account={account} />
      <Field label="Số tiền nạp" error={save.fields.amount}>
        <MoneyInput value={amount} onChange={setAmount} invalid={!!save.fields.amount} autoFocus />
      </Field>
      <Field label="Nội dung" error={save.fields.description}>
        <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Nộp tiền mặt tại quầy" />
      </Field>
      <FormError error={save.error} fields={save.fields} />
      <button className="btn-primary w-full" disabled={save.busy}>
        {save.busy ? "Đang nạp…" : `Nạp ${amount ? money(amount) : "tiền"}`}
      </button>
    </form>
  );
}

export function StatusForm({ account, onDone }: { account: AccountRow; onDone: () => void }) {
  const [status, setStatus] = useState<AccountStatus | "">(account.status === "ACTIVE" ? "BLOCKED" : "ACTIVE");
  const [reason, setReason] = useState("");
  const save = useSubmit();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await save.run(() =>
      api(`/accounts/${account.accountNumber}/status`, { method: "PUT", body: { status, reason: reason.trim() } }).then(() => true),
    );
    if (ok) onDone();
  }
  const options = (Object.keys(accountStatusLabel) as AccountStatus[])
    .filter((s) => s !== account.status)
    .map((s) => [s, accountStatusLabel[s]] as [AccountStatus, string]);
  return (
    <form onSubmit={submit} className="space-y-4">
      <AccountSummary account={account} />
      <Field label="Trạng thái mới" error={save.fields.status}>
        <Select value={status} onChange={setStatus} options={options} />
      </Field>
      <Field label="Lý do" error={save.fields.reason} hint="Bắt buộc. Khách hàng sẽ thấy lý do này trong lịch sử trạng thái.">
        <textarea className="input min-h-20" required value={reason} onChange={(e) => setReason(e.target.value)} />
      </Field>
      <FormError error={save.error} fields={save.fields} />
      <button className={status === "ACTIVE" ? "btn-primary w-full" : "btn-danger w-full"} disabled={save.busy || !reason.trim()}>
        {status ? `Chuyển sang "${accountStatusLabel[status]}"` : "Cập nhật"}
      </button>
    </form>
  );
}

export function LimitForm({ account, onDone }: { account: AccountRow; onDone: () => void }) {
  const [limit, setLimit] = useState<number | "">(account.dailyLimit);
  const save = useSubmit();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await save.run(() =>
      api(`/accounts/${account.accountNumber}/limit`, { method: "PUT", body: { dailyLimit: limit } }).then(() => true),
    );
    if (ok) onDone();
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <AccountSummary account={account} />
      <Field label="Hạn mức chuyển tiền mỗi ngày" error={save.fields.dailyLimit} hint={`Hiện tại: ${money(account.dailyLimit)}`}>
        <MoneyInput value={limit} onChange={setLimit} invalid={!!save.fields.dailyLimit} autoFocus />
      </Field>
      <div className="flex flex-wrap gap-2">
        {[10_000_000, 50_000_000, 100_000_000, 500_000_000].map((v) => (
          <button key={v} type="button" className="btn-quiet px-3 py-1.5" onClick={() => setLimit(v)}>
            {money(v)}
          </button>
        ))}
      </div>
      <FormError error={save.error} fields={save.fields} />
      <button className="btn-primary w-full" disabled={save.busy}>
        Lưu hạn mức
      </button>
    </form>
  );
}

export function OpenAccountForm({ customerPublicId, name, onDone }: { customerPublicId: string; name: string; onDone: (a: Account) => void }) {
  const [initialBalance, setInitial] = useState<number | "">(0);
  const [dailyLimit, setLimit] = useState<number | "">(50_000_000);
  const save = useSubmit();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await save.run(() =>
      api<Account>("/accounts/create", { method: "POST", body: { customerPublicId, initialBalance, dailyLimit } }),
    );
    if (r) onDone(r);
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-muted">
        Mở thêm tài khoản thanh toán cho <b className="text-ink">{name}</b>. Số tài khoản được hệ thống tự sinh.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Số dư ban đầu" error={save.fields.initialBalance}>
          <MoneyInput value={initialBalance} onChange={setInitial} />
        </Field>
        <Field label="Hạn mức ngày" error={save.fields.dailyLimit}>
          <MoneyInput value={dailyLimit} onChange={setLimit} />
        </Field>
      </div>
      <FormError error={save.error} fields={save.fields} />
      <button className="btn-primary w-full" disabled={save.busy}>
        Mở tài khoản
      </button>
    </form>
  );
}

function AccountSummary({ account }: { account: AccountRow }) {
  return (
    <div className="rounded-lg bg-sunken p-3 text-sm">
      <p className="font-semibold">{account.customerFullName}</p>
      <p className="num text-muted">
        {accountNo(account.accountNumber)} · số dư {money(account.balance)}
      </p>
    </div>
  );
}
