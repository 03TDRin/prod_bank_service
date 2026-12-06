import type { AccountStatus, CustomerType, PaymentPeriod, ReportType, SubscriptionStatus, TransactionType } from "./types";

const vnd = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

export function money(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  return `${vnd.format(Number(value))} ₫`;
}

export function groupDigits(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits ? vnd.format(Number(digits)) : "";
}

export function parseDigits(value: string): number {
  return Number(value.replace(/\D/g, "") || 0);
}

export function dateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const [d, t = ""] = value.split("T");
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}${t ? " " + t.slice(0, 5) : ""}`;
}

export function date(value: string | null | undefined): string {
  if (!value) return "—";
  const [y, m, d] = value.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export function todayVN(offsetDays = 0): string {
  const now = new Date(Date.now() + offsetDays * 864e5);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(now);
}

export function startOf(day: string): string | undefined {
  return day ? `${day}T00:00:00` : undefined;
}
export function endOf(day: string): string | undefined {
  return day ? `${day}T23:59:59` : undefined;
}

export const accountStatusLabel: Record<AccountStatus, string> = {
  PENDING: "Chờ kích hoạt",
  ACTIVE: "Đang hoạt động",
  BLOCKED: "Đang khoá",
  CLOSED: "Đã đóng",
};

export const transactionTypeLabel: Record<TransactionType, string> = {
  DEPOSIT: "Tiền vào",
  WITHDRAWAL: "Rút tiền",
  TRANSFER: "Chuyển khoản",
};

export const periodLabel: Record<PaymentPeriod, string> = {
  DAILY: "Hằng ngày",
  WEEKLY: "Hằng tuần",
  MONTHLY: "Hằng tháng",
};

export const reportTypeLabel: Record<ReportType, string> = {
  DAILY: "Theo ngày",
  WEEKLY: "Theo tuần",
  MONTHLY: "Theo tháng",
  YEARLY: "Theo năm",
};

export const subscriptionLabel: Record<SubscriptionStatus, string> = {
  ACTIVE: "Đang chạy",
  INACTIVE: "Tạm dừng",
};

export const customerTypeLabel: Record<CustomerType, string> = {
  INDIVIDUAL: "Cá nhân",
  CORPORATE: "Doanh nghiệp",
};

export function accountNo(value: string | null | undefined): string {
  if (!value) return "—";
  const m = value.match(/^(VNB)(\d{4})(\d{3})(\d{3})$/);
  return m ? `${m[1]} ${m[2]} ${m[3]} ${m[4]}` : value;
}
