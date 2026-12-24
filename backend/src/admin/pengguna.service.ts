import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import type { Role } from "@prisma/client";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import type { DaftarPenggunaQueryDto } from "./dto/admin.dto";

const PILIH_PENGGUNA = {
  id: true,
  email: true,
  nama: true,
  nomorTelepon: true,
  role: true,
  isActive: true,
  createdAt: true,
  profilPenjual: { select: { namaToko: true, kota: true } },
} as const;

@Injectable()
export class PenggunaService {
  private readonly logger = new Logger(PenggunaService.name);

  constructor(private readonly prisma: PrismaService) {}

  async daftar(query: DaftarPenggunaQueryDto) {
    const halaman = query.halaman ?? 1;
    const perHalaman = query.perHalaman ?? 20;
    const where = {
      ...(query.peran ? { role: query.peran } : {}),
      ...(query.cari
        ? {
            OR: [
              { nama: { contains: query.cari } },
              { email: { contains: query.cari } },
            ],
          }
        : {}),
    };

    const [total, pengguna] = await this.prisma.$transaction([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        select: PILIH_PENGGUNA,
        orderBy: { createdAt: "desc" },
        skip: (halaman - 1) * perHalaman,
        take: perHalaman,
      }),
    ]);

    return {
      pengguna,
      total,
      halaman,
      perHalaman,
      totalHalaman: Math.max(1, Math.ceil(total / perHalaman)),
    };
  }

  async ubahPeran(
    aktor: PenggunaSesi,
    id: string,
    peran: Extract<Role, "BUYER" | "SELLER">,
  ) {
    if (aktor.id === id) {
      throw new ForbiddenException(
        "Admin tidak dapat mengubah perannya sendiri.",
      );
    }

    const pengguna = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true },
    });
    if (!pengguna) throw new NotFoundException("Pengguna tidak ditemukan.");

    if (pengguna.role === "ADMIN") {
      throw new ForbiddenException("Peran Admin tidak dapat diubah.");
    }
    if (pengguna.role === peran) {
      return this.prisma.user.findUniqueOrThrow({
        where: { id },
        select: PILIH_PENGGUNA,
      });
    }

    const hasil = await this.prisma.user.update({
      where: { id },
      data: { role: peran },
      select: PILIH_PENGGUNA,
    });

    this.logger.log(
      `Admin ${aktor.email} mengubah peran ${pengguna.email} dari ${pengguna.role} menjadi ${peran}.`,
    );

    return hasil;
  }

  async ubahStatus(aktor: PenggunaSesi, id: string, isActive: boolean) {
    if (aktor.id === id) {
      throw new ForbiddenException(
        "Admin tidak dapat menonaktifkan akunnya sendiri.",
      );
    }

    const pengguna = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, isActive: true },
    });
    if (!pengguna) throw new NotFoundException("Pengguna tidak ditemukan.");

    if (pengguna.isActive === isActive) {
      return this.prisma.user.findUniqueOrThrow({
        where: { id },
        select: PILIH_PENGGUNA,
      });
    }

    const hasil = await this.prisma.user.update({
      where: { id },
      data: { isActive },
      select: PILIH_PENGGUNA,
    });

    this.logger.log(
      `Admin ${aktor.email} ${isActive ? "mengaktifkan" : "menonaktifkan"} akun ${pengguna.email}.`,
    );

    return hasil;
  }
}
