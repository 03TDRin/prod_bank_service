"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DepositForm, LimitForm, StatusForm } from "@/components/admin-forms";
import { Empty, ErrorBox, Field, Loading, Modal, Money, PageTitle, Pager, Select, StatusBadge } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { accountNo, accountStatusLabel, money } from "@/lib/format";
import type { AccountRow, AccountStatus, Page } from "@/lib/types";

type Filters = { accountNumber: string; keyword: string; status: AccountStatus | "" };
type Dialog = { kind: "deposit" | "status" | "limit"; account: AccountRow } | null;
const titles = { deposit: "Nạp tiền", status: "Khoá / mở tài khoản", limit: "Đổi hạn mức ngày" };

export default function AdminAccountsPage() {
  const [draft, setDraft] = useState<Filters>({ accountNumber: "", keyword: "", status: "" });
  const [filters, setFilters] = useState<Filters>(draft);
  const [page, setPage] = useState(0);
  const [dialog, setDialog] = useState<Dialog>(null);

  useEffect(() => {
    const status = new URLSearchParams(location.search).get("status") as AccountStatus | null;
    if (status && status in accountStatusLabel) {
      const f = { accountNumber: "", keyword: "", status };
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft(f);
      setFilters(f);
    }
  }, []);

  const list = useApi(
    () => api<Page<AccountRow>>("/accounts/search", { query: { ...filters, accountNumber: filters.accountNumber.replace(/\s/g, ""), page, size: 15 } }),
    [filters, page],
  );

  function done() {
    setDialog(null);
    list.reload();
  }

  return (
    <>
      <PageTitle title="Tài khoản" description="Tìm theo số tài khoản, tên, username, email hoặc số điện thoại." />
      <form
        className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr_1fr_12rem_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setFilters(draft);
        }}
      >
        <Field label="Số tài khoản">
          <input className="input num uppercase" value={draft.accountNumber} onChange={(e) => setDraft({ ...draft, accountNumber: e.target.value })} placeholder="VNB…" />
        </Field>
        <Field label="Khách hàng">
          <input className="input" value={draft.keyword} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} placeholder="Tên, username, email, SĐT" />
        </Field>
        <Field label="Trạng thái">
          <Select value={draft.status} onChange={(status) => setDraft({ ...draft, status })} options={accountStatusLabel} placeholder="Tất cả" />
        </Field>
        <button className="btn-primary">Tìm</button>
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
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Số tài khoản</th>
                    <th>Khách hàng</th>
                    <th className="text-right">Số dư</th>
                    <th className="text-right">Hạn mức ngày</th>
                    <th>Trạng thái</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {list.data.items.map((a) => (
                    <tr key={a.accountNumber}>
                      <td className="num font-medium whitespace-nowrap">{accountNo(a.accountNumber)}</td>
                      <td>
                        <p className="font-medium">{a.customerFullName}</p>
                        <p className="text-xs text-muted">
                          @{a.username} · {a.phoneNumber}
                        </p>
                      </td>
                      <td className="text-right">
                        <Money value={a.balance} />
                      </td>
                      <td className="num text-right whitespace-nowrap">{money(a.dailyLimit)}</td>
                      <td>
                        <StatusBadge status={a.status} />
                      </td>
                      <td>
                        <div className="flex justify-end gap-1">
                          <button className="btn-quiet px-2.5 py-1.5" onClick={() => setDialog({ kind: "deposit", account: a })}>
                            Nạp tiền
                          </button>
                          <button className="btn-quiet px-2.5 py-1.5" onClick={() => setDialog({ kind: "limit", account: a })}>
                            Hạn mức
                          </button>
                          <button className="btn-quiet px-2.5 py-1.5" onClick={() => setDialog({ kind: "status", account: a })}>
                            {a.status === "ACTIVE" ? "Khoá" : "Đổi trạng thái"}
                          </button>
                          <Link className="btn-quiet px-2.5 py-1.5" href={`/admin/status-history?account=${a.accountNumber}`}>
                            Lịch sử
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={list.data.page} totalPages={list.data.totalPages} totalItems={list.data.totalItems} onPage={setPage} />
          </>
        ) : (
          <Empty title="Không tìm thấy tài khoản nào" />
        )}
      </section>

      <Modal open={!!dialog} title={dialog ? titles[dialog.kind] : ""} onClose={() => setDialog(null)}>
        {dialog?.kind === "deposit" && <DepositForm account={dialog.account} onDone={done} />}
        {dialog?.kind === "status" && <StatusForm account={dialog.account} onDone={done} />}
        {dialog?.kind === "limit" && <LimitForm account={dialog.account} onDone={done} />}
      </Modal>
    </>
  );
}
