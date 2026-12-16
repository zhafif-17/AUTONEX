import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { timingSafeEqual } from "node:crypto";
import type { Request } from "express";
import { COOKIE_CSRF } from "../cookie";
import { KUNCI_TANPA_CSRF } from "../decorators/tanpa-csrf.decorator";

const METODE_MENGUBAH = new Set(["POST", "PATCH", "PUT", "DELETE"]);

function samaPersis(kiri: string, kanan: string): boolean {
  const a = Buffer.from(kiri);
  const b = Buffer.from(kanan);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Perlindungan CSRF pola double-submit: header X-CSRF-Token wajib sama
 * dengan cookie `csrf` pada setiap permintaan yang mengubah data.
 */
@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    if (!METODE_MENGUBAH.has(req.method)) return true;

    const tanpaCsrf = this.reflector.getAllAndOverride<boolean>(
      KUNCI_TANPA_CSRF,
      [context.getHandler(), context.getClass()],
    );
    if (tanpaCsrf) return true;

    const cookie = req.cookies?.[COOKIE_CSRF] as string | undefined;
    const header = req.get("X-CSRF-Token");

    if (!cookie || !header || !samaPersis(cookie, header)) {
      throw new ForbiddenException(
        "Token CSRF tidak valid. Muat ulang halaman lalu coba lagi.",
      );
    }

    return true;
  }
}
