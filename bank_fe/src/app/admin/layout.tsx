import { Suspense } from "react";
import { Shell } from "@/components/shell";

const nav = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/customers", label: "Khách hàng" },
  { href: "/admin/accounts", label: "Tài khoản" },
  { href: "/admin/transactions", label: "Giao dịch" },
  { href: "/admin/payments", label: "Thanh toán định kỳ" },
  { href: "/admin/status-history", label: "Lịch sử trạng thái" },
  { href: "/admin/reports", label: "Báo cáo" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell area="admin" nav={nav}>
      <Suspense fallback={<div className="card h-64 animate-pulse" />}>{children}</Suspense>
    </Shell>
  );
}
