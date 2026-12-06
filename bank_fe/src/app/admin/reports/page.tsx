"use client";

import { useState } from "react";
import { Empty, ErrorBox, Field, Loading, PageTitle, Select } from "@/components/ui";
import { api, useApi, useSubmit } from "@/lib/api";
import { date, dateTime, endOf, money, reportTypeLabel, startOf, todayVN } from "@/lib/format";
import type { Report, ReportType } from "@/lib/types";

function presetRange(type: ReportType): [string, string] {
  const today = todayVN();
  const [y, m] = today.split("-").map(Number);
  if (type === "DAILY") return [today, today];
  if (type === "WEEKLY") return [todayVN(-6), today];
  if (type === "MONTHLY") return [`${y}-${String(m).padStart(2, "0")}-01`, today];
  return [`${y}-01-01`, today];
}

export default function AdminReportsPage() {
  const list = useApi(() => api<Report[]>("/reports"), []);
  const [type, setType] = useState<ReportType | "">("MONTHLY");
  const [[from, to], setRange] = useState(presetRange("MONTHLY"));
  const [selected, setSelected] = useState<Report | null>(null);
  const save = useSubmit();

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    const r = await save.run(() =>
      api<Report>("/reports/generate", { method: "POST", body: { reportType: type, startAt: startOf(from), endAt: endOf(to) } }),
    );
    if (r) {
      setSelected(r);
      list.setData((items) => [r, ...(items ?? [])]);
    }
  }

  const current = selected ?? list.data?.[0] ?? null;

  return (
    <>
      <PageTitle
        title="Báo cáo giao dịch"
        description="Tính trên tiền đi ra (chuyển khoản) và tiền nạp vào. Mỗi lần chuyển khoản chỉ tính 1 lần."
        action={
          list.data && list.data.length > 0 ? (
            <button className="btn-quiet" onClick={() => downloadCsv(list.data!)}>
              Tải file Excel (CSV)
            </button>
          ) : null
        }
      />

      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <form onSubmit={generate} className="card space-y-4 self-start p-5">
          <h2 className="font-bold">Tạo báo cáo</h2>
          <Field label="Loại báo cáo">
            <Select
              value={type}
              onChange={(t) => {
                setType(t);
                if (t) setRange(presetRange(t));
              }}
              options={reportTypeLabel}
            />
          </Field>
          <Field label="Từ ngày">
            <input type="date" className="input" required value={from} max={to} onChange={(e) => setRange([e.target.value, to])} />
          </Field>
          <Field label="Đến ngày" error={save.fields.validRange}>
            <input type="date" className="input" required value={to} min={from} onChange={(e) => setRange([from, e.target.value])} />
          </Field>
          {save.error && !save.fields.validRange && <ErrorBox message={save.error} />}
          <button className="btn-primary w-full" disabled={save.busy}>
            {save.busy ? "Đang tính…" : "Tạo báo cáo"}
          </button>
        </form>

        <div className="min-w-0 space-y-6">
          {current && <ReportSummary report={current} />}
          {list.data && list.data.length > 1 && <TotalsChart reports={list.data} onPick={setSelected} picked={current?.publicId} />}
        </div>
      </div>

      <section className="card mt-6 overflow-hidden">
        <h2 className="border-b border-line px-5 py-4 font-bold">Các báo cáo đã tạo</h2>
        {list.error ? (
          <div className="p-4">
            <ErrorBox message={list.error} onRetry={list.reload} />
          </div>
        ) : list.loading && !list.data ? (
          <Loading />
        ) : list.data && list.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Loại</th>
                  <th>Khoảng thời gian</th>
                  <th className="text-right">Số giao dịch</th>
                  <th className="text-right">Tổng tiền</th>
                  <th className="text-right">Trung bình</th>
                  <th>Tạo lúc</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.data.map((r) => (
                  <tr key={r.publicId} className={r.publicId === current?.publicId ? "bg-jade-soft/40" : ""}>
                    <td>{reportTypeLabel[r.reportType]}</td>
                    <td className="whitespace-nowrap">
                      {date(r.startAt)} – {date(r.endAt)}
                    </td>
                    <td className="num text-right">{r.numberOfTransactions}</td>
                    <td className="num text-right font-semibold whitespace-nowrap">{money(r.totalAmount)}</td>
                    <td className="num text-right whitespace-nowrap">{money(r.averageAmount)}</td>
                    <td className="whitespace-nowrap">{dateTime(r.timestamp)}</td>
                    <td className="text-right">
                      <button className="btn-link" onClick={() => setSelected(r)}>
                        Xem
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="Chưa có báo cáo">Chọn loại và khoảng thời gian để tạo báo cáo đầu tiên.</Empty>
        )}
      </section>
    </>
  );
}

