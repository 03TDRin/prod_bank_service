
"use client";

import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from "react";
import { useSession } from "@/components/shell";
import { api } from "@/lib/api";

type Message = {
    id: number;
    from: "user" | "bot";
    text: string;
    at: Date;
    skip?: boolean;
};

const HISTORY = 10;

const suggestions = [
    { icon: "💰", text: "Số dư của tôi" },
    { icon: "🧾", text: "Giao dịch gần đây" },
    { icon: "📊", text: "Thống kê tháng này" },
    { icon: "🛡️", text: "Hạn mức còn lại hôm nay" },
    { icon: "🔄", text: "Cách cài thanh toán định kỳ" },
];

const time = (d: Date) =>
    d.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
    });

// AVATAR MÈO - TRỢ LÝ AI
function CatAvatar({
                       size = "normal",
                   }: {
    size?: "small" | "normal" | "large";
}) {
    const dimensions = {
        small: "size-9",
        normal: "size-11",
        large: "size-16 sm:size-20",
    };

    return (
        <div
            className={`${dimensions[size]} relative grid shrink-0 place-items-center rounded-full border-2 border-[#426657] bg-gradient-to-br from-[#DDEBE1] via-[#EAF2E9] to-[#C9DFD0] shadow-md`}
            aria-label="Biểu tượng trợ lý AI"
        >
            <svg viewBox="0 0 100 100" className="h-[88%] w-[88%]" fill="none">
                <path
                    d="M17 42 L14 10 Q13 2 23 9 L40 24"
                    fill="#FDFEFF"
                    stroke="#7899D8"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                />
                <path
                    d="M60 24 L78 9 Q87 2 86 12 L83 44"
                    fill="#FDFEFF"
                    stroke="#7899D8"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                />
                <path d="M20 26 L19 13 L32 26" fill="#F5B9C9" />
                <path d="M68 26 L81 13 L80 28" fill="#F5B9C9" />

                <ellipse
                    cx="50"
                    cy="53"
                    rx="37"
                    ry="34"
                    fill="#FFFEFF"
                    stroke="#7899D8"
                    strokeWidth="3"
                />

                <ellipse cx="27" cy="61" rx="8" ry="5" fill="#F6B9CC" opacity=".75" />
                <ellipse cx="73" cy="61" rx="8" ry="5" fill="#F6B9CC" opacity=".75" />

                <ellipse cx="36" cy="49" rx="3.5" ry="5" fill="#344F87" />
                <ellipse cx="64" cy="49" rx="3.5" ry="5" fill="#344F87" />
                <circle cx="37" cy="47" r="1.3" fill="white" />
                <circle cx="65" cy="47" r="1.3" fill="white" />

                <path d="M46 59 Q50 55 54 59 Q50 65 46 59Z" fill="#E99BAD" />
                <path
                    d="M50 63 Q45 70 40 65 M50 63 Q55 70 60 65"
                    stroke="#526B9B"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                />

                <path
                    d="M14 55 L28 57 M13 64 L27 63 M72 57 L86 55 M73 63 L87 64"
                    stroke="#91A6CC"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />

                <path
                    d="M40 17 L45 10 L50 16 L56 9 L61 19"
                    stroke="#E6B85D"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
}

// AVATAR HUSKY - NGƯỜI DÙNG
function HuskyAvatar() {
    return (
        <div
            className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[#668B76] bg-gradient-to-br from-[#DDEBE1] to-[#AFCDB8] shadow-sm"
            aria-label="Avatar người dùng"
        >
            <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
                {/* Tai husky */}
                <path
                    d="M13 43 L18 7 Q20 0 28 10 L42 29"
                    fill="#737D83"
                    stroke="#4E5B61"
                    strokeWidth="3"
                    strokeLinejoin="round"
                />
                <path
                    d="M58 29 L72 10 Q80 0 82 8 L87 43"
                    fill="#737D83"
                    stroke="#4E5B61"
                    strokeWidth="3"
                    strokeLinejoin="round"
                />

                {/* Lòng tai */}
                <path d="M21 29 L24 12 L36 32" fill="#F3B9B8" />
                <path d="M64 32 L76 12 L79 29" fill="#F3B9B8" />

                {/* Đầu */}
                <ellipse
                    cx="50"
                    cy="55"
                    rx="39"
                    ry="37"
                    fill="#F8F8F4"
                    stroke="#68747A"
                    strokeWidth="3"
                />

                {/* Lông xám trên đỉnh đầu */}
                <path
                    d="M17 48 Q18 18 39 20 Q50 10 61 20 Q82 17 84 48 Q74 38 65 43 Q58 31 50 35 Q42 31 35 43 Q25 38 17 48Z"
                    fill="#737D83"
                />

                {/* Vệt trắng giữa trán */}
                <path
                    d="M45 23 Q50 20 55 23 L58 43 Q54 48 50 48 Q46 48 42 43Z"
                    fill="#FFFFFF"
                />

                {/* Má hồng */}
                <ellipse cx="26" cy="65" rx="8" ry="5" fill="#F4B7BC" opacity=".8" />
                <ellipse cx="74" cy="65" rx="8" ry="5" fill="#F4B7BC" opacity=".8" />

                {/* Mắt */}
                <ellipse cx="36" cy="52" rx="4" ry="5" fill="#303B40" />
                <ellipse cx="64" cy="52" rx="4" ry="5" fill="#303B40" />
                <circle cx="37" cy="50" r="1.5" fill="white" />
                <circle cx="65" cy="50" r="1.5" fill="white" />

                {/* Mõm */}
                <ellipse cx="50" cy="66" rx="16" ry="12" fill="white" />
                <path d="M45 61 Q50 56 55 61 Q50 68 45 61Z" fill="#343B40" />

                {/* Miệng */}
                <path
                    d="M50 67 Q45 74 40 69 M50 67 Q55 74 60 69"
                    stroke="#4C555A"
                    strokeWidth="2"
                    strokeLinecap="round"
                />

                {/* Lưỡi */}
                <path
                    d="M47 72 Q50 70 53 72 L53 79 Q50 83 47 79Z"
                    fill="#ED8D9D"
                />
                <path
                    d="M50 73 L50 78"
                    stroke="#D66F84"
                    strokeWidth="1"
                />
            </svg>
        </div>
    );
}

// ICON BÀN CHÂN MÈO
function Paw({ className = "" }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 40 40"
            fill="currentColor"
            className={className}
            aria-hidden="true"
        >
            <ellipse cx="20" cy="25" rx="10" ry="8" />
            <ellipse
                cx="9"
                cy="14"
                rx="4.5"
                ry="6"
                transform="rotate(-25 9 14)"
            />
            <ellipse cx="19" cy="9" rx="4.5" ry="6" />
            <ellipse
                cx="30"
                cy="14"
                rx="4.5"
                ry="6"
                transform="rotate(25 30 14)"
            />
        </svg>
    );
}

export default function SupportPage() {
    const { me } = useSession();

    const [messages, setMessages] = useState<Message[]>([]);
    const [text, setText] = useState("");
    const [typing, setTyping] = useState(false);

    const nextId = useRef(1);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = listRef.current;

        if (el) {
            el.scrollTo({
                top: el.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messages, typing]);

    async function send(content: string) {
        const value = content.trim();

        if (!value || typing) return;

        const question: Message = {
            id: nextId.current++,
            from: "user",
            text: value,
            at: new Date(),
        };

        const recent = [
            ...messages.filter((m) => !m.skip).slice(-HISTORY),
            question,
        ];

        setMessages((m) => [...m, question]);
        setText("");
        setTyping(true);

        let reply: Pick<Message, "text" | "skip">;

        try {
            const { answer, source } = await api<{
                answer: string;
                source: "DATA" | "GUIDE" | "AI";
            }>("/support/chat", {
                method: "POST",
                body: {
                    messages: recent.map((m) => ({
                        from: m.from,
                        text: m.text,
                    })),
                },
            });

            reply = {
                text: answer,
                skip: source === "DATA",
            };

            // Không gửi dữ liệu tài khoản vào các câu hỏi sau
            if (source === "DATA") {
                setMessages((m) =>
                    m.map((x) =>
                        x.id === question.id
                            ? { ...x, skip: true }
                            : x
                    )
                );
            }
        } catch (e) {
            reply = {
                text:
                    e instanceof Error
                        ? e.message
                        : "Không gửi được câu hỏi, vui lòng thử lại.",
                skip: true,
            };
        }

        setMessages((m) => [
            ...m,
            {
                id: nextId.current++,
                from: "bot",
                at: new Date(),
                ...reply,
            },
        ]);

        setTyping(false);
    }

    function onSubmit(e: FormEvent) {
        e.preventDefault();
        send(text);
    }

    const name =
        me?.fullName?.split(" ").pop() ||
        me?.username ||
        "bạn";

    return (
        <div className="space-y-4">

            {/* BANNER NHỎ GỌN */}
            <section className="relative isolate overflow-hidden rounded-2xl border border-[#426657] bg-gradient-to-r from-[#244B3D] via-[#1D4034] to-[#19382F] px-4 py-3 shadow-sm sm:px-5 sm:py-3.5">

                <Paw className="absolute -right-2 top-1 size-16 rotate-12 text-[#A7C6B2]/10" />
                <Paw className="absolute bottom-1 right-28 size-8 -rotate-12 text-[#A7C6B2]/10" />

                <div className="relative flex items-center gap-3 sm:gap-4">

                    <div className="relative shrink-0">
                        <div className="grid size-16 place-items-center rounded-full bg-[#DDEBE1] shadow-md ring-2 ring-[#A7C6B2]/30 sm:size-20">
                            <CatAvatar size="large" />
                        </div>

                        <span className="absolute -right-1 bottom-0 grid size-5 place-items-center rounded-full border-2 border-[#244B3D] bg-emerald-400 text-[10px] text-white">
                            ♥
                        </span>
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2 className="mb-0.5 text-lg font-bold tracking-tight text-[#E3F1E7] sm:text-xl">
                            Trợ lý AI 🐾
                        </h2>

                        <p className="max-w-xl text-[11px] leading-4 text-[#B6D0C1] sm:text-xs sm:leading-5">
                            Đồng hành cùng bạn trong việc tra cứu tài khoản,
                            giao dịch, hạn mức và các dịch vụ ngân hàng.
                        </p>

                        <div className="mt-2 flex flex-wrap gap-1.5">
                            <span className="rounded-full border border-[#668B76]/40 bg-[#315746] px-2 py-0.5 text-[10px] font-medium text-[#D6E9DB]">
                                🐱 Thân thiện
                            </span>

                            <span className="rounded-full border border-[#668B76]/40 bg-[#315746] px-2 py-0.5 text-[10px] font-medium text-[#D6E9DB]">
                                ✨ Thông minh
                            </span>

                            <span className="rounded-full border border-[#668B76]/40 bg-[#315746] px-2 py-0.5 text-[10px] font-medium text-[#D6E9DB]">
                                🟢 Đang hoạt động
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* LƯU Ý */}
            <div className="flex items-start gap-3 rounded-xl border border-[#76613B]/50 bg-[#352F20] px-4 py-2.5 text-sm text-[#E9D9AC]">
                <span className="text-base">💡</span>

                <p className="text-xs leading-5">
                    <b>Một lưu ý nhỏ:</b> Trợ lý AI chỉ hỗ trợ tra cứu
                    và hướng dẫn, không trực tiếp thực hiện giao dịch.
                    Một số câu trả lời do AI tạo có thể chưa chính xác.
                </p>
            </div>

            {/* KHUNG CHAT */}
            <section className="flex h-[min(680px,calc(100dvh-13rem))] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-[#315347] bg-[#102A24] shadow-[0_8px_35px_rgba(0,0,0,0.16)]">

                {/* HEADER */}
                <header className="flex items-center gap-3 border-b border-[#315347] bg-gradient-to-r from-[#183B32] to-[#20483A] px-4 py-3 sm:px-5">

                    <CatAvatar size="normal" />

                    <div className="min-w-0 flex-1">
                        <p className="font-bold text-[#E3F1E7]">
                            Trợ lý AI 🐾
                        </p>

                        <p className="text-xs text-[#A9C4B5]">
                            Hỗ trợ khách hàng BankService
                        </p>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                        <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
                        Online
                    </div>
                </header>

                {/* NỘI DUNG HỘI THOẠI */}
                <div
                    ref={listRef}
                    className="flex-1 space-y-5 overflow-y-auto bg-[#102A24] px-3 py-5 sm:px-6"
                    aria-live="polite"
                >

                    {/* LỜI CHÀO */}
                    <div className="flex items-end gap-2">
                        <CatAvatar size="small" />

                        <div className="max-w-[85%] sm:max-w-[75%]">
                            <div className="rounded-2xl rounded-bl-sm border border-[#315347] bg-[#1B4035] px-4 py-3 text-sm leading-6 text-[#E1EEE5] shadow-sm">

                                <p className="mb-1 font-bold text-[#B6D8BF]">
                                    Xin chào {name}! 💚
                                </p>

                                Mình là Trợ lý AI của BankService.
                                Mình có thể giúp bạn tra cứu số dư,
                                giao dịch, hạn mức và hướng dẫn sử dụng
                                các dịch vụ ngân hàng.

                                <br />

                                Bạn cần hỗ trợ gì hôm nay nào? 🐾
                            </div>

                            <p className="mt-1 px-1 text-[11px] text-[#89A99A]">
                                Trợ lý AI
                            </p>
                        </div>
                    </div>

                    {/* TIN NHẮN */}
                    {messages.map((m) => (
                        <Bubble
                            key={m.id}
                            from={m.from}
                            at={m.at}
                        >
                            <span className="whitespace-pre-line">
                                {m.text}
                            </span>
                        </Bubble>
                    ))}

                    {/* ĐANG XỬ LÝ */}
                    {typing && (
                        <div
                            className="flex items-end gap-2"
                            aria-label="Trợ lý AI đang trả lời"
                        >
                            <CatAvatar size="small" />

                            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#315347] bg-[#1B4035] px-5 py-4 shadow-sm">

                                <Paw className="size-4 animate-bounce text-[#83B99A]" />

                                <Paw className="size-4 animate-bounce text-[#A2CFAD] [animation-delay:150ms]" />

                                <Paw className="size-4 animate-bounce text-[#B6D8BF] [animation-delay:300ms]" />

                                <span className="ml-1 text-xs text-[#A9C4B5]">
                                    Đang xử lý câu hỏi...
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* GỢI Ý VÀ Ô NHẬP */}
                <div className="border-t border-[#315347] bg-[#183B32] px-3 pb-4 pt-3 sm:px-5">

                    <div className="mb-3 flex items-center gap-2">
                        <span className="text-sm">🐾</span>

                        <p className="text-xs font-bold text-[#C4DDCA]">
                            Gợi ý câu hỏi
                        </p>
                    </div>

                    <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
                        {suggestions.map((s) => (
                            <button
                                key={s.text}
                                type="button"
                                onClick={() => send(s.text)}
                                disabled={typing}
                                className="flex shrink-0 items-center gap-2 rounded-xl border border-[#426657] bg-[#244B3D] px-3 py-2 text-xs font-medium text-[#D2E6D7] transition hover:border-[#80AE8D] hover:bg-[#315B47] hover:text-white disabled:opacity-40"
                            >
                                <span>{s.icon}</span>
                                {s.text}
                            </button>
                        ))}
                    </div>

                    {/* FORM NHẬP */}
                    <form
                        onSubmit={onSubmit}
                        className="flex items-center gap-2 rounded-full border-2 border-[#426657] bg-[#102A24] p-1.5 pl-4 transition focus-within:border-[#80AE8D] focus-within:shadow-[0_0_0_3px_rgba(128,174,141,0.12)]"
                    >
                        <span className="text-xl">🐱</span>

                        <label
                            htmlFor="support-input"
                            className="sr-only"
                        >
                            Nhập câu hỏi
                        </label>

                        <input
                            id="support-input"
                            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#E3F1E7] outline-none placeholder:text-[#89A99A]"
                            placeholder="Nhập câu hỏi của bạn..."
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            maxLength={500}
                            autoComplete="off"
                            disabled={typing}
                        />

                        <button
                            type="submit"
                            disabled={!text.trim() || typing}
                            aria-label="Gửi tin nhắn"
                            className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#3E8060] to-[#28634D] text-white shadow-md transition hover:scale-105 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="size-5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M22 2 11 13" />
                                <path d="m22 2-7 20-4-9-9-4Z" />
                            </svg>
                        </button>
                    </form>

                    <p className="mt-2 text-center text-[11px] text-[#89A99A]">
                        💚 Không gửi mật khẩu, mã OTP hay số thẻ cho trợ lý.
                    </p>
                </div>
            </section>
        </div>
    );
}

// COMPONENT BONG BÓNG CHAT
function Bubble({
                    from,
                    at,
                    children,
                }: {
    from: "user" | "bot";
    at: Date;
    children: ReactNode;
}) {
    const mine = from === "user";

    return (
        <div
            className={`flex items-end gap-2 ${
                mine ? "justify-end" : "justify-start"
            }`}
        >
            {!mine && <CatAvatar size="small" />}

            <div
                className={`max-w-[85%] sm:max-w-[72%] ${
                    mine ? "text-right" : ""
                }`}
            >
                <div
                    className={`inline-block rounded-2xl px-4 py-3 text-left text-sm leading-6 break-words shadow-sm ${
                        mine
                            ? "rounded-br-sm border border-[#4A8668] bg-[#28634D] text-white"
                            : "rounded-bl-sm border border-[#315347] bg-[#1B4035] text-[#E1EEE5]"
                    }`}
                >
                    {children}
                </div>

                <p className="mt-1 px-1 text-[10px] text-[#89A99A]">
                    {time(at)} {mine ? "· Bạn" : "· Trợ lý AI"}
                </p>
            </div>

            {/* HUSKY CHỈ HIỂN THỊ CHO NGƯỜI DÙNG */}
            {mine && (
                <div className="mb-5">
                    <HuskyAvatar />
                </div>
            )}
        </div>
    );
}
