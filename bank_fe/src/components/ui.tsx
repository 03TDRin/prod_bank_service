"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef, type ReactNode } from "react";
import { accountStatusLabel, groupDigits, money, parseDigits } from "@/lib/format";
import type { AccountStatus } from "@/lib/types";

export function PageTitle({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  const noteId = useId();
  const note = error ?? hint;
  const input = isValidElement<{ "aria-describedby"?: string }>(children) && note
    ? cloneElement(children, { "aria-describedby": noteId })
    : children;
  return (
    <div>
      <label className="block">
        <span className="label">{label}</span>
        {input}
      </label>
      {error ? (
        <p id={noteId} className="mt-1 text-xs font-medium text-out">
          {error}
        </p>
      ) : hint ? (
        <p id={noteId} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function MoneyInput({
  value,
  onChange,
  invalid,
  ...rest
}: {
  value: number | "";
  onChange: (v: number | "") => void;
  invalid?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  required?: boolean;
  id?: string;
}) {
  return (
    <div className="relative">
      <input
        {...rest}
        className="input num pr-10"
        inputMode="numeric"
        aria-invalid={invalid || undefined}
        value={value === "" ? "" : groupDigits(String(value))}
        onChange={(e) => {
          const raw = e.target.value.replace(/\D/g, "");
          onChange(raw ? parseDigits(raw) : "");
        }}
      />
      <span aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted">
        ₫
      </span>
    </div>
  );
}

export function Money({ value, direction, className = "" }: { value: number; direction?: "IN" | "OUT"; className?: string }) {
  const color = direction === "IN" ? "text-in" : direction === "OUT" ? "text-out" : "";
  const sign = direction === "IN" ? "+" : direction === "OUT" ? "−" : "";
  return (
    <span className={`num font-semibold whitespace-nowrap ${color} ${className}`}>
      {sign}
      {money(value)}
    </span>
  );
}

const statusStyle: Record<AccountStatus, string> = {
  ACTIVE: "bg-jade-soft text-jade-strong",
  PENDING: "bg-warn-soft text-warn",
  BLOCKED: "bg-danger-soft text-out",
  CLOSED: "bg-sunken text-muted",
};

export function StatusBadge({ status }: { status: AccountStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[status]}`}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {accountStatusLabel[status]}
    </span>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "warn" | "bad" }) {
  const tones = {
    neutral: "bg-sunken text-muted",
    good: "bg-jade-soft text-jade-strong",
    warn: "bg-warn-soft text-warn",
    bad: "bg-danger-soft text-out",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function ErrorBox({ message, onRetry }: { message: string | null; onRetry?: () => void }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-danger-soft px-4 py-3 text-sm text-out">
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="font-semibold underline underline-offset-4" onClick={onRetry}>
          Tải lại
        </button>
      )}
    </div>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return <div className="rounded-lg bg-jade-soft px-4 py-3 text-sm text-jade-strong">{children}</div>;
}

export function Loading({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-4" aria-busy="true" aria-label="Đang tải">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-10 animate-pulse rounded-md bg-sunken" />
      ))}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="px-6 py-12 text-center">
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Pager({
  page,
  totalPages,
  totalItems,
  onPage,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  onPage: (p: number) => void;
}) {
  if (totalItems === 0) return null;
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm">
      <span className="text-muted">
        Trang {page + 1}/{Math.max(totalPages, 1)} · {totalItems} dòng
      </span>
      <div className="flex gap-2">
        <button type="button" className="btn-quiet px-3 py-1.5" disabled={page === 0} onClick={() => onPage(page - 1)}>
          Trang trước
        </button>
        <button
          type="button"
          className="btn-quiet px-3 py-1.5"
          disabled={page + 1 >= totalPages}
          onClick={() => onPage(page + 1)}
        >
          Trang sau
        </button>
      </div>
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 text-ink"
    >
      {open && (
        <div className="p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 className="text-lg font-bold">{title}</h2>
            <button type="button" onClick={onClose} className="-m-1 rounded p-1 text-muted hover:text-ink" aria-label="Đóng">
              <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

export function Select<T extends string>({
  value,
  onChange,
  options,
  placeholder,
  id,
}: {
  value: T | "";
  onChange: (v: T | "") => void;
  options: Record<T, string> | [T, string][];
  placeholder?: string;
  id?: string;
}) {
  const entries = Array.isArray(options) ? options : (Object.entries(options) as [T, string][]);
  return (
    <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value as T | "")}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {entries.map(([k, label]) => (
        <option key={k} value={k}>
          {label}
        </option>
      ))}
    </select>
  );
}

export function LimitBar({ spent, limit, light }: { spent: number; limit: number; light?: boolean }) {
  const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
  return (
    <div>
      <div className={`h-1.5 overflow-hidden rounded-full ${light ? "bg-white/20" : "bg-sunken"}`}>
        <div
          className={`h-full rounded-full ${pct >= 90 ? "bg-out" : light ? "bg-white" : "bg-jade"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className={`num mt-1.5 text-xs ${light ? "text-white/75" : "text-muted"}`}>
        Đã chuyển hôm nay {money(spent)} / hạn mức {money(limit)}
      </p>
    </div>
  );
}
