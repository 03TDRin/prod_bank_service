"use client";

import { useState } from "react";
import { Empty, ErrorBox, Field, Loading, Money, MoneyInput, PageTitle, Pager, Select } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { accountNo, dateTime, endOf, startOf, todayVN, transactionTypeLabel } from "@/lib/format";
import type { Page, Transaction, TransactionType } from "@/lib/types";

type Filters = { accountNumber: string; type: TransactionType | ""; from: string; to: string; min: number | ""; max: number | "" };
const initial: Filters = { accountNumber: "", type: "", from: todayVN(-7), to: todayVN(), min: "", max: "" };

export default function AdminTransactionsPage() {
  const [draft, setDraft] = useState(initial);
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(0);
  const list = useApi(
    () =>
      api<Page<Transaction>>("/transactions/search", {
        method: "POST",
        query: { page, size: 20 },
        body: {
          accountNumber: filters.accountNumber.replace(/\s/g, "").toUpperCase(),
          type: filters.type,
          fromDate: startOf(filters.from),
          toDate: endOf(filters.to),
          minAmount: filters.min,
          maxAmount: filters.max,
        },
      }),
    [filters, page],
  );
  const set = <K extends keyof Filters>(k: K) => (v: Filters[K]) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <>
      <PageTitle
        title="Giao dịch toàn hệ thống"
        description="Mỗi lần chuyển khoản có 2 dòng: chuyển đi ở tài khoản gửi và tiền vào ở tài khoản nhận."
      />
      <form
        className="card mb-4 grid gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setFilters(draft);
        }}
      >
        <Field label="Số tài khoản">
          <input className="input num uppercase" value={draft.accountNumber} onChange={(e) => set("accountNumber")(e.target.value)} placeholder="Tất cả" />
        </Field>
        <Field label="Loại">
          <Select value={draft.type} onChange={set("type")} options={transactionTypeLabel} placeholder="Tất cả" />
        </Field>
        <Field label="Từ ngày">
          <input type="date" className="input" value={draft.from} onChange={(e) => set("from")(e.target.value)} />
        </Field>
        <Field label="Đến ngày">
          <input type="date" className="input" value={draft.to} onChange={(e) => set("to")(e.target.value)} />
        </Field>
        <Field label="Số tiền từ">
          <MoneyInput value={draft.min} onChange={set("min")} />
        </Field>
        <Field label="Đến">
          <MoneyInput value={draft.max} onChange={set("max")} />
        </Field>
        <div className="flex justify-end gap-2 sm:col-span-3 lg:col-span-6">
          <button
            type="button"
            className="btn-quiet"
            onClick={() => {
              setDraft(initial);
              setFilters(initial);
              setPage(0);
            }}
          >
            Xoá lọc
          </button>
          <button className="btn-primary">Lọc</button>
        </div>
      </form>

      <section className="card overflow-hidden">
        {list.error ? (
          <div className="p-4">
            <ErrorBox message={list.error} onRetry={list.reload} />
          </div>
        ) : list.loading && !list.data ? (
          <Loading rows={8} />
        ) : list.data && list.data.items.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Thời gian</th>
                    <th>Tài khoản</th>
                    <th>Loại</th>
                    <th>Đối ứng</th>
                    <th>Nội dung</th>
                    <th className="text-right">Số tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {list.data.items.map((t) => (
                    <tr key={t.transactionId + t.accountNumber}>
                      <td className="whitespace-nowrap">{dateTime(t.transactionDate)}</td>
                      <td className="num whitespace-nowrap">{accountNo(t.accountNumber)}</td>
                      <td className="whitespace-nowrap">{t.direction === "OUT" && t.type === "TRANSFER" ? "Chuyển đi" : transactionTypeLabel[t.type]}</td>
                      <td className="num whitespace-nowrap">{t.receiverNumber ? accountNo(t.receiverNumber) : "—"}</td>
                      <td className="max-w-xs">{t.description || "—"}</td>
                      <td className="text-right">
                        <Money value={t.amount} direction={t.direction} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={list.data.page} totalPages={list.data.totalPages} totalItems={list.data.totalItems} onPage={setPage} />
          </>
        ) : (
          <Empty title="Không có giao dịch nào khớp bộ lọc" />
        )}
      </section>
    </>
  );
}
