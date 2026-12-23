
"use client";

import { useEffect, useRef, useState } from "react";
import { accountNo, dateTime, money, transactionTypeLabel } from "@/lib/format";
import type { Account, Transaction } from "@/lib/types";
import { LimitBar, Money, StatusBadge } from "./ui";

type CardTheme = {
  id: string;
  name: string;
  gradient: string;
};

type Sticker = {
  id: string;
  symbol: string;
  name: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
};

const cardThemes: CardTheme[] = [
  { id: "pink", name: "Sweet Pink", gradient: "linear-gradient(135deg, #f7b2d0, #d968a0)" },
  { id: "purple", name: "Lavender", gradient: "linear-gradient(135deg, #c9b5fa, #8065c8)" },
  { id: "mint", name: "Mint", gradient: "linear-gradient(135deg, #a5e5d0, #438e79)" },
  { id: "blue", name: "Sky Blue", gradient: "linear-gradient(135deg, #a8ddfa, #548fc8)" },
  { id: "peach", name: "Peach", gradient: "linear-gradient(135deg, #ffc6a6, #d98568)" },
  { id: "night", name: "Dream Night", gradient: "linear-gradient(135deg, #8585b5, #414166)" },
  { id: "cherry", name: "Cherry", gradient: "linear-gradient(135deg, #f58b9d, #bd365d)" },
  { id: "butter", name: "Butter", gradient: "linear-gradient(135deg, #e9bd65, #b77b32)" },
  { id: "sunset", name: "Sunset", gradient: "linear-gradient(135deg, #ffad78, #df5e62)" },
  { id: "sage", name: "Sage", gradient: "linear-gradient(135deg, #a9bd91, #617d62)" },
  { id: "ocean", name: "Ocean", gradient: "linear-gradient(135deg, #65c4d1, #287a9e)" },
  { id: "berry", name: "Berry", gradient: "linear-gradient(135deg, #d18bc4, #874c91)" },
];

const cardDecorations = [
  { name: "Trái tim", symbol: "♥" },
  { name: "Ngôi sao", symbol: "✦" },
  { name: "Hoa", symbol: "✿" },
  { name: "Nơ", symbol: "🎀" },
  { name: "Mặt trăng", symbol: "☾" },
  { name: "Đám mây", symbol: "☁" },
  { name: "Kim cương", symbol: "✧" },
  { name: "Lấp lánh", symbol: "✷" },
  { name: "Bướm", symbol: "🦋" },
  { name: "Gấu", symbol: "🐻" },
  { name: "Thỏ", symbol: "🐰" },
  { name: "Mèo", symbol: "🐱" },
  { name: "Cầu vồng", symbol: "🌈" },
  { name: "Dâu tây", symbol: "🍓" },
  { name: "Hoa anh đào", symbol: "🌸" },
  { name: "Ngôi sao vàng", symbol: "⭐" },
];

const cardEffects = [
  { id: "none", name: "Mặc định" },
  { id: "glow", name: "Phát sáng ✨" },
  { id: "sparkle", name: "Lấp lánh ✦" },
];

const sparkleStars = [
  { x: 7, y: 13, size: 15, delay: "0s", duration: "2.8s", symbol: "✦" },
  { x: 24, y: 5, size: 11, delay: "1.3s", duration: "3.7s", symbol: "✧" },
  { x: 48, y: 4, size: 17, delay: "0.6s", duration: "3.1s", symbol: "✦" },
  { x: 76, y: 6, size: 12, delay: "2.2s", duration: "2.9s", symbol: "✧" },
  { x: 94, y: 19, size: 16, delay: "0.9s", duration: "3.5s", symbol: "✦" },
  { x: 97, y: 48, size: 12, delay: "2.8s", duration: "3.2s", symbol: "✧" },
  { x: 93, y: 83, size: 15, delay: "1.6s", duration: "2.7s", symbol: "✦" },
  { x: 72, y: 96, size: 11, delay: "0.4s", duration: "3.8s", symbol: "✧" },
  { x: 46, y: 96, size: 16, delay: "2.5s", duration: "3.3s", symbol: "✦" },
  { x: 17, y: 94, size: 13, delay: "1.1s", duration: "2.9s", symbol: "✧" },
  { x: 4, y: 72, size: 16, delay: "2.1s", duration: "3.6s", symbol: "✦" },
  { x: 3, y: 38, size: 12, delay: "0.8s", duration: "3.4s", symbol: "✧" },
];

