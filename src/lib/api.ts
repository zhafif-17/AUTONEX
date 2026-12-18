const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export const VERIFIKASI_META_KEY = "autonex-verifikasi-meta";

export type VerifikasiMeta = {
  email: string;
  nama: string;
  cooldownDetik: number;
  kedaluwarsaAt: string;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

/**
 * Origin untuk koneksi Socket.io. Rewrite Next.js hanya berlaku untuk HTTP,
 * jadi WebSocket harus menuju server API secara langsung.
 */
export function apiSocketOrigin(): string {
  const configured = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
  if (configured) return configured;
  if (typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }
  return "http://127.0.0.1:4000";
}

export function getCsrfToken(): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrf="));
  return match ? decodeURIComponent(match.slice(5)) : undefined;
}

const MUTATING_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback;
  const record = payload as { message?: unknown };
  if (typeof record.message === "string" && record.message.trim()) {
    return record.message;
  }
  if (Array.isArray(record.message) && record.message.length > 0) {
    const first = record.message.find((item) => typeof item === "string");
    if (typeof first === "string" && first.trim()) return first;
  }
  return fallback;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);

  if (
    init.body &&
    !headers.has("Content-Type") &&
    !(typeof FormData !== "undefined" && init.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (MUTATING_METHODS.has(method)) {
    let csrf = getCsrfToken();
    if (!csrf) {
      await fetch(apiUrl("/api/banner"), {
        method: "GET",
        credentials: "include",
      }).catch(() => null);
      csrf = getCsrfToken();
    }
    if (csrf) {
      headers.set("X-CSRF-Token", csrf);
    }
  }

  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      ...init,
      method,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "Tidak dapat terhubung ke server API. Pastikan backend NestJS berjalan.",
      0,
    );
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const fallback =
      response.status === 500 && payload === null
        ? "Server API tidak merespons (HTTP 500). Pastikan backend NestJS di folder api berjalan (npm run start:dev)."
        : `Permintaan gagal (HTTP ${response.status}).`;
    const message = extractErrorMessage(payload, fallback);
    throw new ApiError(message, response.status);
  }

  return payload as T;
}
