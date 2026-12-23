
import { Suspense } from "react";
import { Shell } from "@/components/shell";

const nav = [
  { href: "/", label: "Tổng quan" },
  { href: "/transfer", label: "Chuyển tiền" },
  { href: "/history", label: "Lịch sử giao dịch" },
  { href: "/payments", label: "Thanh toán định kỳ" },
  { href: "/piggy-banks", label: "Heo đất" },
  { href: "/alerts", label: "Thông báo" },
  { href: "/profile", label: "Hồ sơ" },
  { href: "/support", label: "Trợ lý AI" },
];

export default function CustomerLayout({
                                         children,
                                       }: {
  children: React.ReactNode;
}) {
  return (
      <Suspense fallback={<div className="card h-64 animate-pulse" />}>
        <Shell area="customer" nav={nav}>
          {children}
        </Shell>
      </Suspense>
  );
}
