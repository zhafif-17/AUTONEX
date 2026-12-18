import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import { apakahProfilPenjualLengkap } from "../profil/profil.service";
import type { BuatUlasanDto } from "./dto/ulasan.dto";

const ID_VALID = /^[a-zA-Z0-9_-]{1,64}$/;

const PILIH_ULASAN = {
  id: true,
  penawaranId: true,
  mobilId: true,
  rating: true,
  komentar: true,
  createdAt: true,
  pembeli: { select: { id: true, nama: true } },
  mobil: {
    select: {
      id: true,
      slug: true,
      model: true,
      tahun: true,
      merk: { select: { nama: true, slug: true } },
    },
  },
};

type BarisUlasan = Prisma.UlasanGetPayload<{ select: typeof PILIH_ULASAN }>;

function ringkasUlasan(item: BarisUlasan) {
  return {
    id: item.id,
    penawaranId: item.penawaranId,
    mobilId: item.mobilId,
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
  };
}

function ringkasan(baris: BarisUlasan[]) {
  if (baris.length === 0) {
    return { jumlah: 0, rataRata: 0 };
  }

  const total = baris.reduce((jumlah, item) => jumlah + item.rating, 0);
  const rataRata = Math.round((total / baris.length) * 10) / 10;
  return { jumlah: baris.length, rataRata };
}

@Injectable()
export class UlasanService {
  constructor(private readonly prisma: PrismaService) {}

  async buat(aktor: PenggunaSesi, dto: BuatUlasanDto) {
    const penawaran = await this.prisma.penawaran.findUnique({
      where: { id: dto.penawaranId },
      select: {
        id: true,
        pembeliId: true,
        status: true,
        mobilId: true,
        mobil: { select: { status: true } },
      },
    });

    if (!penawaran || penawaran.pembeliId !== aktor.id) {
      throw new NotFoundException("Penawaran tidak ditemukan.");
    }

    if (penawaran.status !== "DITERIMA") {
      throw new BadRequestException(
        "Ulasan hanya dapat diberikan setelah penawaran diterima.",
      );
    }

    if (penawaran.mobil.status !== "TERJUAL") {
      throw new BadRequestException(
        "Ulasan hanya dapat diberikan setelah mobil berstatus Terjual.",
      );
    }

    const sudahAda = await this.prisma.ulasan.findUnique({
      where: { penawaranId: penawaran.id },
      select: { id: true },
    });

    if (sudahAda) {
      throw new ConflictException("Penawaran ini sudah diulas.");
    }

    try {
      const ulasan = await this.prisma.ulasan.create({
        data: {
          penawaranId: penawaran.id,
          mobilId: penawaran.mobilId,
          pembeliId: aktor.id,
          rating: dto.rating,
          komentar: dto.komentar ? dto.komentar : null,
        },
        select: PILIH_ULASAN,
      });

      return {
        pesan: "Ulasan berhasil disimpan.",
        ulasan: ringkasUlasan(ulasan),
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("Penawaran ini sudah diulas.");
      }
      throw error;
    }
  }

  async perPenjual(penjualId: string) {
    if (!ID_VALID.test(penjualId)) {
      throw new NotFoundException("Penjual tidak ditemukan.");
    }

    const penjual = await this.prisma.user.findFirst({
      where: { id: penjualId, role: "SELLER", isActive: true },
      select: {
        id: true,
        profilPenjual: {
          select: { namaToko: true, kota: true, nomorTelepon: true },
        },
      },
    });

    if (!penjual || !apakahProfilPenjualLengkap(penjual.profilPenjual)) {
      throw new NotFoundException("Penjual tidak ditemukan.");
    }

    const baris = await this.prisma.ulasan.findMany({
      where: { mobil: { penjualId: penjual.id } },
      orderBy: { createdAt: "desc" },
      select: PILIH_ULASAN,
    });

    return {
      ringkasan: ringkasan(baris),
      ulasan: baris.map(ringkasUlasan),
    };
  }
}
