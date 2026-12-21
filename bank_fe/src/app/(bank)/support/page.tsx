"use client";

// Trợ lý AI: hiện chỉ có giao diện. Chưa gọi API, câu trả lời là câu soạn sẵn.
// Khi làm thật: gửi tin nhắn tới backend (ví dụ POST /bff/support/chat) rồi hiện câu trả lời của mô hình AI.

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSession } from "@/components/shell";
import { PageTitle, Pill } from "@/components/ui";

type Message = { id: number; from: "user" | "bot"; text: string; at: Date };

const suggestions = [
    "Làm sao chuyển tiền tới ngân hàng khác?",
    "Hạn mức chuyển tiền mỗi ngày là bao nhiêu?",
    "Tôi muốn khoá tài khoản tạm thời",
    "Cách cài thanh toán định kỳ",
];

const comingSoon =
    "Trợ lý AI đang được phát triển và sẽ ra mắt trong phiên bản tới. Hiện tại bạn có thể xem hướng dẫn trong từng mục ở menu bên trái hoặc gọi tổng đài 1900 0000 để được hỗ trợ.";

const time = (d: Date) => d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

export default function SupportPage() {
    const { me } = useSession();
    const [messages, setMessages] = useState<Message[]>([]);
    const [text, setText] = useState("");
    const [typing, setTyping] = useState(false);
    const nextId = useRef(1);
    const listRef = useRef<HTMLDivElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);
    useEffect(() => {
        // Chỉ cuộn khung chat, không kéo cả trang
        const el = listRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, [messages, typing]);

    function send(content: string) {
        const value = content.trim();
        if (!value || typing) return;
        setMessages((m) => [...m, { id: nextId.current++, from: "user", text: value, at: new Date() }]);
        setText("");
        setTyping(true);
        timer.current = setTimeout(() => {
            setMessages((m) => [...m, { id: nextId.current++, from: "bot", text: comingSoon, at: new Date() }]);
            setTyping(false);
        }, 900);
    }

    function onSubmit(e: FormEvent) {
        e.preventDefault();
        send(text);
    }

    const name = me?.fullName?.split(" ").pop() || me?.username || "bạn";

    return (
        <>
            <PageTitle title="Hỗ trợ AI" description="Hỏi đáp nhanh về tài khoản, chuyển tiền và thanh toán." />

            <div
                role="note"
                className="mb-4 flex items-start gap-3 rounded-lg border border-warn/30 bg-warn-soft px-4 py-3 text-sm text-warn"
            >
                <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                    <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
                </svg>
                <p>
                    <b>Tính năng sẽ được phát triển trong tương lai.</b> Đây là bản giao diện để xem trước, trợ lý chưa trả lời theo
                    tài khoản của bạn và không thực hiện giao dịch.
                </p>
            </div>

            <section className="card flex h-[min(640px,calc(100dvh-16rem))] min-h-[420px] flex-col overflow-hidden">
                <header className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="grid size-10 place-items-center rounded-full bg-jade text-sm font-bold text-white dark:text-paper" aria-hidden>
            AI
          </span>
                    <div className="min-w-0 flex-1">
                        <p className="font-semibold">Trợ lý VNB</p>
                        <p className="text-xs text-muted">Bản xem trước</p>
                    </div>
                    <Pill tone="warn">Sắp ra mắt</Pill>
                </header>

                <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto bg-sunken/50 px-4 py-5" aria-live="polite">
                    <Bubble from="bot" at={null}>
                        Xin chào {name}, mình là trợ lý AI của VNB. Sau này mình sẽ giúp bạn tra số dư, giải thích giao dịch và hướng
                        dẫn các thao tác trong ứng dụng. Bạn có thể bấm một câu gợi ý bên dưới để thử.
                    </Bubble>

                    {messages.map((m) => (
                        <Bubble key={m.id} from={m.from} at={m.at}>
                            {m.text}
                        </Bubble>
                    ))}

                    {typing && (
                        <div className="flex items-center gap-1 pl-1" aria-label="Trợ lý đang trả lời">
                            {[0, 150, 300].map((d) => (
                                <span key={d} className="size-2 animate-bounce rounded-full bg-muted/60" style={{ animationDelay: `${d}ms` }} />
                            ))}
                        </div>
                    )}
                </div>

                <div className="border-t border-line bg-surface px-4 pt-3 pb-4">
                    <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
                        {suggestions.map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => send(s)}
                                disabled={typing}
                                className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs font-medium whitespace-nowrap text-ink hover:border-jade hover:text-jade-strong disabled:opacity-50"
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                    <form onSubmit={onSubmit} className="flex gap-2">
                        <label htmlFor="support-input" className="sr-only">
                            Nhập câu hỏi
                        </label>
                        <input
                            id="support-input"
                            className="input"
                            placeholder="Nhập câu hỏi của bạn..."
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            maxLength={500}
                            autoComplete="off"
                        />
                        <button type="submit" className="btn-primary" disabled={!text.trim() || typing}>
                            Gửi
                        </button>
                    </form>
                    <p className="mt-2 text-xs text-muted">Không gửi mật khẩu, mã OTP hay số thẻ cho trợ lý.</p>
                </div>
            </section>
        </>
    );
}

function Bubble({ from, at, children }: { from: "user" | "bot"; at: Date | null; children: React.ReactNode }) {
    const mine = from === "user";
    return (
        <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] sm:max-w-[70%] ${mine ? "text-right" : ""}`}>
                <div
                    className={`inline-block rounded-2xl px-4 py-2.5 text-left text-sm leading-relaxed ${
                        mine ? "rounded-br-md bg-jade text-white dark:text-paper" : "rounded-bl-md border border-line bg-surface text-ink"
                    }`}
                >
                    {children}
                </div>
                {at && <p className="mt-1 px-1 text-[11px] text-muted">{time(at)}</p>}
            </div>
        </div>
    );
}
