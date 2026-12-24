import type { NextFunction, Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { COOKIE_CSRF, SESI_BERLAKU_MS } from "./cookie";

/**
 * Menyiapkan cookie `csrf` yang bisa dibaca JavaScript, lalu frontend
 * mengirim nilainya pada header X-CSRF-Token untuk permintaan yang mengubah data.
 */
export function csrfMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.cookies?.[COOKIE_CSRF]) {
    res.cookie(COOKIE_CSRF, randomBytes(32).toString("hex"), {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESI_BERLAKU_MS,
    });
  }
  next();
}
