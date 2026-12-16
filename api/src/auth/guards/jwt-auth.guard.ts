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
import { COOKIE_SESI } from "../cookie";

/**
 * Membaca cookie sesi, memeriksa tanda tangan JWT, lalu memuat akun terbaru
 * dari database supaya status isActive dan peran selalu mengikuti data nyata.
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
    if (publik) return true;

    const req = context.switchToHttp().getRequest<Request>();
    const token = req.cookies?.[COOKIE_SESI] as string | undefined;

    if (!token) {
      throw new UnauthorizedException(
        "Anda belum masuk. Silakan masuk dengan Google.",
      );
    }

    let sub: string | undefined;
    try {
      const muatan = await this.jwt.verifyAsync<{ sub?: string }>(token);
      sub = muatan.sub;
    } catch {
      throw new UnauthorizedException("Sesi berakhir. Silakan masuk lagi.");
    }

    if (!sub) {
      throw new UnauthorizedException("Sesi berakhir. Silakan masuk lagi.");
    }

    const user = await this.prisma.user.findUnique({
      where: { id: sub },
      select: {
        id: true,
        email: true,
        nama: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException("Sesi tidak valid. Silakan masuk lagi.");
    }
    if (!user.isActive) {
      throw new UnauthorizedException(
        "Akun Anda dinonaktifkan. Hubungi Admin AUTONEX.",
      );
    }

    req.pengguna = {
      id: user.id,
      email: user.email,
      nama: user.nama,
      role: user.role,
    };
    return true;
  }
}