function ReportSummary({ report }: { report: Report }) {
  const figures = [
    ["Số giao dịch", report.numberOfTransactions.toLocaleString("vi-VN")],
    ["Trung bình mỗi giao dịch", money(report.averageAmount)],
    ["Lớn nhất", money(report.maximumAmount)],
    ["Nhỏ nhất", money(report.minimumAmount)],
  ];
  return (
    <section className="card p-5 sm:p-6">
      <p className="text-sm text-muted">
        {reportTypeLabel[report.reportType]} · {dateTime(report.startAt)} đến {dateTime(report.endAt)}
      </p>
      <p className="mt-3 text-sm text-muted">Tổng tiền giao dịch</p>
      <p className="num text-4xl font-bold tracking-tight">{money(report.totalAmount)}</p>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-4">
        {figures.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="num mt-0.5 font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function TotalsChart({ reports, onPick, picked }: { reports: Report[]; onPick: (r: Report) => void; picked?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const data = reports.slice(0, 12).reverse();
  const max = Math.max(...data.map((r) => Number(r.totalAmount)), 1);
  const W = 640;
  const H = 220;
  const pad = { top: 16, bottom: 40, left: 8, right: 8 };
  const band = (W - pad.left - pad.right) / data.length;
  const barW = Math.min(40, band - 2);
  const y = (v: number) => pad.top + (H - pad.top - pad.bottom) * (1 - v / max);
  const ticks = [0, 0.5, 1].map((f) => max * f);

  return (
    <section className="card p-5 sm:p-6">
      <h2 className="font-bold">Tổng tiền theo báo cáo</h2>
      <p className="mb-4 text-sm text-muted">12 báo cáo gần nhất. Bấm vào cột để xem chi tiết.</p>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Biểu đồ cột tổng tiền giao dịch theo từng báo cáo">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth="1" />
              <text x={W - pad.right} y={y(t) - 4} textAnchor="end" className="fill-muted text-[10px]">
                {compact(t)}
              </text>
            </g>
          ))}
          {data.map((r, i) => {
            const x = pad.left + band * i + (band - barW) / 2;
            const top = y(Number(r.totalAmount));
            const h = Math.max(H - pad.bottom - top, Number(r.totalAmount) > 0 ? 2 : 0);
            const active = hover === i || r.publicId === picked;
            return (
              <g key={r.publicId}>
                <path
                  d={roundedTop(x, H - pad.bottom - h, barW, h, Math.min(4, h))}
                  fill="var(--jade)"
                  opacity={active ? 1 : 0.72}
                />
                <text x={x + barW / 2} y={H - pad.bottom + 16} textAnchor="middle" className="fill-muted text-[10px]">
                  {shortLabel(r)}
                </text>
                <rect
                  x={pad.left + band * i}
                  y={pad.top}
                  width={band}
                  height={H - pad.top - pad.bottom + 24}
                  fill="transparent"
                  tabIndex={0}
                  role="button"
                  aria-label={`${reportTypeLabel[r.reportType]} từ ${date(r.startAt)}: ${money(r.totalAmount)}`}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  onClick={() => onPick(r)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(r)}
                  className="cursor-pointer outline-none"
                />
              </g>
            );
          })}
        </svg>
        {hover !== null && data[hover] && (
          <div
            className="pointer-events-none absolute top-0 z-10 w-max -translate-x-1/2 rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-lg"
            style={{ left: `${((pad.left + band * hover + band / 2) / W) * 100}%` }}
          >
            <p className="font-semibold">
              {date(data[hover].startAt)} – {date(data[hover].endAt)}
            </p>
            <p className="num mt-0.5">{money(data[hover].totalAmount)}</p>
            <p className="text-muted">{data[hover].numberOfTransactions} giao dịch</p>
          </div>
        )}
      </div>
    </section>
  );
}

function shortLabel(r: Report) {
  const [y, m, d] = r.startAt.slice(0, 10).split("-");
  if (r.reportType === "DAILY") return `${d}/${m}`;
  if (r.reportType === "WEEKLY") return `Tuần ${d}/${m}`;
  if (r.reportType === "MONTHLY") return `T${Number(m)}/${y}`;
  return y;
}

function roundedTop(x: number, y: number, w: number, h: number, r: number) {
  if (h <= 0) return "";
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}

function compact(v: number) {
  if (v >= 1e9) return `${(v / 1e9).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tỷ`;
  if (v >= 1e6) return `${(v / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr`;
  if (v >= 1e3) return `${(v / 1e3).toLocaleString("vi-VN", { maximumFractionDigits: 0 })} nghìn`;
  return String(v);
}

function downloadCsv(reports: Report[]) {
  const header = ["Loại", "Từ", "Đến", "Số giao dịch", "Tổng tiền", "Trung bình", "Lớn nhất", "Nhỏ nhất", "Tạo lúc"];
  const rows = reports.map((r) => [
    reportTypeLabel[r.reportType],
    dateTime(r.startAt),
    dateTime(r.endAt),
    r.numberOfTransactions,
    r.totalAmount,
    r.averageAmount,
    r.maximumAmount,
    r.minimumAmount,
    dateTime(r.timestamp),
  ]);
  const csv = [header, ...rows].map((row) => row.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `bao-cao-giao-dich-${todayVN()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
