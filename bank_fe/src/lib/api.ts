"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
};

export function buildQuery(query: Options["query"]): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const s = params.toString();
  return s ? `?${s}` : "";
}

export async function api<T>(path: string, { method = "GET", body, query }: Options = {}): Promise<T> {
  const res = await fetch(`/bff${path}${buildQuery(query)}`, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(stripEmpty(body)) : undefined,
    cache: "no-store",
  });

  let payload: { data?: unknown; resultDesc?: string } = {};
  try {
    payload = await res.json();
  } catch {
  }

  if (res.status === 401) {
    if (!location.pathname.startsWith("/login")) location.href = "/login?expired=1";
    throw new ApiError(401, payload.resultDesc ?? "Phiên đăng nhập đã hết hạn");
  }
  if (!res.ok) {
    const isFieldMap =
      res.status === 400 && payload.data && typeof payload.data === "object" && !Array.isArray(payload.data);
    throw new ApiError(
      res.status,
      payload.resultDesc ?? (res.status >= 500 ? "Không kết nối được máy chủ ngân hàng" : `Lỗi ${res.status}`),
      isFieldMap ? (payload.data as Record<string, string>) : {},
    );
  }
  return (payload.data !== undefined ? payload.data : payload) as T;
}

function stripEmpty(body: unknown): unknown {
  if (!body || typeof body !== "object" || Array.isArray(body)) return body;
  return Object.fromEntries(Object.entries(body).filter(([, v]) => v !== "" && v !== undefined));
}

export function useApi<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const seq = useRef(0);
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  });

  const reload = useCallback(async () => {
    const id = ++seq.current;
    setLoading(true);
    setError(null);
    try {
      const result = await loaderRef.current();
      if (id === seq.current) setData(result);
    } catch (e) {
      if (id === seq.current) setError(e instanceof Error ? e.message : "Có lỗi xảy ra");
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, []);

  const key = JSON.stringify(deps);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [key, reload]);

  return { data, error, loading, reload, setData };
}

export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function run<T>(action: () => Promise<T>): Promise<T | undefined> {
    setBusy(true);
    setError(null);
    setFields({});
    try {
      return await action();
    } catch (e) {
      if (e instanceof ApiError) {
        setFields(e.fields);
        setError(Object.keys(e.fields).length ? "Kiểm tra lại các ô được đánh dấu." : e.message);
      } else {
        setError("Không kết nối được máy chủ. Thử lại sau.");
      }
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, fields, run, setError };
}
