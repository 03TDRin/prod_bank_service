import { Suspense } from "react";
import { Shell } from "@/components/shell";

const nav = [
  { href: "/", label: "Tổng quan" },
  { href: "/transfer", label: "Chuyển tiền" },
  { href: "/history", label: "Lịch sử giao dịch" },
  { href: "/payments", label: "Thanh toán định kỳ" },
  { href: "/alerts", label: "Thông báo" },
  { href: "/profile", label: "Hồ sơ" },
  { href: "/support", label: "Hỗ trợ AI" },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell area="customer" nav={nav}>
      <Suspense fallback={<div className="card h-64 animate-pulse" />}>{children}</Suspense>
    </Shell>
  );
}
