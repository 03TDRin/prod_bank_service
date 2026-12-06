"use client";

import { useState } from "react";
import { TransactionRows } from "@/components/bank";
import { useSession } from "@/components/shell";
import { Empty, ErrorBox, Field, Loading, MoneyInput, PageTitle, Pager, Select } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { accountNo, endOf, startOf, todayVN } from "@/lib/format";
import type { Page, Transaction, TransactionType } from "@/lib/types";

type Filters = {
  accountNumber: string;
  type: TransactionType | "";
  from: string;
  to: string;
  min: number | "";
  max: number | "";
};

const initial: Filters = { accountNumber: "", type: "", from: todayVN(-30), to: todayVN(), min: "", max: "" };

export default function HistoryPage() {
  const { me } = useSession();
  const [draft, setDraft] = useState<Filters>(initial);
  const [filters, setFilters] = useState<Filters>(initial);
  const [page, setPage] = useState(0);

  const list = useApi(
    () =>
      api<Page<Transaction>>("/transactions/search", {
        method: "POST",
        query: { page, size: 15 },
        body: {
          accountNumber: filters.accountNumber,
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
      <PageTitle title="Lịch sử giao dịch" description="Tiền vào màu xanh, tiền ra màu đỏ. Mặc định hiện 30 ngày gần nhất." />

      <form
        className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setFilters(draft);
        }}
      >
        <Field label="Tài khoản">
          <Select
            value={draft.accountNumber}
            onChange={set("accountNumber")}
            placeholder="Tất cả"
            options={(me?.accounts ?? []).map((a) => [a.accountNumber, accountNo(a.accountNumber)] as [string, string])}
          />
        </Field>
        <Field label="Loại">
          <Select<TransactionType>
            value={draft.type}
            onChange={set("type")}
            placeholder="Tất cả"
            options={[
              ["DEPOSIT", "Tiền vào"],
              ["TRANSFER", "Chuyển đi"],
            ]}
          />
        </Field>
        <Field label="Từ ngày">
          <input type="date" className="input" value={draft.from} max={draft.to || undefined} onChange={(e) => set("from")(e.target.value)} />
        </Field>
        <Field label="Đến ngày">
          <input type="date" className="input" value={draft.to} min={draft.from || undefined} onChange={(e) => set("to")(e.target.value)} />
        </Field>
        <Field label="Số tiền từ">
          <MoneyInput value={draft.min} onChange={set("min")} placeholder="0" />
        </Field>
        <Field label="Đến">
          <MoneyInput value={draft.max} onChange={set("max")} placeholder="Không giới hạn" />
        </Field>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6 lg:justify-end">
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
          <button className="btn-primary">Lọc giao dịch</button>
        </div>
      </form>

      <section className="card overflow-hidden">
        {list.error ? (
          <div className="p-4">
            <ErrorBox message={list.error} onRetry={list.reload} />
          </div>
        ) : list.loading && !list.data ? (
          <Loading rows={6} />
        ) : list.data && list.data.items.length > 0 ? (
          <>
            <TransactionRows items={list.data.items} showAccount={(me?.accounts.length ?? 0) > 1} />
            <Pager page={list.data.page} totalPages={list.data.totalPages} totalItems={list.data.totalItems} onPage={setPage} />
          </>
        ) : (
          <Empty title="Không có giao dịch nào khớp bộ lọc">Thử mở rộng khoảng ngày hoặc bỏ bớt điều kiện.</Empty>
        )}
      </section>
    </>
  );
}
