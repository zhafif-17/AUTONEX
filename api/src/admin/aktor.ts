import { UnauthorizedException } from "@nestjs/common";
import type { Request } from "express";
import type { PenggunaSesi } from "../auth/auth.types";

/** JwtAuthGuard sudah memastikan pengguna ada; ini hanya pengaman tipe. */
export function aktorDari(req: Request): PenggunaSesi {
  if (!req.pengguna) {
    throw new UnauthorizedException(
      "Anda belum masuk. Silakan masuk dengan Google.",
    );
  }
  return req.pengguna;
}
