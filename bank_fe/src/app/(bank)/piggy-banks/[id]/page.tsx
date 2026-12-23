
"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useSession } from "@/components/shell";
import { ErrorBox, Loading, PageTitle, Pill } from "@/components/ui";
import { api, useApi, useSubmit } from "@/lib/api";
import { dateTime, money } from "@/lib/format";
import type { PiggyBank, PiggyBankTransaction } from "@/lib/types";

export default function PiggyBankDetailPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const id = params.id;

    const { refresh } = useSession();

    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [sayingGoodbye, setSayingGoodbye] = useState(false);

    const [action, setAction] = useState<"DEPOSIT" | "WITHDRAW">("DEPOSIT");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");

    const depositSubmit = useSubmit();
    const withdrawSubmit = useSubmit();

    const {
        data: piggy,
        error,
        loading,
        reload,
    } = useApi<PiggyBank>(
        () => api<PiggyBank>(`/piggy-banks/${id}`),
        [id],
    );

    const {
        data: transactions,
        loading: historyLoading,
        error: historyError,
        reload: reloadHistory,
    } = useApi<PiggyBankTransaction[]>(
        () => api<PiggyBankTransaction[]>(`/piggy-banks/${id}/transactions`),
        [id],
    );

    async function handleTransaction(e: FormEvent) {
        e.preventDefault();

        const value = Number(amount);

        if (!value || value <= 0) {
            return;
        }

        const submit = action === "DEPOSIT" ? depositSubmit : withdrawSubmit;

        const endpoint =
            action === "DEPOSIT"
                ? `/piggy-banks/${id}/deposit`
                : `/piggy-banks/${id}/withdraw`;

        const result = await submit.run(() =>
            api<PiggyBank>(endpoint, {
                method: "POST",
                body: {
                    amount: value,
                    description: description.trim(),
                },
            }),
        );

        if (result) {
            setAmount("");
            setDescription("");

            await Promise.all([
                reload(),
                reloadHistory(),
                refresh(),
            ]);
        }
    }

    async function handleDelete() {
        if (deleting || sayingGoodbye) return;

        try {
            setDeleteError("");
            setSayingGoodbye(true);
            setDeleting(true);

            await new Promise((resolve) => setTimeout(resolve, 1500));

            await api<void>(`/piggy-banks/${id}`, {
                method: "DELETE",
            });

            setShowDeleteModal(false);

            router.push("/piggy-banks");
            router.refresh();
        } catch (error) {
            setDeleteError(
                error instanceof Error
                    ? error.message
                    : "Không thể xóa heo đất",
            );

            setSayingGoodbye(false);
        } finally {
            setDeleting(false);
        }
    }

    if (loading) return <Loading />;

    if (error || !piggy) {
        return (
            <div className="space-y-4">
                <button
                    onClick={() => router.push("/piggy-banks")}
                    className="btn-secondary"
                >
                    ← Quay lại heo đất
                </button>

                <div className="card p-5">
                    <ErrorBox
                        message={error || "Không tìm thấy heo đất."}
                        onRetry={reload}
                    />
                </div>
            </div>
        );
    }

    const progress = Math.min(
        100,
        Math.max(0, Number(piggy.progressPercentage) || 0),
    );

    const completed = piggy.status === "COMPLETED";

    const status =
        completed
            ? { label: "Đã hoàn thành", tone: "good" as const }
            : piggy.status === "CLOSED"
                ? { label: "Đã đóng", tone: "neutral" as const }
                : { label: "Đang tiết kiệm", tone: "warn" as const };

    const submit = action === "DEPOSIT" ? depositSubmit : withdrawSubmit;

    return (
        <div className="space-y-6">
            <button
                onClick={() => router.push("/piggy-banks")}
                className="btn-secondary"
            >
                ← Quay lại heo đất
            </button>

            <div className="flex flex-wrap items-start justify-between gap-4">
                <PageTitle
                    title={piggy.name}
                    description={piggy.description || "Mục tiêu tiết kiệm của bạn"}
                />

                {/* NÚT XÓA HEO ĐẤT */}
                <div className="rounded-xl border border-pink-100 bg-pink-50/70 p-1.5">
                    <button
                        type="button"
                        onClick={() => {
                            setDeleteError("");
                            setSayingGoodbye(false);
                            setShowDeleteModal(true);
                        }}
                        disabled={deleting}
                        className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                    >
                        <span>🗑️</span>
                        Xóa heo đất
                    </button>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                <section className="space-y-6">

                    {/* TỔNG QUAN */}
                    <div className="card overflow-hidden p-5">
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-lg font-bold">
                                Tổng quan tiết kiệm
                            </h2>

                            <Pill tone={status.tone}>
                                {status.label}
                            </Pill>
                        </div>

                        {/* HÌNH HEO MINH HỌA */}
                        <div className="my-5 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-pink-50 to-rose-100 py-6">
                            <div
                                className={`text-7xl transition-transform duration-500 ${
                                    completed
                                        ? "animate-bounce"
                                        : "hover:scale-110"
                                }`}
                            >
                                {completed ? "🐷👑" : "🐷"}
                            </div>

                            <p className="mt-3 font-bold text-pink-700">
                                {completed
                                    ? "Tuyệt vời! Bạn đã đạt mục tiêu!"
                                    : "Cố lên nhé, heo đang lớn dần!"}
                            </p>

                            <p className="mt-1 text-xs text-pink-500">
                                {completed
                                    ? "Một mục tiêu tiết kiệm đã hoàn thành."
                                    : "Mỗi khoản tiết kiệm đều đưa bạn gần hơn với ước mơ."}
                            </p>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-muted">
                                    Đã tiết kiệm
                                </p>

                                <p className="num mt-1 text-2xl font-bold text-jade">
                                    {money(piggy.currentAmount)}
                                </p>
                            </div>

                            <div className="text-right">
                                <p className="text-sm text-muted">
                                    Mục tiêu
                                </p>

                                <p className="num mt-1 text-xl font-semibold">
                                    {money(piggy.targetAmount)}
                                </p>
                            </div>
                        </div>

                        {/* THANH TIẾN ĐỘ VÀ HEO */}
                        <div className="mt-7">
                            <div className="relative h-10">
                                <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 overflow-hidden rounded-full bg-pink-100">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-pink-300 to-pink-500 transition-all duration-1000 ease-out"
                                        style={{
                                            width: `${progress}%`,
                                        }}
                                    />
                                </div>

                                <div
                                    className="absolute top-1/2 z-10 transition-all duration-1000 ease-out"
                                    style={{
                                        left: `${progress}%`,
                                        transform: "translate(-50%, -50%)",
                                    }}
                                >
                                    <span className="inline-block text-3xl drop-shadow-sm">
                                        {completed ? "🐷👑" : "🐷"}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-1 flex justify-between text-sm">
                                <span className="text-muted">
                                    Tiến độ hoàn thành
                                </span>

                                <span className="num font-bold text-pink-600">
                                    {progress.toFixed(1)}%
                                </span>
                            </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm">
                            <div>
                                <p className="text-muted">
                                    Mức ưu tiên
                                </p>

                                <p className="font-semibold">
                                    Mức {piggy.priority}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted">
                                    Ngày mục tiêu
                                </p>

                                <p className="font-semibold">
                                    {dateTime(piggy.deadline)}
                                </p>
                            </div>

                            <div className="col-span-2">
                                <p className="text-muted">
                                    Tài khoản liên kết
                                </p>

                                <p className="font-semibold">
                                    {piggy.accountNumber}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* LỊCH SỬ GIAO DỊCH */}
                    <div className="card p-5">
                        <h2 className="mb-4 text-lg font-bold">
                            Lịch sử nạp/rút tiền
                        </h2>

                        {historyLoading ? (
                            <Loading />
                        ) : historyError ? (
                            <ErrorBox
                                message={historyError}
                                onRetry={reloadHistory}
                            />
                        ) : !transactions?.length ? (
                            <p className="py-6 text-center text-sm text-muted">
                                Heo đất chưa có giao dịch nào.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {transactions.map((transaction) => (
                                    <div
                                        key={transaction.id}
                                        className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3 last:border-0"
                                    >
                                        <div>
                                            <p className="font-semibold">
                                                {transaction.transactionType === "DEPOSIT"
                                                    ? "Nạp tiền vào heo"
                                                    : "Rút tiền từ heo"}
                                            </p>

                                            <p className="mt-1 text-xs text-muted">
                                                {dateTime(transaction.createdAt)}
                                            </p>

                                            {transaction.description && (
                                                <p className="mt-1 text-sm text-muted">
                                                    {transaction.description}
                                                </p>
                                            )}
                                        </div>

                                        <div className="text-right">
                                            <p
                                                className={`num font-bold ${
                                                    transaction.transactionType === "DEPOSIT"
                                                        ? "text-jade"
                                                        : "text-amber-500"
                                                }`}
                                            >
                                                {transaction.transactionType === "DEPOSIT"
                                                    ? "+"
                                                    : "-"}
                                                {money(transaction.amount)}
                                            </p>

                                            <p className="mt-1 text-xs text-muted">
                                                Còn lại: {money(transaction.balanceAfter)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* GIAO DỊCH TIẾT KIỆM */}
                <section className="card h-fit p-5">
                    <div className="mb-4 flex items-center gap-3">
                        <span className="text-3xl">🐷</span>

                        <div>
                            <h2 className="text-lg font-bold">
                                Giao dịch tiết kiệm
                            </h2>

                            <p className="text-sm text-muted">
                                Chăm sóc heo đất mỗi ngày nhé!
                            </p>
                        </div>
                    </div>

                    {piggy.status === "CLOSED" ? (
                        <p className="text-sm text-muted">
                            Heo đất đã đóng, không thể thực hiện giao dịch.
                        </p>
                    ) : (
                        <form
                            onSubmit={handleTransaction}
                            className="space-y-4"
                        >
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setAction("DEPOSIT")}
                                    className={
                                        action === "DEPOSIT"
                                            ? "btn-primary"
                                            : "btn-secondary"
                                    }
                                >
                                    Nạp tiền
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setAction("WITHDRAW")}
                                    className={
                                        action === "WITHDRAW"
                                            ? "btn-primary"
                                            : "btn-secondary"
                                    }
                                >
                                    Rút tiền
                                </button>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Số tiền (VNĐ)
                                </label>

                                <input
                                    className="input"
                                    type="number"
                                    min="1"
                                    step="1"
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="Nhập số tiền"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Nội dung
                                </label>

                                <textarea
                                    className="input min-h-20"
                                    maxLength={255}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Ví dụ: Tiết kiệm thêm cho chuyến đi..."
                                />
                            </div>

                            <p className="text-xs text-muted">
                                {action === "DEPOSIT"
                                    ? "Tiền sẽ được trừ từ tài khoản liên kết và cộng vào heo đất."
                                    : "Tiền sẽ được trừ khỏi heo đất và hoàn lại tài khoản liên kết."}
                            </p>

                            <ErrorBox message={submit.error} />

                            <button
                                className="btn-primary w-full"
                                disabled={
                                    submit.busy ||
                                    !amount ||
                                    Number(amount) <= 0
                                }
                            >
                                {submit.busy
                                    ? "Đang xử lý..."
                                    : action === "DEPOSIT"
                                        ? "Xác nhận nạp tiền"
                                        : "Xác nhận rút tiền"}
                            </button>
                        </form>
                    )}
                </section>
            </div>

            {/* MODAL XÓA HEO ĐẤT */}
            {showDeleteModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => {
                        if (!deleting) {
                            setShowDeleteModal(false);
                        }
                    }}
                >
                    <div
                        className="w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {sayingGoodbye ? (
                            <div className="py-5 text-center">
                                <div className="inline-block text-7xl animate-bounce">
                                    🐷👋
                                </div>

                                <h2 className="mt-4 text-xl font-bold text-pink-600">
                                    Tạm biệt nhé!
                                </h2>

                                <p className="mt-2 text-sm leading-6 text-gray-500">
                                    Chúc bạn sớm đạt được những mục tiêu
                                    tiết kiệm tiếp theo.
                                </p>

                                <p className="mt-4 text-xs text-pink-400">
                                    Heo đang nói lời chia tay...
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* HÌNH HEO TRONG THÔNG BÁO XÁC NHẬN */}
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pink-100">
                                        <span className="text-3xl">🐷</span>
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">
                                            Tạm biệt heo đất?
                                        </h2>

                                        <p className="mt-1 text-xs text-pink-500">
                                            Heo đang chờ bạn xác nhận nè!
                                        </p>
                                    </div>
                                </div>

                                <p className="mb-6 text-sm leading-6 text-gray-600">
                                    Bạn có chắc chắn muốn xóa heo đất
                                    <strong> {piggy.name}</strong> không?
                                    Thao tác này không thể hoàn tác.
                                </p>
                            </>
                        )}

                        {deleteError && (
                            <div className="mb-4">
                                <ErrorBox message={deleteError} />
                            </div>
                        )}

                        {!sayingGoodbye && (
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    disabled={deleting}
                                    onClick={() => {
                                        setShowDeleteModal(false);
                                        setDeleteError("");
                                    }}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="button"
                                    className="rounded-lg bg-rose-500 px-4 py-2 font-medium text-white transition hover:bg-rose-600 disabled:opacity-50"
                                    disabled={deleting}
                                    onClick={handleDelete}
                                >
                                    {deleting
                                        ? "Đang xóa..."
                                        : "Xác nhận xóa"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
