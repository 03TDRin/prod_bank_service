"use client";

import { useState } from "react";
import { Empty, ErrorBox, Field, Loading, MoneyInput, Notice, PageTitle, Pill, Select } from "@/components/ui";
import { api, useApi, useSubmit } from "@/lib/api";
import { accountNo, date, money, periodLabel, subscriptionLabel, todayVN } from "@/lib/format";
import type { Payment, PaymentPeriod, SubscriptionStatus } from "@/lib/types";

type Filters = { status: SubscriptionStatus | ""; period: PaymentPeriod | ""; minAmount: number | ""; maxAmount: number | "" };
const initial: Filters = { status: "", period: "", minAmount: "", maxAmount: "" };

export default function AdminPaymentsPage() {
  const [draft, setDraft] = useState(initial);
  const [filters, setFilters] = useState(initial);
  const [ran, setRan] = useState<string | null>(null);
  const list = useApi(() => api<Payment[]>("/periodical-payments/search", { query: filters }), [filters]);
  const run = useSubmit();

  async function runNow() {
    const r = await run.run(() =>
      api<{ due: number; succeeded: number; failed: number }>("/periodical-payments/run-now", { method: "POST" }),
    );
    if (r) {
      setRan(
        r.due === 0
          ? "Hôm nay không có lệnh nào đến hạn."
          : `Đã chạy ${r.due} lệnh đến hạn: ${r.succeeded} thành công, ${r.failed} không thực hiện được (khách đã được báo).`,
      );
      list.reload();
    }
  }

  const today = todayVN();
  const set = <K extends keyof Filters>(k: K) => (v: Filters[K]) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <>
      <PageTitle
        title="Thanh toán định kỳ"
        description="Hệ thống tự chạy các lệnh đến hạn lúc 0 giờ mỗi ngày."
        action={
          <button className="btn-quiet" onClick={runNow} disabled={run.busy}>
            {run.busy ? "Đang chạy…" : "Chạy ngay các lệnh đến hạn"}
          </button>
        }
      />
      <div className="mb-4 space-y-2">
        {ran && <Notice>{ran}</Notice>}
        <ErrorBox message={run.error} />
      </div>
      <form
        className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setFilters(draft);
        }}
      >
        <Field label="Trạng thái">
          <Select value={draft.status} onChange={set("status")} options={subscriptionLabel} placeholder="Tất cả" />
        </Field>
        <Field label="Chu kỳ">
          <Select value={draft.period} onChange={set("period")} options={periodLabel} placeholder="Tất cả" />
        </Field>
        <Field label="Số tiền từ">
          <MoneyInput value={draft.minAmount} onChange={set("minAmount")} />
        </Field>
        <Field label="Đến">
          <MoneyInput value={draft.maxAmount} onChange={set("maxAmount")} />
        </Field>
        <button className="btn-primary">Lọc</button>
      </form>

      <section className="card overflow-hidden">
        {list.error ? (
          <div className="p-4">
            <ErrorBox message={list.error} onRetry={list.reload} />
          </div>
        ) : list.loading && !list.data ? (
          <Loading rows={5} />
        ) : list.data && list.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nội dung</th>
                  <th>Từ</th>
                  <th>Đến</th>
                  <th>Chu kỳ</th>
                  <th className="text-right">Số tiền</th>
                  <th>Lần tới</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((p) => (
                  <tr key={p.id}>
                    <td>{p.description || "—"}</td>
                    <td className="num whitespace-nowrap">{accountNo(p.sourceAccountNumber)}</td>
                    <td>
                      <p>{p.targetName}</p>
                      <p className="num text-xs text-muted">{accountNo(p.targetAccountNumber)}</p>
                    </td>
                    <td>{periodLabel[p.period]}</td>
                    <td className="num text-right font-semibold whitespace-nowrap">{money(p.amount)}</td>
                    <td className="whitespace-nowrap">
                      {p.status === "ACTIVE" ? (
                        <span className={p.nextRunDate && p.nextRunDate <= today ? "font-semibold text-warn" : ""}>{date(p.nextRunDate)}</span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <Pill tone={p.status === "ACTIVE" ? "good" : "neutral"}>{subscriptionLabel[p.status]}</Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="Không có lệnh nào khớp bộ lọc" />
        )}
      </section>
    </>
  );
}
