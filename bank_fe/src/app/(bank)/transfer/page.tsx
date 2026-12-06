"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AccountPicker } from "@/components/bank";
import { useSession } from "@/components/shell";
import { Empty, ErrorBox, Field, Loading, MoneyInput, PageTitle } from "@/components/ui";
import { api, useSubmit } from "@/lib/api";
import { accountNo, dateTime, money } from "@/lib/format";
import type { Receiver, Transaction } from "@/lib/types";

const STEPS = ["Người nhận", "Số tiền", "Xác nhận", "Kết quả"];
const MIN = 1000;

export default function TransferPage() {
  const { me, refresh, refreshUnread } = useSession();
  const accounts = me?.accounts ?? [];
  const [step, setStep] = useState(0);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [receiver, setReceiver] = useState<Receiver | null>(null);
  const [amount, setAmount] = useState<number | "">("");
  const [description, setDescription] = useState("");
  const [result, setResult] = useState<Transaction | null>(null);
  const lookup = useSubmit();
  const send = useSubmit();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!from && accounts.length) setFrom((accounts.find((a) => a.status === "ACTIVE") ?? accounts[0]).accountNumber);
  }, [accounts, from]);

  const source = accounts.find((a) => a.accountNumber === from);
  const remainingLimit = source ? Math.max(0, source.dailyLimit - source.spentToday) : 0;
  const maxAmount = source ? Math.min(source.balance, remainingLimit) : 0;

  async function checkReceiver(e: React.FormEvent) {
    e.preventDefault();
    const number = to.replace(/\s/g, "").toUpperCase();
    if (number === from) {
      lookup.setError("Tài khoản nhận phải khác tài khoản chuyển.");
      return;
    }
    const r = await lookup.run(() => api<Receiver>("/accounts/receiver-info", { query: { accountNumber: number } }));
    if (r) {
      setTo(number);
      setReceiver(r);
      setStep(1);
    }
  }

  function amountError(): string | null {
    if (amount === "") return "Nhập số tiền cần chuyển.";
    if (amount < MIN) return `Số tiền tối thiểu là ${money(MIN)}.`;
    if (source && amount > source.balance) return `Số dư không đủ. Bạn có ${money(source.balance)}.`;
    if (source && amount > remainingLimit) return `Vượt hạn mức hôm nay. Bạn còn được chuyển ${money(remainingLimit)}.`;
    return null;
  }
  const [amountTouched, setAmountTouched] = useState(false);
  const amountMsg = amountTouched ? amountError() : null;

  async function confirm() {
    const r = await send.run(() =>
      api<Transaction>("/transactions/transfer", {
        method: "POST",
        body: { fromAccountNumber: from, toAccountNumber: to, amount, description: description.trim() },
      }),
    );
    if (r) {
      setResult(r);
      setStep(3);
      refresh().catch(() => {});
      refreshUnread();
    }
  }

  function restart() {
    setStep(0);
    setTo("");
    setReceiver(null);
    setAmount("");
    setDescription("");
    setResult(null);
    setAmountTouched(false);
  }

  if (!me) return <Loading />;
  if (accounts.length === 0) {
    return (
      <div className="card">
        <Empty title="Bạn chưa có tài khoản để chuyển tiền" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle title="Chuyển tiền" description="Chuyển khoản tới tài khoản VNB khác, tiền đến ngay." />

      <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Các bước chuyển tiền">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined}>
            <div className={`h-1 rounded-full ${i <= step ? "bg-jade" : "bg-line"}`} />
            <p className={`mt-2 text-xs font-medium ${i === step ? "text-ink" : "text-muted"}`}>
              {i + 1}. {label}
            </p>
          </li>
        ))}
      </ol>

      <div className="card p-5 sm:p-6">
        {step === 0 && (
          <form onSubmit={checkReceiver} className="space-y-4">
            <Field label="Từ tài khoản">
              <AccountPicker accounts={accounts} value={from} onChange={setFrom} />
            </Field>
            <Field label="Số tài khoản nhận" hint="Ví dụ: VNB1234567890">
              <input
                className="input num uppercase"
                autoFocus
                required
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  lookup.setError(null);
                }}
                placeholder="VNB…"
              />
            </Field>
            <ErrorBox message={lookup.error} />
            <button className="btn-primary w-full" disabled={lookup.busy || !to.trim()}>
              {lookup.busy ? "Đang kiểm tra…" : "Kiểm tra người nhận"}
            </button>
          </form>
        )}

        {step === 1 && receiver && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAmountTouched(true);
              if (!amountError()) setStep(2);
            }}
            className="space-y-4"
          >
            <div className="rounded-lg bg-sunken p-4">
              <p className="text-xs text-muted">Người nhận</p>
              <p className="font-bold">{receiver.fullName}</p>
              <p className="num text-sm text-muted">{accountNo(receiver.accountNumber)}</p>
            </div>
            <Field
              label="Số tiền"
              error={amountMsg ?? undefined}
              hint={source ? `Có thể chuyển tối đa ${money(maxAmount)}` : undefined}
            >
              <MoneyInput value={amount} onChange={setAmount} invalid={!!amountMsg} autoFocus placeholder="0" />
            </Field>
            <Field label="Nội dung" hint={`${description.length}/200 ký tự`}>
              <input
                className="input"
                maxLength={200}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={`${me.fullName ?? me.username} chuyển tiền`}
              />
            </Field>
            <div className="flex gap-3">
              <button type="button" className="btn-quiet" onClick={() => setStep(0)}>
                Quay lại
              </button>
              <button className="btn-primary flex-1">Tiếp tục</button>
            </div>
          </form>
        )}

        {step === 2 && receiver && (
          <div className="space-y-5">
            <dl className="divide-y divide-line text-sm">
              <Row label="Từ tài khoản" value={<span className="num">{accountNo(from)}</span>} />
              <Row label="Người nhận" value={receiver.fullName} />
              <Row label="Tài khoản nhận" value={<span className="num">{accountNo(to)}</span>} />
              <Row label="Nội dung" value={description.trim() || "(trống)"} />
              <Row label="Phí" value="Miễn phí" />
            </dl>
            <div className="rounded-lg bg-sunken p-4 text-center">
              <p className="text-sm text-muted">Số tiền chuyển</p>
              <p className="num text-3xl font-bold">{money(amount || 0)}</p>
            </div>
            <ErrorBox message={send.error} />
            <div className="flex gap-3">
              <button type="button" className="btn-quiet" onClick={() => setStep(1)} disabled={send.busy}>
                Sửa
              </button>
              <button className="btn-primary flex-1" onClick={confirm} disabled={send.busy}>
                {send.busy ? "Đang chuyển…" : "Xác nhận chuyển tiền"}
              </button>
            </div>
          </div>
        )}

        {step === 3 && result && receiver && (
          <div className="text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-jade-soft text-jade">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-bold">Chuyển tiền thành công</h2>
            <p className="num mt-1 text-3xl font-bold">{money(result.amount)}</p>
            <p className="mt-1 text-sm text-muted">đến {receiver.fullName}</p>
            <dl className="mt-6 divide-y divide-line text-left text-sm">
              <Row label="Mã giao dịch" value={<span className="num text-xs">{result.transactionId}</span>} />
              <Row label="Thời gian" value={dateTime(result.transactionDate)} />
              <Row label="Số dư còn lại" value={<span className="num font-semibold">{money(result.balanceAfter)}</span>} />
            </dl>
            <div className="mt-6 flex gap-3">
              <Link href="/" className="btn-quiet flex-1">
                Về trang chủ
              </Link>
              <button className="btn-primary flex-1" onClick={restart}>
                Chuyển khoản khác
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium break-all">{value}</dd>
    </div>
  );
}
