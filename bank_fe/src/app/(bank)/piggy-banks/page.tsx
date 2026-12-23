
"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { AccountPicker } from "@/components/bank";
import { useSession } from "@/components/shell";
import {
    Empty,
    ErrorBox,
    Field,
    Loading,
    MoneyInput,
    PageTitle,
    Pill,
} from "@/components/ui";
import { api, useApi, useSubmit } from "@/lib/api";
import { dateTime, money } from "@/lib/format";
import type {
    PiggyBank,
    PiggyBankCreateRequest,
} from "@/lib/types";

export default function PiggyBanksPage() {
    const { me, refresh } = useSession();
    const accounts = me?.accounts ?? [];

    const [accountNumber, setAccountNumber] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [targetAmount, setTargetAmount] = useState<number | "">("");
    const [priority, setPriority] = useState(1);
    const [deadline, setDeadline] = useState("");
    const [showCreated, setShowCreated] = useState(false);

    const create = useSubmit();

    const {
        data: piggyBanks,
        error,
        loading,
        reload,
    } = useApi<PiggyBank[]>(
        () => api<PiggyBank[]>("/piggy-banks"),
        [],
    );

    useEffect(() => {
        if (!accountNumber && accounts.length > 0) {
            const active = accounts.find((a) => a.status === "ACTIVE");
            setAccountNumber((active ?? accounts[0]).accountNumber);
        }
    }, [accounts, accountNumber]);

    async function handleCreate(e: FormEvent) {
        e.preventDefault();

        if (!accountNumber) {
            create.setError("Vui lòng chọn tài khoản nguồn.");
            return;
        }

        const body: PiggyBankCreateRequest = {
            name: name.trim(),
            description: description.trim(),
            targetAmount: Number(targetAmount),
            priority,
            deadline,
            accountNumber,
        };

        const result = await create.run(() =>
            api<PiggyBank>("/piggy-banks", {
                method: "POST",
                body,
            }),
        );

        if (result) {
            setShowCreated(true);

            setName("");
            setDescription("");
            setTargetAmount("");
            setPriority(1);
            setDeadline("");

            await reload();
            await refresh();
        }
    }

    if (!me) return <Loading />;

    return (
        <div>
            <PageTitle
                title="Heo đất tiết kiệm"
                description="Tạo các mục tiêu tiết kiệm riêng và theo dõi tiến độ của bạn."
            />

            {/* Thông báo tạo heo đất thành công */}
            {showCreated && (
                <div className="mb-5 flex items-center gap-4 overflow-hidden rounded-2xl border border-pink-200 bg-pink-50 p-4">
                    <div className="shrink-0 text-5xl animate-bounce">
                        🐷
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="font-bold text-pink-700">
                            Heo đất mới đã ra đời!
                        </p>
                        <p className="text-sm text-pink-600">
                            Chúc bạn sớm hoàn thành mục tiêu tiết kiệm nhé!
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowCreated(false)}
                        className="text-pink-500 hover:text-pink-700"
                    >
                        ✕
                    </button>
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
                {/* DANH SÁCH HEO ĐẤT */}
                <section>
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="font-bold">
                            Các mục tiêu của tôi
                        </h2>

                        <Pill>
                            {piggyBanks?.length ?? 0} heo đất
                        </Pill>
                    </div>

                    {loading ? (
                        <Loading />
                    ) : error ? (
                        <div className="card p-4">
                            <ErrorBox
                                message={error}
                                onRetry={reload}
                            />
                        </div>
                    ) : !piggyBanks?.length ? (
                        <div className="card">
                            <Empty title="Bạn chưa có heo đất nào">
                                Tạo heo đất đầu tiên để bắt đầu tiết kiệm
                                cho mục tiêu của mình nhé.
                            </Empty>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {piggyBanks.map((piggy) => (
                                <PiggyBankCard
                                    key={piggy.id}
                                    piggy={piggy}
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* FORM TẠO HEO ĐẤT */}
                <section className="card h-fit p-5">
                    <div className="mb-4 flex items-center gap-3">
                        <span className="text-4xl">🐷</span>

                        <div>
                            <h2 className="text-lg font-bold">
                                Tạo heo đất mới
                            </h2>
                            <p className="text-sm text-muted">
                                Bắt đầu một mục tiêu tiết kiệm mới.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={handleCreate}
                        className="space-y-4"
                    >
                        <Field label="Tên mục tiêu">
                            <input
                                className="input"
                                required
                                maxLength={100}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Ví dụ: Mua laptop mới"
                            />
                        </Field>

                        <Field label="Mô tả">
                            <textarea
                                className="input min-h-20"
                                maxLength={255}
                                value={description}
                                onChange={(e) =>
                                    setDescription(e.target.value)
                                }
                                placeholder="Mục tiêu tiết kiệm của bạn..."
                            />
                        </Field>

                        <Field label="Số tiền mục tiêu">
                            <MoneyInput
                                required
                                value={targetAmount}
                                onChange={setTargetAmount}
                                placeholder="Nhập số tiền"
                            />
                        </Field>

                        <Field label="Tài khoản liên kết">
                            <AccountPicker
                                accounts={accounts}
                                value={accountNumber}
                                onChange={setAccountNumber}
                            />
                        </Field>

                        <Field
                            label="Mức độ ưu tiên"
                            hint="Số càng nhỏ thì mức độ ưu tiên càng cao."
                        >
                            <select
                                className="input"
                                value={priority}
                                onChange={(e) =>
                                    setPriority(Number(e.target.value))
                                }
                            >
                                <option value={1}>1 - Rất ưu tiên</option>
                                <option value={2}>2 - Ưu tiên cao</option>
                                <option value={3}>3 - Bình thường</option>
                                <option value={4}>4 - Ưu tiên thấp</option>
                                <option value={5}>5 - Chưa cấp thiết</option>
                            </select>
                        </Field>

                        <Field label="Ngày dự kiến hoàn thành">
                            <input
                                className="input"
                                type="date"
                                required
                                min={new Date().toISOString().slice(0, 10)}
                                value={deadline}
                                onChange={(e) =>
                                    setDeadline(e.target.value)
                                }
                            />
                        </Field>

                        <ErrorBox message={create.error} />

                        <button
                            className="btn-primary w-full"
                            disabled={
                                create.busy ||
                                !name.trim() ||
                                !targetAmount ||
                                targetAmount <= 0 ||
                                !deadline ||
                                !accountNumber
                            }
                        >
                            {create.busy
                                ? "Đang tạo..."
                                : "🐷 Tạo heo đất"}
                        </button>
                    </form>
                </section>
            </div>
        </div>
    );
}


/* =========================================
   THẺ HEO ĐẤT
========================================= */

function PiggyBankCard({
                           piggy,
                       }: {
    piggy: PiggyBank;
}) {
    const status =
        piggy.status === "COMPLETED"
            ? { label: "Đã hoàn thành", tone: "good" as const }
            : piggy.status === "CLOSED"
                ? { label: "Đã đóng", tone: "neutral" as const }
                : { label: "Đang tiết kiệm", tone: "warn" as const };

    const progress = Math.min(
        100,
        Math.max(0, Number(piggy.progressPercentage) || 0),
    );

    const completed = piggy.status === "COMPLETED";

    return (
        <Link
            href={`/piggy-banks/${piggy.id}`}
            className="card block p-5 transition-all duration-300 hover:border-pink-300 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
        >
            {/* TÊN VÀ HÌNH HEO */}
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold">
                        {piggy.name}
                    </h3>

                    <p className="mt-1 text-sm text-muted">
                        {piggy.description || "Chưa có mô tả"}
                    </p>
                </div>

                <div className="flex shrink-0 flex-col items-center">
                    <span className="inline-block text-4xl transition-transform duration-300 hover:scale-125 hover:-rotate-12">
                        {completed ? "🐷👑" : "🐷"}
                    </span>

                    <span className="mt-1 text-[10px] font-medium text-pink-500">
                        {completed ? "Heo chiến thắng" : "Heo tiết kiệm"}
                    </span>
                </div>

                <Pill tone={status.tone}>
                    {status.label}
                </Pill>
            </div>

            {/* SỐ TIỀN */}
            <div className="mt-5 flex items-end justify-between gap-3">
                <div>
                    <p className="text-xs text-muted">
                        Đã tiết kiệm
                    </p>

                    <p className="num text-xl font-bold">
                        {money(piggy.currentAmount)}
                    </p>
                </div>

                <div className="text-right">
                    <p className="text-xs text-muted">
                        Mục tiêu
                    </p>

                    <p className="num font-semibold">
                        {money(piggy.targetAmount)}
                    </p>
                </div>
            </div>

            {/* THANH TIẾN ĐỘ VÀ HEO DI CHUYỂN */}
            <div className="mt-5">
                <div className="relative h-9">
                    {/* Thanh nền */}
                    <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 overflow-hidden rounded-full bg-pink-100">
                        {/* Phần tiến độ */}
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-pink-300 to-pink-500 transition-all duration-1000 ease-out"
                            style={{
                                width: `${progress}%`,
                            }}
                        />
                    </div>

                    {/* Heo nằm chính xác tại đầu thanh tiến độ */}
                    <div
                        className="absolute top-1/2 z-10 transition-all duration-1000 ease-out"
                        style={{
                            left: `${progress}%`,
                            transform: "translate(-50%, -50%)",
                        }}
                    >
                        <span className="inline-block text-2xl drop-shadow-sm animate-bounce">
                            {completed ? "🐷👑" : "🐷"}
                        </span>
                    </div>
                </div>

                <div className="mt-1 flex justify-between text-xs">
                    <span className="text-muted">
                        Tiến độ tiết kiệm
                    </span>

                    <span className="num font-bold text-pink-600">
                        {progress.toFixed(1)}%
                    </span>
                </div>
            </div>

            {/* THÔNG TIN MỤC TIÊU */}
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 text-sm">
                <div>
                    <p className="text-xs text-muted">
                        Ưu tiên
                    </p>

                    <p className="font-medium">
                        Mức {piggy.priority}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-muted">
                        Ngày mục tiêu
                    </p>

                    <p className="font-medium">
                        {dateTime(piggy.deadline)}
                    </p>
                </div>
            </div>

            <p className="mt-4 text-sm font-semibold text-jade">
                Xem chi tiết và quản lý tiết kiệm →
            </p>
        </Link>
    );
}
