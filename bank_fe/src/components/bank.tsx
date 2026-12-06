"use client";

import { useState } from "react";
import { accountNo, dateTime, money, transactionTypeLabel } from "@/lib/format";
import type { Account, Transaction } from "@/lib/types";
import { LimitBar, Money, StatusBadge } from "./ui";

export function AccountCard({ account, selected, onSelect }: { account: Account; selected?: boolean; onSelect?: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <article
      className={`guilloche relative overflow-hidden rounded-2xl p-5 sm:p-6 ${selected ? "ring-2 ring-jade ring-offset-2 ring-offset-paper" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-white/70">Tài khoản thanh toán</p>
          <div className="mt-1 flex items-center gap-2">
            <p className="num text-lg font-semibold tracking-wider">{accountNo(account.accountNumber)}</p>
            <button
              type="button"
              className="relative z-10 rounded px-1.5 py-0.5 text-xs font-semibold text-white/80 ring-1 ring-white/30 hover:bg-white/10"
              onClick={() => {
                navigator.clipboard?.writeText(account.accountNumber);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? "Đã chép" : "Chép số"}
            </button>
          </div>
        </div>
        {account.status !== "ACTIVE" && <StatusBadge status={account.status} />}
      </div>
      <p className="mt-6 text-sm text-white/70">Số dư khả dụng</p>
      <p className="num text-3xl font-bold tracking-tight sm:text-4xl">{money(account.balance)}</p>
      <div className="mt-5">
        <LimitBar spent={account.spentToday} limit={account.dailyLimit} light />
      </div>
      {onSelect && (
        <button type="button" onClick={onSelect} className="absolute inset-0" aria-label={`Chọn tài khoản ${account.accountNumber}`}>
          <span className="sr-only">Chọn</span>
        </button>
      )}
    </article>
  );
}

export function TransactionRows({ items, showAccount }: { items: Transaction[]; showAccount?: boolean }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((t) => (
        <li key={t.transactionId + t.direction} className="flex items-start justify-between gap-4 px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 gap-3">
            <span
              aria-hidden
              className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full text-base font-bold ${
                t.direction === "IN" ? "bg-jade-soft text-in" : "bg-danger-soft text-out"
              }`}
            >
              {t.direction === "IN" ? "↓" : "↑"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{t.description || transactionTypeLabel[t.type]}</p>
              <p className="mt-0.5 text-xs text-muted">
                {dateTime(t.transactionDate)}
                {t.receiverNumber && (
                  <>
                    {" "}
                    · {t.direction === "IN" ? "Từ" : "Đến"} <span className="num">{accountNo(t.receiverNumber)}</span>
                  </>
                )}
                {showAccount && (
                  <>
                    {" "}
                    · TK <span className="num">{accountNo(t.accountNumber)}</span>
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <Money value={t.amount} direction={t.direction} />
            {t.balanceAfter !== null && <p className="num mt-0.5 text-xs text-muted">Số dư {money(t.balanceAfter)}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function AccountPicker({
  accounts,
  value,
  onChange,
  id,
}: {
  accounts: Account[];
  value: string;
  onChange: (v: string) => void;
  id?: string;
}) {
  return (
    <select id={id} className="input num" value={value} onChange={(e) => onChange(e.target.value)}>
      {accounts.map((a) => (
        <option key={a.accountNumber} value={a.accountNumber}>
          {accountNo(a.accountNumber)} · {money(a.balance)}
          {a.status !== "ACTIVE" ? " (không hoạt động)" : ""}
        </option>
      ))}
    </select>
  );
}