export function AccountCard({
                              account,
                              selected,
                              onSelect,
                            }: {
  account: Account;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [customizing, setCustomizing] = useState(false);

  const [theme, setTheme] = useState("pink");
  const [effect, setEffect] = useState("glow");
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const cardRef = useRef<HTMLElement>(null);
  const draggingId = useRef<string | null>(null);

  const storageKey = `vnb-card-${account.accountNumber}`;

  // Đọc cấu hình đã lưu
  useEffect(() => {
    setReady(false);

    try {
      const saved = localStorage.getItem(storageKey);

      if (saved) {
        const config = JSON.parse(saved);

        setTheme(
            cardThemes.some((t) => t.id === config.theme)
                ? config.theme
                : "pink",
        );

        setEffect(
            cardEffects.some((e) => e.id === config.effect)
                ? config.effect
                : "glow",
        );

        if (Array.isArray(config.stickers)) {
          setStickers(
              config.stickers.filter(
                  (s: Sticker) =>
                      typeof s.id === "string" &&
                      typeof s.symbol === "string" &&
                      typeof s.x === "number" &&
                      typeof s.y === "number",
              ),
          );
        } else {
          setStickers([]);
        }
      } else {
        setTheme("pink");
        setEffect("glow");
        setStickers([]);
      }
    } catch {
      setTheme("pink");
      setEffect("glow");
      setStickers([]);
    }

    setSelectedSticker(null);
    setReady(true);
  }, [storageKey]);

  // Lưu cấu hình riêng theo tài khoản
  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(
          storageKey,
          JSON.stringify({ theme, effect, stickers }),
      );
    } catch {
      // Bỏ qua nếu trình duyệt không cho phép lưu.
    }
  }, [ready, storageKey, theme, effect, stickers]);

  const currentTheme =
      cardThemes.find((t) => t.id === theme) ?? cardThemes[0];

  const effectClass =
      effect === "glow"
          ? "card-effect-glow"
          : effect === "sparkle"
              ? "card-effect-sparkle"
              : "";

  // Thêm phụ kiện mới
  const addSticker = (item: (typeof cardDecorations)[number]) => {
    const newSticker: Sticker = {
      id: `${Date.now()}-${Math.random()}`,
      symbol: item.symbol,
      name: item.name,
      x: 65 + Math.random() * 15,
      y: 25 + Math.random() * 45,
      size: 25,
      rotation: Math.floor(Math.random() * 31) - 15,
    };

    setStickers((previous) => [...previous, newSticker]);
    setSelectedSticker(newSticker.id);
  };

  // Di chuyển phụ kiện bằng thao tác kéo
  const moveSticker = (
      e: React.PointerEvent<HTMLButtonElement>,
      stickerId: string,
  ) => {
    if (draggingId.current !== stickerId || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();

    const x = Math.max(
        4,
        Math.min(96, ((e.clientX - rect.left) / rect.width) * 100),
    );

    const y = Math.max(
        5,
        Math.min(95, ((e.clientY - rect.top) / rect.height) * 100),
    );

    setStickers((previous) =>
        previous.map((sticker) =>
            sticker.id === stickerId ? { ...sticker, x, y } : sticker,
        ),
    );
  };

  const updateSelectedSticker = (changes: Partial<Sticker>) => {
    if (!selectedSticker) return;

    setStickers((previous) =>
        previous.map((sticker) =>
            sticker.id === selectedSticker
                ? { ...sticker, ...changes }
                : sticker,
        ),
    );
  };

  const removeSelectedSticker = () => {
    if (!selectedSticker) return;

    setStickers((previous) =>
        previous.filter((sticker) => sticker.id !== selectedSticker),
    );

    setSelectedSticker(null);
  };

  const selectedStickerData =
      stickers.find((s) => s.id === selectedSticker) ?? null;

  return (
      <div className={`relative w-full ${customizing ? "z-30" : ""}`}>
        <article
            ref={cardRef}
            className={`relative w-full overflow-hidden rounded-2xl p-4 sm:p-5 transition-all duration-300 ${effectClass} ${
                selected
                    ? "ring-2 ring-jade ring-offset-2 ring-offset-paper"
                    : ""
            }`}
            style={{
              background: currentTheme.gradient,
              color: "#ffffff",
              boxShadow:
                  effect === "glow"
                      ? "0 0 24px rgba(220, 150, 220, 0.4), 0 12px 28px rgba(60, 40, 80, 0.18)"
                      : "0 12px 28px rgba(60, 40, 80, 0.16)",
            }}
        >
          {/* Họa tiết nền */}
          <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-12 size-44 rounded-full border border-white/20"
          />

          <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-3 -top-7 size-32 rounded-full border border-white/20"
          />

          <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-8 size-40 rounded-full border border-white/15"
          />

          {/* Hiệu ứng sao lấp lánh dọc theo viền thẻ */}
          {effect === "sparkle" && (
              <div
                  aria-hidden="true"
                  className="card-sparkle-overlay pointer-events-none absolute inset-0 z-10"
              >
                {sparkleStars.map((star, index) => (
                    <span
                        key={index}
                        className="card-sparkle-star"
                        style={{
                          left: `${star.x}%`,
                          top: `${star.y}%`,
                          fontSize: `${star.size}px`,
                          animationDelay: star.delay,
                          animationDuration: star.duration,
                        }}
                    >
                {star.symbol}
              </span>
                ))}
              </div>
          )}

          {/* Các phụ kiện được kéo thả tự do */}
          {stickers.map((sticker) => (
              <button
                  key={sticker.id}
                  type="button"
                  aria-label={`Di chuyển ${sticker.name}`}
                  title={`${sticker.name} - kéo để di chuyển`}
                  onClick={() => setSelectedSticker(sticker.id)}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    setSelectedSticker(sticker.id);
                    draggingId.current = sticker.id;
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => moveSticker(e, sticker.id)}
                  onPointerUp={(e) => {
                    draggingId.current = null;
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                  }}
                  onPointerCancel={() => {
                    draggingId.current = null;
                  }}
                  className={`absolute z-30 grid -translate-x-1/2 -translate-y-1/2 cursor-grab place-items-center rounded-lg transition ${
                      selectedSticker === sticker.id
                          ? "ring-2 ring-white ring-offset-2 ring-offset-transparent"
                          : "hover:scale-110"
                  }`}
                  style={{
                    left: `${sticker.x}%`,
                    top: `${sticker.y}%`,
                    fontSize: `${sticker.size}px`,
                    transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
                    touchAction: "none",
                    lineHeight: 1,
                    padding: "3px",
                  }}
              >
                {sticker.symbol}
              </button>
          ))}

          {/* Nút chọn tài khoản */}
          {onSelect && (
              <button
                  type="button"
                  onClick={onSelect}
                  className="absolute inset-0 z-10 cursor-pointer"
                  aria-label={`Chọn tài khoản ${account.accountNumber}`}
              >
                <span className="sr-only">Chọn</span>
              </button>
          )}

          {/* Nội dung thẻ */}
          <div className="relative z-20 pointer-events-none">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium tracking-widest text-white/75">
                  VNB BANK
                </p>

                <p className="mt-1 text-xs text-white/85">
                  Tài khoản thanh toán
                </p>

                {/* Số tài khoản */}
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <p className="num text-base font-semibold tracking-wider sm:text-lg">
                    {accountNo(account.accountNumber)}
                  </p>

                  <button
                      type="button"
                      className="pointer-events-auto rounded-md bg-white/15 px-2 py-1 text-xs font-semibold text-white ring-1 ring-white/30 hover:bg-white/25"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(account.accountNumber);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 1500);
                        } catch {
                          setCopied(false);
                        }
                      }}
                  >
                    {copied ? "Đã chép ✓" : "Chép số"}
                  </button>
                </div>

                {/* Tên chủ tài khoản */}
                <div className="mt-3">
                  <p className="text-[9px] font-medium tracking-[0.2em] text-white/65">
                    CHỦ TÀI KHOẢN
                  </p>

                  <p className="mt-1 max-w-full truncate text-sm font-bold uppercase tracking-wider text-white drop-shadow-sm sm:text-base">
                    {account.customerFullName || "Chưa cập nhật"}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-2">
                <div className="rounded-lg border border-white/40 bg-white/20 px-2.5 py-1 text-xs font-bold tracking-widest">
                  DEBIT
                </div>

                {account.status !== "ACTIVE" && (
                    <StatusBadge status={account.status} />
                )}
              </div>
            </div>

            {/* Số dư */}
            <div className="mt-4">
              <p className="text-sm text-white/75">Số dư khả dụng</p>
              <p className="num mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                {money(account.balance)}
              </p>
            </div>

            {/* Hạn mức giao dịch */}
            <div className="mt-3">
              <LimitBar
                  spent={account.spentToday}
                  limit={account.dailyLimit}
                  light
              />
            </div>

            {/* Footer */}
            <div className="mt-3 flex items-end justify-between gap-2">
              <div>
                <p className="text-[10px] tracking-widest text-white/65">
                  PERSONAL BANKING
                </p>
                <p className="mt-1 text-xs font-semibold tracking-wider">
                  VNB MEMBER
                </p>
              </div>

              <div className="pointer-events-auto">
                <button
                    type="button"
                    onClick={() => setCustomizing((v) => !v)}
                    className="rounded-lg border border-white/40 bg-white/20 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-white/30"
                >
                  {customizing ? "Đóng ✕" : "✦ Customize"}
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Bảng Customize có thanh cuộn */}
        {customizing && (
            <section className="absolute left-0 top-full z-50 mt-3 max-h-[420px] w-full overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-4 shadow-xl md:left-full md:top-0 md:ml-4 md:mt-0 md:w-72">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-ink">✨ Trang trí thẻ</h3>
                  <p className="mt-1 text-xs text-muted">
                    Tự do sáng tạo chiếc thẻ của bạn.
                  </p>
                </div>
                <span className="text-xl">💗</span>
              </div>

              {/* Màu thẻ */}
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold text-ink">Màu sắc</p>

                <div className="grid grid-cols-4 gap-2">
                  {cardThemes.map((item) => (
                      <button
                          key={item.id}
                          type="button"
                          onClick={() => setTheme(item.id)}
                          className={`rounded-lg border-2 p-1 transition hover:-translate-y-0.5 ${
                              theme === item.id
                                  ? "border-jade shadow-sm"
                                  : "border-transparent"
                          }`}
                          title={item.name}
                          aria-pressed={theme === item.id}
                      >
                  <span
                      className="block h-7 rounded-md"
                      style={{ background: item.gradient }}
                  />
                        <span className="mt-1 block truncate text-[9px] font-medium text-ink">
                    {item.name}
                  </span>
                      </button>
                  ))}
                </div>
              </div>

              {/* Hiệu ứng */}
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold text-ink">Hiệu ứng</p>

                <div className="grid grid-cols-2 gap-2">
                  {cardEffects.map((item) => (
                      <button
                          key={item.id}
                          type="button"
                          onClick={() => setEffect(item.id)}
                          className={`rounded-lg border px-2 py-2 text-xs transition ${
                              effect === item.id
                                  ? "border-jade bg-jade-soft text-jade-strong"
                                  : "border-line bg-surface text-ink hover:bg-sunken"
                          }`}
                          aria-pressed={effect === item.id}
                      >
                        {item.name}
                      </button>
                  ))}
                </div>
              </div>

              {/* Thêm nhiều phụ kiện */}
              <div className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">Thêm phụ kiện</p>
                  <span className="text-[10px] text-muted">
                {stickers.length} món
              </span>
                </div>

                <div className="mt-2 grid grid-cols-4 gap-2">
                  {cardDecorations.map((item) => (
                      <button
                          key={item.name}
                          type="button"
                          onClick={() => addSticker(item)}
                          className="flex flex-col items-center justify-center gap-1 rounded-lg border border-line bg-surface py-2 transition hover:border-jade hover:bg-jade-soft"
                          title={`Thêm ${item.name}`}
                      >
                        <span className="text-xl">{item.symbol}</span>
                        <span className="text-[9px] text-muted">{item.name}</span>
                      </button>
                  ))}
                </div>
              </div>

              {/* Chỉnh sửa phụ kiện đang chọn */}
              {selectedStickerData && (
                  <div className="mt-4 rounded-xl border border-jade/30 bg-jade-soft/40 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">
                        {selectedStickerData.symbol} {selectedStickerData.name}
                      </p>

                      <button
                          type="button"
                          onClick={removeSelectedSticker}
                          className="text-xs font-semibold text-out hover:underline"
                      >
                        Xóa
                      </button>
                    </div>

                    <p className="mt-1 text-[10px] text-muted">
                      Kéo phụ kiện trực tiếp trên thẻ để di chuyển.
                    </p>

                    <div className="mt-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs text-ink">Kích thước</label>
                        <span className="text-xs text-muted">
                    {selectedStickerData.size}px
                  </span>
                      </div>

                      <input
                          type="range"
                          min="14"
                          max="52"
                          value={selectedStickerData.size}
                          onChange={(e) =>
                              updateSelectedSticker({ size: Number(e.target.value) })
                          }
                          className="mt-2 w-full accent-[var(--jade)]"
                      />
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs text-ink">Xoay phụ kiện</label>
                        <span className="text-xs text-muted">
                    {selectedStickerData.rotation}°
                  </span>
                      </div>

                      <input
                          type="range"
                          min="-180"
                          max="180"
                          value={selectedStickerData.rotation}
                          onChange={(e) =>
                              updateSelectedSticker({
                                rotation: Number(e.target.value),
                              })
                          }
                          className="mt-2 w-full accent-[var(--jade)]"
                      />
                    </div>
                  </div>
              )}

              {/* Danh sách phụ kiện */}
              {stickers.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold text-ink">
                      Phụ kiện trên thẻ
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {stickers.map((sticker) => (
                          <button
                              key={sticker.id}
                              type="button"
                              onClick={() => setSelectedSticker(sticker.id)}
                              className={`rounded-lg border px-2 py-1 text-sm ${
                                  selectedSticker === sticker.id
                                      ? "border-jade bg-jade-soft"
                                      : "border-line bg-surface"
                              }`}
                              title={`Chọn ${sticker.name}`}
                          >
                            {sticker.symbol}
                          </button>
                      ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                          setStickers([]);
                          setSelectedSticker(null);
                        }}
                        className="mt-3 text-xs font-semibold text-out hover:underline"
                    >
                      Xóa tất cả phụ kiện
                    </button>
                  </div>
              )}

              <p className="mt-4 text-[10px] text-muted">
                ✓ Cấu hình được lưu riêng cho từng tài khoản trên thiết bị này.
              </p>
            </section>
        )}
      </div>
  );
}

