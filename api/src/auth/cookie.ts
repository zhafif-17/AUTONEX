import type { CookieOptions } from "express";

export const COOKIE_SESI = "autonex_session";
export const COOKIE_VERIFIKASI = "autonex_verifikasi";
export const COOKIE_CSRF = "csrf";

/** Sesi login berlaku 7 hari. */
export const SESI_BERLAKU_MS = 7 * 24 * 60 * 60 * 1000;

/** Sesi sementara untuk menyelesaikan verifikasi kode, mengikuti masa berlaku kode. */
export const VERIFIKASI_BERLAKU_MS = 10 * 60 * 1000;

export function opsiCookie(maxAge: number): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
