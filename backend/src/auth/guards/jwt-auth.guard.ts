import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import { PrismaService } from "../../prisma/prisma.service";
import { KUNCI_PUBLIK } from "../decorators/publik.decorator";
import { KUNCI_PUBLIK_OPSIONAL } from "../decorators/publik-opsional.decorator";
import { COOKIE_SESI, PEMBIT_TOKEN, TAHAP_SESI } from "../cookie";
import type { PenggunaSesi } from "../auth.types";

/**
 * Membaca cookie sesi, memeriksa tanda tangan JWT, lalu memuat akun terbaru
 * dari database supaya status isActive dan peran selalu mengikuti data nyata.
 *
 * Endpoint publik tetap mencoba memuat sesi bila cookie ada, sehingga halaman
 * publik dapat membedakan pemilik iklan dari pengunjung lain.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const publik = this.reflector.getAllAndOverride<boolean>(KUNCI_PUBLIK, [
      context.getHandler(),
      context.getClass(),
    ]);
    const publikOpsional = this.reflector.getAllAndOverride<boolean>(
      KUNCI_PUBLIK_OPSIONAL,
      [context.getHandler(), context.getClass()],
    );

    const req = context.switchToHttp().getRequest<Request>();
    const token = req.cookies?.[COOKIE_SESI] as string | undefined;
    const toleran = Boolean(publik || publikOpsional);

    const pengguna = token
      ? await this.penggunaDariToken(token, toleran)
      : null;

    if (pengguna) {
      req.pengguna = pengguna;
    }

    if (publik || publikOpsional) return true;

    if (!token) {
      throw new UnauthorizedException(
        "Anda belum masuk. Silakan masuk dengan Google.",
      );
    }

    if (!pengguna) {
      throw new UnauthorizedException("Sesi berakhir. Silakan masuk lagi.");
    }

    return true;
  }

  private async penggunaDariToken(
    token: string,
    toleran: boolean,
  ): Promise<PenggunaSesi | null> {
    let sub: string | undefined;
    try {
      const muatan = await this.jwt.verifyAsync<{
        sub?: string;
        tahap?: string;
      }>(token, {
        issuer: PEMBIT_TOKEN,
      });
      if (muatan.tahap !== TAHAP_SESI) {
        throw new Error("Token bukan token sesi.");
      }
      sub = muatan.sub;
    } catch {
      return null;
    }

    if (!sub) return null;

    const user = await this.prisma.user.findUnique({
      where: { id: sub },
      select: {
        id: true,
        email: true,
        nomorTelepon: true,
        nama: true,
        role: true,
        isActive: true,
        terakhirAktifAt: true,
      },
    });

    if (!user) return null;

    if (!user.isActive) {
      if (toleran) return null;
      throw new UnauthorizedException(
        "Akun Anda dinonaktifkan. Hubungi Admin AUTONEX.",
      );
    }

    const sekarang = new Date();
    if (sekarang.getTime() - user.terakhirAktifAt.getTime() > 60 * 60 * 1000) {
      void this.prisma.user
        .update({
          where: { id: user.id },
          data: { terakhirAktifAt: sekarang },
        })
        .catch(() => undefined);
    }

    return {
      id: user.id,
      email: user.email ?? user.nomorTelepon ?? "",
      nama: user.nama,
      role: user.role,
    };
  }
}
