import { unlink } from "node:fs/promises";
import { basename, resolve } from "node:path";
import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma, Role } from "@prisma/client";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import type { DaftarPenggunaQueryDto } from "./dto/admin.dto";

const HARI_MS = 24 * 60 * 60 * 1000;

const PILIH_PENGGUNA = {
  id: true,
  email: true,
  nama: true,
  nomorTelepon: true,
  role: true,
  isActive: true,
  terakhirAktifAt: true,
  createdAt: true,
  profilPenjual: { select: { namaToko: true, kota: true } },
} as const;

@Injectable()
export class PenggunaService {
  private readonly logger = new Logger(PenggunaService.name);
  private readonly folderFoto = resolve(
    process.env.UPLOAD_DIR ?? "./uploads",
    "mobil",
  );

  constructor(private readonly prisma: PrismaService) {}

  async daftar(query: DaftarPenggunaQueryDto) {
    const halaman = query.halaman ?? 1;
    const perHalaman = query.perHalaman ?? 20;
    const sekarang = Date.now();
    const batas30Hari = new Date(sekarang - 30 * HARI_MS);
    const batas60Hari = new Date(sekarang - 60 * HARI_MS);

    const filterTerakhirAktif: Prisma.DateTimeFilter | undefined =
      query.tidakAktif === "30-60"
        ? { lte: batas30Hari, gte: batas60Hari }
        : query.tidakAktif === "30"
          ? { lte: batas30Hari }
          : query.tidakAktif === "60"
            ? { lte: batas60Hari }
            : undefined;

    const where: Prisma.UserWhereInput = {
      ...(query.peran ? { role: query.peran } : {}),
      ...(filterTerakhirAktif ? { terakhirAktifAt: filterTerakhirAktif } : {}),
      ...(query.cari
        ? {
            OR: [
              { nama: { contains: query.cari } },
              { email: { contains: query.cari } },
              { nomorTelepon: { contains: query.cari } },
            ],
          }
        : {}),
    };

    const [total, pengguna] = await this.prisma.$transaction([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        select: PILIH_PENGGUNA,
        orderBy: query.tidakAktif
          ? { terakhirAktifAt: "asc" }
          : { createdAt: "desc" },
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
      `Admin ${aktor.email || aktor.id} mengubah peran ${pengguna.email ?? pengguna.id} dari ${pengguna.role} menjadi ${peran}.`,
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
      `Admin ${aktor.email || aktor.id} ${isActive ? "mengaktifkan" : "menonaktifkan"} akun ${pengguna.email ?? pengguna.id}.`,
    );

    return hasil;
  }

  async hapus(aktor: PenggunaSesi, id: string) {
    if (aktor.id === id) {
      throw new ForbiddenException(
        "Admin tidak dapat menghapus akunnya sendiri.",
      );
    }

    const pengguna = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true },
    });
    if (!pengguna) throw new NotFoundException("Pengguna tidak ditemukan.");

    if (pengguna.role === "ADMIN") {
      throw new ForbiddenException("Akun Admin tidak dapat dihapus.");
    }

    const mobilPenjual = await this.prisma.mobil.findMany({
      where: { penjualId: id },
      select: { id: true, foto: { select: { url: true } } },
    });
    const mobilIds = mobilPenjual.map((item) => item.id);
    const urlFoto = mobilPenjual.flatMap((item) =>
      item.foto
        .map((foto) => foto.url)
        .filter((url) => url.startsWith("/uploads/mobil/")),
    );

    await this.prisma.$transaction(async (tx) => {
      await tx.ulasan.deleteMany({
        where: {
          OR: [
            { pembeliId: id },
            ...(mobilIds.length ? [{ mobilId: { in: mobilIds } }] : []),
            {
              penawaran: {
                OR: [
                  { pembeliId: id },
                  ...(mobilIds.length ? [{ mobilId: { in: mobilIds } }] : []),
                ],
              },
            },
          ],
        },
      });
      await tx.permintaanTestDrive.deleteMany({
        where: {
          OR: [
            { pembeliId: id },
            ...(mobilIds.length ? [{ mobilId: { in: mobilIds } }] : []),
          ],
        },
      });
      await tx.penawaran.deleteMany({
        where: {
          OR: [
            { pembeliId: id },
            ...(mobilIds.length ? [{ mobilId: { in: mobilIds } }] : []),
          ],
        },
      });
      await tx.pesan.deleteMany({
        where: {
          OR: [
            { pengirimId: id },
            {
              percakapan: {
                OR: [
                  { pembeliId: id },
                  { penjualId: id },
                  ...(mobilIds.length ? [{ mobilId: { in: mobilIds } }] : []),
                ],
              },
            },
          ],
        },
      });
      await tx.percakapan.deleteMany({
        where: {
          OR: [
            { pembeliId: id },
            { penjualId: id },
            ...(mobilIds.length ? [{ mobilId: { in: mobilIds } }] : []),
          ],
        },
      });
      await tx.wishlist.deleteMany({
        where: {
          OR: [
            { userId: id },
            ...(mobilIds.length ? [{ mobilId: { in: mobilIds } }] : []),
          ],
        },
      });
      if (mobilIds.length) {
        await tx.mobil.deleteMany({ where: { penjualId: id } });
      }
      await tx.profilPenjual.deleteMany({ where: { userId: id } });
      await tx.kodeVerifikasi.deleteMany({ where: { userId: id } });
      await tx.user.delete({ where: { id } });
    });

    await Promise.all(
      urlFoto.map(async (url) => {
        try {
          await unlink(resolve(this.folderFoto, basename(url)));
        } catch {
          // Abaikan jika berkas foto tidak ada di disk.
        }
      }),
    );

    this.logger.log(
      `Admin ${aktor.email || aktor.id} menghapus akun ${pengguna.email ?? pengguna.id}.`,
    );

    return { dihapus: true, id: pengguna.id };
  }
}
