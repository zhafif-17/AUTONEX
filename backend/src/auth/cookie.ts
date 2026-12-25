import type { CookieOptions } from "express";

export const COOKIE_SESI = "autonex_session";
export const COOKIE_VERIFIKASI = "autonex_verifikasi";
export const COOKIE_CSRF = "csrf";

/** Penanda tahap token agar token verifikasi tidak pernah lolos sebagai sesi. */
export const TAHAP_SESI = "sesi";
export const TAHAP_VERIFIKASI = "verifikasi";

/** Penerbit token internal, ikut diperiksa saat verifikasi tanda tangan. */
export const PEMBIT_TOKEN = "autonex-api";

/** Sesi login berlaku 7 hari. */
export const SESI_BERLAKU_MS = 7 * 24 * 60 * 60 * 1000;

/** Sesi sementara untuk menyelesaikan verifikasi kode, mengikuti masa berlaku kode. */
export const VERIFIKASI_BERLAKU_MS = 10 * 60 * 1000;

function opsiDasarCookie(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

export function opsiCookie(maxAge: number): CookieOptions {
  return { ...opsiDasarCookie(), maxAge };
}

export function opsiHapusCookie(): CookieOptions {
  return opsiDasarCookie();
}
