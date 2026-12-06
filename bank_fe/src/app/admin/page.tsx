"use client";

import Link from "next/link";
import { ErrorBox, Loading, PageTitle } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { dateTime, money, reportTypeLabel, startOf, todayVN, endOf } from "@/lib/format";
import type { AccountRow, Customer, Page, Report, Transaction } from "@/lib/types";

export default function AdminHome() {
  const stats = useApi(async () => {
    const [customers, accounts, blocked, todayTx, reports] = await Promise.all([
      api<Page<Customer>>("/customers/all", { query: { size: 1 } }),
      api<Page<AccountRow>>("/accounts/search", { query: { size: 1 } }),
      api<Page<AccountRow>>("/accounts/search", { query: { size: 1, status: "BLOCKED" } }),
      api<Page<Transaction>>("/transactions/search", {
        method: "POST",
        query: { size: 1 },
        body: { type: "TRANSFER", fromDate: startOf(todayVN()), toDate: endOf(todayVN()) },
      }),
      api<Report[]>("/reports"),
    ]);
    return {
      customers: customers.totalItems,
      accounts: accounts.totalItems,
      blocked: blocked.totalItems,
      transfersToday: todayTx.totalItems,
      latest: reports[0] ?? null,
    };
  }, []);

  const s = stats.data;
  return (
    <>
      <PageTitle title="Tổng quan hệ thống" description="Số liệu cập nhật khi mở trang." />
      {stats.error && <ErrorBox message={stats.error} onRetry={stats.reload} />}
      {!s && !stats.error && (
        <div className="card">
          <Loading rows={2} />
        </div>
      )}
      {s && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat href="/admin/customers" label="Khách hàng" value={s.customers} />
            <Stat href="/admin/accounts" label="Tài khoản" value={s.accounts} />
            <Stat href="/admin/accounts?status=BLOCKED" label="Tài khoản đang khoá" value={s.blocked} tone={s.blocked ? "bad" : undefined} />
            <Stat href="/admin/transactions" label="Lượt chuyển khoản hôm nay" value={s.transfersToday} />
          </div>

          <section className="card mt-6 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold">Báo cáo gần nhất</h2>
              <Link href="/admin/reports" className="btn-link">
                Tạo báo cáo
              </Link>
            </div>
            {s.latest ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-4">
                <div className="sm:col-span-4">
                  <p className="text-sm text-muted">
                    {reportTypeLabel[s.latest.reportType]}, từ {dateTime(s.latest.startAt)} đến {dateTime(s.latest.endAt)}
                  </p>
                </div>
                <Figure label="Tổng tiền giao dịch" value={money(s.latest.totalAmount)} />
                <Figure label="Số giao dịch" value={String(s.latest.numberOfTransactions)} />
                <Figure label="Trung bình" value={money(s.latest.averageAmount)} />
                <Figure label="Lớn nhất" value={money(s.latest.maximumAmount)} />
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">Chưa có báo cáo. Báo cáo tháng tự tạo vào ngày 1 hằng tháng.</p>
            )}
          </section>
        </>
      )}
    </>
  );
}

function Stat({ href, label, value, tone }: { href: string; label: string; value: number; tone?: "bad" }) {
  return (
    <Link href={href} className="card block p-4 hover:border-jade sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className={`num mt-1 text-3xl font-bold ${tone === "bad" ? "text-out" : ""}`}>{value.toLocaleString("vi-VN")}</p>
    </Link>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="num mt-0.5 text-lg font-bold">{value}</p>
    </div>
  );
}
