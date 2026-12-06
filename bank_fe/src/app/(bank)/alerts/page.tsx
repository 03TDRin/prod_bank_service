"use client";

import { useState } from "react";
import { useSession } from "@/components/shell";
import { Empty, ErrorBox, Loading, PageTitle, Pager } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { accountNo, dateTime } from "@/lib/format";
import type { Alert, Page } from "@/lib/types";

export default function AlertsPage() {
  const { unread, refreshUnread } = useSession();
  const [page, setPage] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set());
  const [allRead, setAllRead] = useState(false);
  const list = useApi(() => api<Page<Alert>>("/alerts", { query: { page, size: 20 } }), [page]);

  const isNew = (a: Alert) => !a.isRead && !allRead && !seen.has(a.id);

  async function markRead(a: Alert) {
    if (!isNew(a)) return;
    setSeen((prev) => new Set(prev).add(a.id));
    await api(`/alerts/${a.id}/read`, { method: "PATCH" }).catch(() => {});
    refreshUnread();
  }

  async function markAllRead() {
    setAllRead(true);
    await api("/alerts/read-all", { method: "PATCH" }).catch(() => {});
    refreshUnread();
  }

  return (
    <>
      <PageTitle
        title="Thông báo"
        description={unread > 0 ? `Bạn có ${unread} thông báo chưa đọc.` : "Bạn đã đọc hết thông báo."}
        action={
          unread > 0 && (
            <button type="button" className="btn-quiet" onClick={markAllRead}>
              Đánh dấu tất cả đã đọc
            </button>
          )
        }
      />
      <section className="card overflow-hidden">
        {list.error ? (
          <div className="p-4">
            <ErrorBox message={list.error} onRetry={list.reload} />
          </div>
        ) : list.loading && !list.data ? (
          <Loading rows={5} />
        ) : list.data && list.data.items.length > 0 ? (
          <>
            <ul className="divide-y divide-line">
              {list.data.items.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => markRead(a)}
                    className={`flex w-full gap-3 px-5 py-4 text-left hover:bg-sunken ${isNew(a) ? "bg-jade-soft/40" : ""}`}
                  >
                    <span
                      aria-hidden
                      className={`mt-1.5 size-2 shrink-0 rounded-full ${isNew(a) ? "bg-jade" : "bg-transparent"}`}
                    />
                    <span className="min-w-0">
                      <span className={`block text-sm ${isNew(a) ? "font-semibold" : "text-muted"}`}>{a.description}</span>
                      <span className="mt-1 block text-xs text-muted">
                        {dateTime(a.timestamp)} · TK <span className="num">{accountNo(a.accountNumber)}</span>
                        {isNew(a) && <span className="sr-only"> · chưa đọc, bấm để đánh dấu đã đọc</span>}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Pager page={list.data.page} totalPages={list.data.totalPages} totalItems={list.data.totalItems} onPage={setPage} />
          </>
        ) : (
          <Empty title="Chưa có thông báo">Mọi biến động số dư sẽ được báo ở đây.</Empty>
        )}
      </section>
    </>
  );
}
