"use client";

import Link from "next/link";
import { useState } from "react";
import { OpenAccountForm } from "@/components/admin-forms";
import { Empty, ErrorBox, Field, Loading, Modal, Money, Notice, PageTitle, Pager, Select, StatusBadge } from "@/components/ui";
import { api, useApi, useSubmit } from "@/lib/api";
import { accountNo, customerTypeLabel, date } from "@/lib/format";
import type { AccountRow, Customer, CustomerType, Page } from "@/lib/types";

export default function AdminCustomersPage() {
  const [keyword, setKeyword] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const list = useApi(() => api<Page<Customer>>("/customers/all", { query: { keyword: query, page, size: 15 } }), [query, page]);

  return (
    <>
      <PageTitle
        title="Khách hàng"
        action={
          <button className="btn-primary" onClick={() => setCreating(true)}>
            Thêm khách hàng
          </button>
        }
      />
      {notice && (
        <div className="mb-4">
          <Notice>{notice}</Notice>
        </div>
      )}
      <form
        className="card mb-4 flex gap-2 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setQuery(keyword.trim());
        }}
      >
        <input
          className="input"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Tìm theo tên, email, số điện thoại"
          aria-label="Từ khoá tìm khách hàng"
        />
        <button className="btn-primary">Tìm</button>
      </form>

      <section className="card overflow-hidden">
        {list.error ? (
          <div className="p-4">
            <ErrorBox message={list.error} onRetry={list.reload} />
          </div>
        ) : list.loading && !list.data ? (
          <Loading rows={6} />
        ) : list.data && list.data.items.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Khách hàng</th>
                    <th>Liên hệ</th>
                    <th>Loại</th>
                    <th>Ngày tham gia</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {list.data.items.map((c) => (
                    <tr key={c.publicId}>
                      <td>
                        <p className="font-medium">{c.fullName}</p>
                        <p className="text-xs text-muted">@{c.username}</p>
                      </td>
                      <td>
                        <p>{c.email}</p>
                        <p className="text-xs text-muted">{c.phoneNumber}</p>
                      </td>
                      <td>{customerTypeLabel[c.type]}</td>
                      <td className="whitespace-nowrap">{date(c.createdDate)}</td>
                      <td className="text-right">
                        <button className="btn-quiet px-3 py-1.5" onClick={() => setSelected(c)}>
                          Chi tiết
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={list.data.page} totalPages={list.data.totalPages} totalItems={list.data.totalItems} onPage={setPage} />
          </>
        ) : (
          <Empty title={query ? `Không có khách hàng nào khớp "${query}"` : "Chưa có khách hàng"} />
        )}
      </section>

      <Modal open={creating} title="Thêm khách hàng" onClose={() => setCreating(false)}>
        <CreateCustomerForm
          onDone={(c) => {
            setCreating(false);
            setNotice(`Đã tạo khách hàng ${c.fullName} kèm 1 tài khoản thanh toán.`);
            list.reload();
          }}
        />
      </Modal>

      <Modal open={!!selected} title={selected?.fullName ?? ""} onClose={() => setSelected(null)}>
        {selected && <CustomerDetail customer={selected} />}
      </Modal>
    </>
  );
}

function CustomerDetail({ customer }: { customer: Customer }) {
  const [opening, setOpening] = useState(false);
  const accounts = useApi(
    () =>
      api<Page<AccountRow>>("/accounts/search", { query: { keyword: customer.username ?? customer.email, size: 50 } }).then((p) =>
        p.items.filter((a) => a.customerPublicId === customer.publicId),
      ),
    [customer.publicId],
  );

  if (opening) {
    return (
      <OpenAccountForm
        customerPublicId={customer.publicId}
        name={customer.fullName}
        onDone={() => {
          setOpening(false);
          accounts.reload();
        }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-muted">Tên đăng nhập</dt>
          <dd className="font-medium">@{customer.username}</dd>
        </div>
        <div>
          <dt className="text-muted">Loại khách hàng</dt>
          <dd className="font-medium">{customerTypeLabel[customer.type]}</dd>
        </div>
        <div>
          <dt className="text-muted">Email</dt>
          <dd className="font-medium break-all">{customer.email}</dd>
        </div>
        <div>
          <dt className="text-muted">Số điện thoại</dt>
          <dd className="font-medium">{customer.phoneNumber}</dd>
        </div>
      </dl>
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-bold">Tài khoản</h3>
          <button className="btn-link" onClick={() => setOpening(true)}>
            Mở thêm tài khoản
          </button>
        </div>
        {accounts.error ? (
          <ErrorBox message={accounts.error} />
        ) : !accounts.data ? (
          <Loading rows={1} />
        ) : accounts.data.length === 0 ? (
          <p className="text-sm text-muted">Khách hàng chưa có tài khoản.</p>
        ) : (
          <ul className="divide-y divide-line rounded-lg border border-line">
            {accounts.data.map((a) => (
              <li key={a.accountNumber} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div>
                  <p className="num text-sm font-medium">{accountNo(a.accountNumber)}</p>
                  <StatusBadge status={a.status} />
                </div>
                <Money value={a.balance} />
              </li>
            ))}
          </ul>
        )}
        <Link href="/admin/accounts" className="btn-link mt-3 inline-block">
          Nạp tiền, khoá hoặc đổi hạn mức ở trang Tài khoản
        </Link>
      </div>
    </div>
  );
}

const emptyCustomer = {
  lastName: "",
  firstName: "",
  email: "",
  phoneNumber: "",
  username: "",
  password: "",
  type: "INDIVIDUAL" as CustomerType | "",
  initialBalance: 0 as number | "",
};

function CreateCustomerForm({ onDone }: { onDone: (c: Customer) => void }) {
  const [form, setForm] = useState(emptyCustomer);
  const save = useSubmit();
  const text = (k: "lastName" | "firstName" | "email" | "phoneNumber" | "username" | "password") => ({
    className: "input",
    value: form[k],
    "aria-invalid": !!save.fields[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value }),
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await save.run(() => api<Customer>("/customers", { method: "POST", body: form }));
    if (r) onDone(r);
  }

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Họ và tên đệm" error={save.fields.lastName}>
          <input {...text("lastName")} />
        </Field>
        <Field label="Tên" error={save.fields.firstName}>
          <input {...text("firstName")} />
        </Field>
        <Field label="Email" error={save.fields.email}>
          <input type="email" {...text("email")} />
        </Field>
        <Field label="Số điện thoại" error={save.fields.phoneNumber}>
          <input type="tel" {...text("phoneNumber")} />
        </Field>
        <Field label="Tên đăng nhập" error={save.fields.username}>
          <input autoComplete="off" {...text("username")} />
        </Field>
        <Field label="Mật khẩu tạm" error={save.fields.password}>
          <input type="password" autoComplete="new-password" {...text("password")} />
        </Field>
        <Field label="Loại khách hàng" error={save.fields.type}>
          <Select value={form.type} onChange={(type) => setForm({ ...form, type })} options={customerTypeLabel} />
        </Field>
        <Field label="Số dư ban đầu" error={save.fields.initialBalance}>
          <input
            className="input num"
            inputMode="numeric"
            value={form.initialBalance === "" ? "" : form.initialBalance.toLocaleString("vi-VN")}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "");
              setForm({ ...form, initialBalance: raw ? Number(raw) : "" });
            }}
          />
        </Field>
      </div>
      {save.error && <ErrorBox message={save.error} />}
      <button className="btn-primary w-full" disabled={save.busy}>
        {save.busy ? "Đang tạo…" : "Tạo khách hàng"}
      </button>
    </form>
  );
}
