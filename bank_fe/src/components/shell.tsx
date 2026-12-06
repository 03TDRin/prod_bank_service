"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import type { Me } from "@/lib/types";
import { ThemeToggle } from "@/components/theme-toggle";

type SessionValue = {
  me: Me | null;
  refresh: () => Promise<void>;
  unread: number;
  refreshUnread: () => void;
};

const SessionContext = createContext<SessionValue | null>(null);

export function useSession() {
  const ctx = use(SessionContext);
  if (!ctx) throw new Error("useSession phải nằm trong <Shell>");
  return ctx;
}

type NavItem = { href: string; label: string };

export function Shell({ area, nav, children }: { area: "customer" | "admin"; nav: NavItem[]; children: ReactNode }) {
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const [unread, setUnread] = useState(0);

  const refresh = useCallback(async () => {
    setMe(await api<Me>("/auth/me"));
  }, []);

  const refreshUnread = useCallback(() => {
    if (area !== "customer") return;
    api<{ unread: number }>("/alerts/unread-count")
      .then((r) => setUnread(r.unread))
      .catch(() => {});
  }, [area]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh().catch(() => {});
    refreshUnread();
    const timer = setInterval(refreshUnread, 30_000);
    return () => clearInterval(timer);
  }, [refresh, refreshUnread]);

  useEffect(() => {
    refreshUnread();
  }, [pathname, refreshUnread]);

  async function logout() {
    await fetch("/session", { method: "DELETE" });
    location.href = "/login";
  }

  const isActive = (href: string) => (href === "/" || href === "/admin" ? pathname === href : pathname.startsWith(href));
  const displayName = me?.fullName || me?.username || "";

  return (
    <SessionContext value={{ me, refresh, unread, refreshUnread }}>
      <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
        <aside className="sticky top-0 z-20 border-b border-line bg-surface lg:h-dvh lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-5 lg:py-6">
            <Link href={area === "admin" ? "/admin" : "/"} className="flex items-center gap-2.5">
              <Logo />
              <span className="leading-tight">
                <span className="block font-bold">VNB</span>
                <span className="block text-xs text-muted">{area === "admin" ? "Quản trị" : "Ngân hàng số"}</span>
              </span>
            </Link>
            <div className="flex items-center gap-1 lg:hidden">
              <ThemeToggle />
              {area === "customer" && <Bell unread={unread} />}
              <button type="button" onClick={logout} className="btn-quiet px-3 py-1.5">
                Đăng xuất
              </button>
            </div>
          </div>

          <nav aria-label="Menu chính" className="overflow-x-auto px-2 pb-2 lg:px-3 lg:pb-0">
            <ul className="flex gap-1 lg:flex-col">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="block rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted hover:bg-sunken hover:text-ink aria-[current=page]:bg-jade-soft aria-[current=page]:text-jade-strong"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="absolute inset-x-0 bottom-0 hidden border-t border-line p-4 lg:block">
            <p className="truncate text-sm font-semibold">{displayName || " "}</p>
            <p className="truncate text-xs text-muted">{me ? `@${me.username}` : " "}</p>
            <button type="button" onClick={logout} className="btn-link mt-3">
              Đăng xuất
            </button>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="hidden items-center justify-end gap-1 px-8 pt-6 lg:flex">
            <ThemeToggle />
            {area === "customer" && <Bell unread={unread} />}
          </header>
          <main className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:pt-2">{children}</main>
        </div>
      </div>
    </SessionContext>
  );
}

function Bell({ unread }: { unread: number }) {
  return (
    <Link
      href="/alerts"
      className="relative rounded-lg p-2 text-muted hover:bg-sunken hover:text-ink"
      aria-label={unread ? `Thông báo, ${unread} chưa đọc` : "Thông báo"}
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
        <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" />
        <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
      </svg>
      {unread > 0 && (
        <span className="num absolute top-0.5 right-0.5 grid min-w-5 place-items-center rounded-full bg-out px-1 text-[11px] font-bold text-white">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden>
      <rect width="36" height="36" rx="9" className="fill-jade" />
      <path d="M9 11h4.2L18 22.5 22.8 11H27l-7.2 15h-3.6L9 11Z" fill="white" />
    </svg>
  );
}
