import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import type { PenggunaSesi } from "../auth/auth.types";
import {
  normalisasiNomorTelepon,
  variasiNomorTelepon,
} from "../common/identitas";
import { PrismaService } from "../prisma/prisma.service";
import type { SimpanProfilPenjualDto, UbahProfilDto } from "./dto/profil.dto";

/**
 * Profil penjual dianggap lengkap bila nama toko dan kota minimal 3 karakter
 * serta nomor telepon 10 sampai 15 digit. Nomor contoh bertanda X dari data
 * dummy Tahap 1 tetap dihitung lengkap agar halaman publik dapat dipreview.
 */
export function apakahProfilPenjualLengkap(
  profil:
    { namaToko: string; kota: string; nomorTelepon: string } | null | undefined,
): boolean {
  if (!profil) return false;
  const telepon = profil.nomorTelepon.trim();
  return (
    profil.namaToko.trim().length >= 3 &&
    profil.kota.trim().length >= 3 &&
    telepon.length >= 10 &&
    telepon.length <= 15
  );
}

@Injectable()
export class ProfilService {
  private readonly logger = new Logger(ProfilService.name);

  constructor(private readonly prisma: PrismaService) {}

  async ambilProfilSaya(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        nama: true,
        nomorTelepon: true,
        role: true,
        createdAt: true,
        profilPenjual: {
          select: {
            id: true,
            namaToko: true,
            kota: true,
            nomorTelepon: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException("Akun tidak ditemukan.");
    }

    return user;
  }

  async ubahProfilSaya(userId: string, dto: UbahProfilDto) {
    let nomorTelepon: string | null | undefined;
    if (dto.nomorTelepon !== undefined) {
      if (!dto.nomorTelepon) {
        nomorTelepon = null;
      } else {
        const nomor = normalisasiNomorTelepon(dto.nomorTelepon);
        if (!nomor) {
          throw new BadRequestException(
            "Nomor telepon harus 10 sampai 15 digit angka.",
          );
        }
        const bentrok = await this.prisma.user.findFirst({
          where: {
            id: { not: userId },
            nomorTelepon: { in: variasiNomorTelepon(nomor) },
          },
          select: { id: true },
        });
        if (bentrok) {
          throw new ConflictException(
            "Nomor telepon sudah digunakan akun lain.",
          );
        }
        nomorTelepon = nomor;
      }
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.nama !== undefined ? { nama: dto.nama } : {}),
        ...(nomorTelepon !== undefined ? { nomorTelepon } : {}),
      },
      select: {
        id: true,
        email: true,
        nama: true,
        nomorTelepon: true,
        role: true,
        createdAt: true,
        profilPenjual: {
          select: {
            id: true,
            namaToko: true,
            kota: true,
            nomorTelepon: true,
          },
        },
      },
    });

    return user;
  }

  async ambilProfilPenjual(userId: string) {
    const profil = await this.prisma.profilPenjual.findUnique({
      where: { userId },
      select: {
        id: true,
        userId: true,
        namaToko: true,
        kota: true,
        nomorTelepon: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      profilPenjual: profil,
      lengkap: apakahProfilPenjualLengkap(profil),
    };
  }

  async simpanProfilPenjual(aktor: PenggunaSesi, dto: SimpanProfilPenjualDto) {
    const profil = await this.prisma.profilPenjual.upsert({
      where: { userId: aktor.id },
      update: {
        namaToko: dto.namaToko,
        kota: dto.kota,
        nomorTelepon: dto.nomorTelepon,
      },
      create: {
        userId: aktor.id,
        namaToko: dto.namaToko,
        kota: dto.kota,
        nomorTelepon: dto.nomorTelepon,
      },
      select: {
        id: true,
        userId: true,
        namaToko: true,
        kota: true,
        nomorTelepon: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    this.logger.log(
      `Penjual ${aktor.email || aktor.id} menyimpan profil toko "${profil.namaToko}".`,
    );

    return {
      profilPenjual: profil,
      lengkap: apakahProfilPenjualLengkap(profil),
    };
  }

  /** Dipakai modul iklan sebelum membuat iklan pertama (PRD Bab 6 bagian O). */
  async wajibProfilPenjualLengkap(userId: string) {
    const profil = await this.prisma.profilPenjual.findUnique({
      where: { userId },
      select: {
        id: true,
        namaToko: true,
        kota: true,
        nomorTelepon: true,
      },
    });

    if (!apakahProfilPenjualLengkap(profil)) {
      throw new ForbiddenException(
        "Lengkapi profil penjual sebelum membuat iklan.",
      );
    }

    return profil!;
  }

  /** Profil penjual publik: hanya nama toko, kota, telepon, mobil AKTIF, dan ulasan. */
  async profilPublik(penjualId: string) {
    const seller = await this.prisma.user.findFirst({
      where: {
        id: penjualId,
        role: "SELLER",
        isActive: true,
      },
      select: {
        id: true,
        profilPenjual: {
          select: {
            namaToko: true,
            kota: true,
            nomorTelepon: true,
          },
        },
      },
    });

    if (!seller || !apakahProfilPenjualLengkap(seller.profilPenjual)) {
      throw new NotFoundException("Profil penjual tidak ditemukan.");
    }

    const [mobilRows, ulasanRows] = await Promise.all([
      this.prisma.mobil.findMany({
        where: { penjualId: seller.id, status: "AKTIF" },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          slug: true,
          model: true,
          tahun: true,
          transmisi: true,
          harga: true,
          kilometer: true,
          kota: true,
          createdAt: true,
          merk: { select: { id: true, nama: true, slug: true } },
          foto: {
            orderBy: { urutan: "asc" },
            take: 1,
            select: { id: true, url: true, urutan: true },
          },
        },
      }),
      this.prisma.ulasan.findMany({
        where: { mobil: { penjualId: seller.id } },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          rating: true,
          komentar: true,
          createdAt: true,
          pembeli: { select: { nama: true } },
          mobil: {
            select: {
              id: true,
              slug: true,
              model: true,
              tahun: true,
              merk: { select: { nama: true } },
            },
          },
        },
      }),
    ]);

    return {
      penjual: {
        id: seller.id,
        namaToko: seller.profilPenjual!.namaToko,
        kota: seller.profilPenjual!.kota,
        nomorTelepon: seller.profilPenjual!.nomorTelepon,
      },
      mobil: mobilRows.map((item) => ({
        ...item,
        harga: Number(item.harga),
      })),
      ulasan: ulasanRows.map((item) => ({
        id: item.id,
        rating: item.rating,
        komentar: item.komentar,
        createdAt: item.createdAt,
        namaPembeli: item.pembeli.nama,
        mobil: {
          id: item.mobil.id,
          slug: item.mobil.slug,
          merk: item.mobil.merk.nama,
          model: item.mobil.model,
          tahun: item.mobil.tahun,
        },
      })),
    };
  }
}
