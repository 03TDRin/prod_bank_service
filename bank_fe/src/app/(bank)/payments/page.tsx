"use client";

import { useEffect, useState } from "react";
import { AccountPicker } from "@/components/bank";
import { useSession } from "@/components/shell";
import { Empty, ErrorBox, Field, Loading, Modal, MoneyInput, PageTitle, Pill, Select } from "@/components/ui";
import { api, useApi, useSubmit } from "@/lib/api";
import { accountNo, date, money, periodLabel, subscriptionLabel } from "@/lib/format";
import type { Payment, PaymentPeriod, Receiver } from "@/lib/types";

export default function PaymentsPage() {
  const list = useApi(() => api<Payment[]>("/periodical-payments/my-payments"), []);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [deleting, setDeleting] = useState<Payment | null>(null);
  const action = useSubmit();

  async function toggle(p: Payment) {
    const next = p.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const r = await action.run(() => api<Payment>(`/periodical-payments/${p.id}/status`, { method: "PATCH", query: { status: next } }));
    if (r) list.setData((items) => items?.map((x) => (x.id === r.id ? r : x)) ?? null);
  }

  async function remove() {
    if (!deleting) return;
    const ok = await action.run(() => api(`/periodical-payments/${deleting.id}`, { method: "DELETE" }).then(() => true));
    if (ok) {
      setDeleting(null);
      list.reload();
    }
  }

  return (
    <>
      <PageTitle
        title="Thanh toán định kỳ"
        description="Hệ thống tự chuyển tiền vào 0 giờ ngày đến hạn. Nếu số dư không đủ, bạn sẽ nhận được thông báo."
        action={
          <button className="btn-primary" onClick={() => setCreating(true)}>
            Tạo lệnh mới
          </button>
        }
      />
      <div className="mb-4">
        <ErrorBox message={action.error} />
      </div>

      <section className="card overflow-hidden">
        {list.error ? (
          <div className="p-4">
            <ErrorBox message={list.error} onRetry={list.reload} />
          </div>
        ) : list.loading && !list.data ? (
          <Loading />
        ) : list.data && list.data.length > 0 ? (
          <ul className="divide-y divide-line">
            {list.data.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{p.description || `Chuyển cho ${p.targetName}`}</p>
                    <Pill tone={p.status === "ACTIVE" ? "good" : "neutral"}>{subscriptionLabel[p.status]}</Pill>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {periodLabel[p.period]} · đến {p.targetName} (<span className="num">{accountNo(p.targetAccountNumber)}</span>)
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Từ <span className="num">{accountNo(p.sourceAccountNumber)}</span>
                    {p.status === "ACTIVE" && p.nextRunDate && <> · Lần tới: {date(p.nextRunDate)}</>}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="num text-lg font-bold">{money(p.amount)}</span>
                  <div className="flex gap-1">
                    <button className="btn-quiet px-3 py-1.5" onClick={() => setEditing(p)}>
                      Sửa
                    </button>
                    <button className="btn-quiet px-3 py-1.5" onClick={() => toggle(p)} disabled={action.busy}>
                      {p.status === "ACTIVE" ? "Tạm dừng" : "Bật lại"}
                    </button>
                    <button className="btn-quiet px-3 py-1.5 text-out" onClick={() => setDeleting(p)}>
                      Huỷ
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Chưa có lệnh thanh toán định kỳ">Tạo lệnh để tự động trả tiền nhà, tiền điện hoặc học phí.</Empty>
        )}
      </section>

      <Modal open={creating} title="Tạo lệnh thanh toán định kỳ" onClose={() => setCreating(false)}>
        <CreateForm
          onDone={() => {
            setCreating(false);
            list.reload();
          }}
        />
      </Modal>

      <Modal open={!!editing} title="Sửa lệnh thanh toán" onClose={() => setEditing(null)}>
        {editing && (
          <EditForm
            payment={editing}
            onDone={(p) => {
              setEditing(null);
              list.setData((items) => items?.map((x) => (x.id === p.id ? p : x)) ?? null);
            }}
          />
        )}
      </Modal>

      <Modal open={!!deleting} title="Huỷ lệnh thanh toán?" onClose={() => setDeleting(null)}>
        {deleting && (
          <>
            <p className="text-sm text-muted">
              Lệnh chuyển <b className="text-ink">{money(deleting.amount)}</b> {periodLabel[deleting.period].toLowerCase()} cho{" "}
              <b className="text-ink">{deleting.targetName}</b> sẽ bị xoá. Các lần đã chuyển trước đó không bị ảnh hưởng.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-quiet" onClick={() => setDeleting(null)}>
                Giữ lại
              </button>
              <button className="btn-danger" onClick={remove} disabled={action.busy}>
                Huỷ lệnh
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}

function CreateForm({ onDone }: { onDone: () => void }) {
  const { me } = useSession();
  const accounts = me?.accounts ?? [];
  const [source, setSource] = useState("");
  const [target, setTarget] = useState("");
  const [receiver, setReceiver] = useState<Receiver | null>(null);
  const [amount, setAmount] = useState<number | "">("");
  const [period, setPeriod] = useState<PaymentPeriod | "">("MONTHLY");
  const [description, setDescription] = useState("");
  const lookup = useSubmit();
  const save = useSubmit();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!source && accounts.length) setSource(accounts[0].accountNumber);
  }, [accounts, source]);

  async function check() {
    const number = target.replace(/\s/g, "").toUpperCase();
    if (!number) return;
    const r = await lookup.run(() => api<Receiver>("/accounts/receiver-info", { query: { accountNumber: number } }));
    setReceiver(r ?? null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await save.run(() =>
      api<Payment>("/periodical-payments", {
        method: "POST",
        body: {
          sourceAccountNumber: source,
          targetAccountNumber: target.replace(/\s/g, "").toUpperCase(),
          amount,
          period,
          description: description.trim(),
        },
      }),
    );
    if (r) onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Từ tài khoản" error={save.fields.sourceAccountNumber}>
        <AccountPicker accounts={accounts} value={source} onChange={setSource} />
      </Field>
      <Field
        label="Tài khoản nhận"
        error={save.fields.targetAccountNumber ?? lookup.error ?? undefined}
        hint={receiver ? `Người nhận: ${receiver.fullName}` : "Nhập số tài khoản rồi rời ô để xem tên người nhận"}
      >
        <input
          className="input num uppercase"
          value={target}
          onChange={(e) => {
            setTarget(e.target.value);
            setReceiver(null);
          }}
          onBlur={check}
          placeholder="VNB…"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Số tiền mỗi lần" error={save.fields.amount}>
          <MoneyInput value={amount} onChange={setAmount} invalid={!!save.fields.amount} />
        </Field>
        <Field label="Chu kỳ" error={save.fields.period}>
          <Select value={period} onChange={setPeriod} options={periodLabel} />
        </Field>
      </div>
      <Field label="Nội dung" error={save.fields.description}>
        <input className="input" maxLength={200} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ví dụ: Tiền nhà tháng" />
      </Field>
      {save.error && !Object.keys(save.fields).length && <ErrorBox message={save.error} />}
      <button className="btn-primary w-full" disabled={save.busy}>
        {save.busy ? "Đang tạo…" : "Tạo lệnh"}
      </button>
    </form>
  );
}

function EditForm({ payment, onDone }: { payment: Payment; onDone: (p: Payment) => void }) {
  const [amount, setAmount] = useState<number | "">(payment.amount);
  const [period, setPeriod] = useState<PaymentPeriod | "">(payment.period);
  const [description, setDescription] = useState(payment.description ?? "");
  const save = useSubmit();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await save.run(() =>
      api<Payment>(`/periodical-payments/${payment.id}`, { method: "PUT", body: { amount, period, description: description.trim() } }),
    );
    if (r) onDone(r);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-muted">
        Chuyển cho <b className="text-ink">{payment.targetName}</b> (<span className="num">{accountNo(payment.targetAccountNumber)}</span>)
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Số tiền mỗi lần" error={save.fields.amount}>
          <MoneyInput value={amount} onChange={setAmount} invalid={!!save.fields.amount} />
        </Field>
        <Field label="Chu kỳ" error={save.fields.period}>
          <Select value={period} onChange={setPeriod} options={periodLabel} />
        </Field>
      </div>
      <Field label="Nội dung" error={save.fields.description}>
        <input className="input" maxLength={200} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      {save.error && !Object.keys(save.fields).length && <ErrorBox message={save.error} />}
      <button className="btn-primary w-full" disabled={save.busy}>
        {save.busy ? "Đang lưu…" : "Lưu thay đổi"}
      </button>
    </form>
  );
}
