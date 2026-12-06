"use client";

import { useEffect, useState } from "react";
import { StatusHistoryTable } from "@/components/status-history";
import { Empty, ErrorBox, Field, Loading, PageTitle, Select } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { accountStatusLabel, endOf, startOf } from "@/lib/format";
import type { AccountStatus, StatusHistory } from "@/lib/types";

type Filters = { accountNumber: string; accountStatus: AccountStatus | ""; from: string; to: string };
const initial: Filters = { accountNumber: "", accountStatus: "", from: "", to: "" };

export default function AdminStatusHistoryPage() {
  const [draft, setDraft] = useState(initial);
  const [filters, setFilters] = useState(initial);

  useEffect(() => {
    const account = new URLSearchParams(location.search).get("account");
    if (account) {
      const f = { ...initial, accountNumber: account };
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft(f);
      setFilters(f);
    }
  }, []);

  const list = useApi(
    () =>
      api<StatusHistory[]>("/account-status-history/search", {
        method: "POST",
        body: {
          accountNumber: filters.accountNumber.replace(/\s/g, "").toUpperCase(),
          accountStatus: filters.accountStatus,
          start: startOf(filters.from),
          end: endOf(filters.to),
        },
      }),
    [filters],
  );
  const set = <K extends keyof Filters>(k: K) => (v: Filters[K]) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <>
      <PageTitle title="Lịch sử trạng thái tài khoản" description="Mọi lần mở, khoá, đóng tài khoản kèm lý do và người thực hiện." />
      <form
        className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setFilters(draft);
        }}
      >
        <Field label="Số tài khoản">
          <input className="input num uppercase" value={draft.accountNumber} onChange={(e) => set("accountNumber")(e.target.value)} placeholder="Tất cả" />
        </Field>
        <Field label="Trạng thái mới">
          <Select value={draft.accountStatus} onChange={set("accountStatus")} options={accountStatusLabel} placeholder="Tất cả" />
        </Field>
        <Field label="Từ ngày">
          <input type="date" className="input" value={draft.from} onChange={(e) => set("from")(e.target.value)} />
        </Field>
        <Field label="Đến ngày">
          <input type="date" className="input" value={draft.to} onChange={(e) => set("to")(e.target.value)} />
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
          <StatusHistoryTable items={list.data} />
        ) : (
          <Empty title="Không có thay đổi nào khớp bộ lọc" />
        )}
      </section>
    </>
  );
}
