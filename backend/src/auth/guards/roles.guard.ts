import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Role } from "@prisma/client";
import type { Request } from "express";
import { KUNCI_PERAN } from "../decorators/peran.decorator";

/** Memeriksa peran pengguna yang sudah lolos JwtAuthGuard. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const peranDiizinkan = this.reflector.getAllAndOverride<Role[]>(
      KUNCI_PERAN,
      [context.getHandler(), context.getClass()],
    );

    if (!peranDiizinkan || peranDiizinkan.length === 0) return true;

    const req = context.switchToHttp().getRequest<Request>();
    const pengguna = req.pengguna;

    if (!pengguna) {
      throw new UnauthorizedException(
        "Anda belum masuk. Silakan masuk dengan Google.",
      );
    }

    if (!peranDiizinkan.includes(pengguna.role)) {
      throw new ForbiddenException("Anda tidak memiliki akses.");
    }

    return true;
  }
}
