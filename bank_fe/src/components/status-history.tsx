"use client";

import { accountNo, accountStatusLabel, dateTime } from "@/lib/format";
import type { StatusHistory } from "@/lib/types";
import { StatusBadge } from "./ui";

export function StatusHistoryTable({ items, showAccount = true }: { items: StatusHistory[]; showAccount?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            <th>Thời gian</th>
            {showAccount && <th>Tài khoản</th>}
            <th>Thay đổi</th>
            <th>Lý do</th>
            <th>Người thực hiện</th>
          </tr>
        </thead>
        <tbody>
          {items.map((h, i) => (
            <tr key={`${h.accountNumber}-${h.dateTime}-${i}`}>
              <td className="whitespace-nowrap">{dateTime(h.dateTime)}</td>
              {showAccount && <td className="num whitespace-nowrap">{accountNo(h.accountNumber)}</td>}
              <td className="whitespace-nowrap">
                {h.previousStatus ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="text-muted">{accountStatusLabel[h.previousStatus]}</span>
                    <span aria-label="thành">→</span>
                    <StatusBadge status={h.accountStatus} />
                  </span>
                ) : (
                  <StatusBadge status={h.accountStatus} />
                )}
              </td>
              <td>{h.reason || "—"}</td>
              <td>{h.changedBy || "Hệ thống"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