export function TransactionRows({
                                  items,
                                  showAccount,
                                }: {
  items: Transaction[];
  showAccount?: boolean;
}) {
  return (
      <ul className="divide-y divide-line">
        {items.map((t) => (
            <li
                key={t.transactionId + t.direction}
                className="flex items-start justify-between gap-4 px-4 py-3.5 sm:px-5"
            >
              <div className="flex min-w-0 gap-3">
            <span
                aria-hidden
                className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full text-base font-bold ${
                    t.direction === "IN"
                        ? "bg-jade-soft text-in"
                        : "bg-danger-soft text-out"
                }`}
            >
              {t.direction === "IN" ? "↓" : "↑"}
            </span>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {t.description || transactionTypeLabel[t.type]}
                  </p>

                  <p className="mt-0.5 text-xs text-muted">
                    {dateTime(t.transactionDate)}

                    {t.receiverNumber && (
                        <>
                          {" "}
                          · {t.direction === "IN" ? "Từ" : "Đến"}{" "}
                          <span className="num">{accountNo(t.receiverNumber)}</span>
                        </>
                    )}

                    {showAccount && (
                        <>
                          {" "}
                          · TK{" "}
                          <span className="num">{accountNo(t.accountNumber)}</span>
                        </>
                    )}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <Money value={t.amount} direction={t.direction} />

                {t.balanceAfter !== null && (
                    <p className="num mt-0.5 text-xs text-muted">
                      Số dư {money(t.balanceAfter)}
                    </p>
                )}
              </div>
            </li>
        ))}
      </ul>
  );
}

export function AccountPicker({
                                accounts,
                                value,
                                onChange,
                                id,
                              }: {
  accounts: Account[];
  value: string;
  onChange: (v: string) => void;
  id?: string;
}) {
  return (
      <select
          id={id}
          className="input num"
          value={value}
          onChange={(e) => onChange(e.target.value)}
      >
        {accounts.map((a) => (
            <option key={a.accountNumber} value={a.accountNumber}>
              {accountNo(a.accountNumber)} · {money(a.balance)}
              {a.status !== "ACTIVE" ? " (không hoạt động)" : ""}
            </option>
        ))}
      </select>
  );
}
