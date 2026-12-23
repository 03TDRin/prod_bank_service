"use client";

import Link from "next/link";
import { useState } from "react";
import { AccountCard, TransactionRows } from "@/components/bank";
import { useSession } from "@/components/shell";
import { Empty, ErrorBox, Loading } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import type { Page, Transaction } from "@/lib/types";

export default function DashboardPage() {
  const { me, unread } = useSession();
  const [picked, setPicked] = useState<string | null>(null);
  const accounts = me?.accounts ?? [];
  const current = accounts.find((a) => a.accountNumber === picked) ?? accounts[0];

  const recent = useApi(
    () =>
      current
        ? api<Page<Transaction>>(`/transactions/history/${current.accountNumber}`, { query: { size: 6 } })
        : Promise.resolve(null),
    [current?.accountNumber],
  );

  const firstName = me?.fullName?.split(" ").at(-1);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Xin chào{firstName ? `, ${firstName}` : ""}</p>
          <h1 className="text-2xl font-bold tracking-tight">Tổng quan tài khoản</h1>
        </div>
        <Link href="/transfer" className="btn-primary">
          Chuyển tiền
        </Link>
      </div>

      {!me ? (
        <div className="card">
          <Loading rows={2} />
        </div>
      ) : accounts.length === 0 ? (
        <div className="card">
          <Empty title="Bạn chưa có tài khoản thanh toán">Liên hệ ngân hàng để được mở tài khoản.</Empty>
        </div>
      ) : (
          <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((a) => (
            <AccountCard
              key={a.accountNumber}
              account={a}
              selected={accounts.length > 1 && a.accountNumber === current?.accountNumber}
              onSelect={accounts.length > 1 ? () => setPicked(a.accountNumber) : undefined}
            />
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_18rem]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-bold">Giao dịch gần đây</h2>
            <Link href="/history" className="btn-link">
              Xem tất cả
            </Link>
          </div>
          {recent.error ? (
            <div className="p-4">
              <ErrorBox message={recent.error} onRetry={recent.reload} />
            </div>
          ) : recent.loading && !recent.data ? (
            <Loading />
          ) : recent.data && recent.data.items.length > 0 ? (
            <TransactionRows items={recent.data.items} />
          ) : (
            <Empty title="Chưa có giao dịch nào">Giao dịch sẽ hiện ở đây sau lần chuyển hoặc nhận tiền đầu tiên.</Empty>
          )}
        </section>

        <aside className="space-y-3">
          <Link href="/alerts" className="card flex items-center justify-between p-4 hover:border-jade">
            <span className="font-semibold">Thông báo chưa đọc</span>
            <span className={`num text-xl font-bold ${unread ? "text-out" : "text-muted"}`}>{unread}</span>
          </Link>
          <Link href="/payments" className="card block p-4 hover:border-jade">
            <span className="font-semibold">Thanh toán định kỳ</span>
            <span className="mt-1 block text-sm text-muted">Đặt lịch trả tiền nhà, điện, học phí tự động.</span>
          </Link>
          <Link href="/profile" className="card block p-4 hover:border-jade">
            <span className="font-semibold">Hồ sơ và bảo mật</span>
            <span className="mt-1 block text-sm text-muted">Sửa thông tin liên hệ, đổi mật khẩu.</span>
          </Link>
        </aside>
      </div>
    </>
  );
}
