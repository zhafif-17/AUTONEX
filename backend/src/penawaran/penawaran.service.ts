import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import type {
  BuatPenawaranDto,
  TanggapanPenawaranDto,
} from "./dto/penawaran.dto";

const formatRupiah = new Intl.NumberFormat("id-ID");

const PILIH_RIWAYAT = {
  id: true,
  nominal: true,
  status: true,
  ditanggapiAt: true,
  createdAt: true,
  updatedAt: true,
  mobil: {
    select: {
      id: true,
      slug: true,
      model: true,
      tahun: true,
      harga: true,
      status: true,
      merk: { select: { nama: true, slug: true } },
      foto: {
        orderBy: { urutan: "asc" as const },
        take: 1,
        select: { url: true },
      },
      penjual: {
        select: { profilPenjual: { select: { namaToko: true } } },
      },
    },
  },
  ulasan: { select: { id: true } },
};

const PILIH_MASUK = {
  id: true,
  nominal: true,
  status: true,
  ditanggapiAt: true,
  createdAt: true,
  updatedAt: true,
  mobil: {
    select: {
      id: true,
      slug: true,
      model: true,
      tahun: true,
      harga: true,
      status: true,
      merk: { select: { nama: true, slug: true } },
      foto: {
        orderBy: { urutan: "asc" as const },
        take: 1,
        select: { url: true },
      },
    },
  },
  pembeli: { select: { id: true, nama: true, nomorTelepon: true } },
};

type BarisRiwayat = Prisma.PenawaranGetPayload<{
  select: typeof PILIH_RIWAYAT;
}>;
type BarisMasuk = Prisma.PenawaranGetPayload<{ select: typeof PILIH_MASUK }>;

function ringkasRiwayat(item: BarisRiwayat) {
  return {
    id: item.id,
    nominal: Number(item.nominal),
    status: item.status,
    ditanggapiAt: item.ditanggapiAt,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    sudahDiulas: Boolean(item.ulasan),
    mobil: {
      id: item.mobil.id,
      slug: item.mobil.slug,
      model: item.mobil.model,
      tahun: item.mobil.tahun,
      harga: Number(item.mobil.harga),
      status: item.mobil.status,
      merk: item.mobil.merk,
      fotoUtama: item.mobil.foto[0]?.url ?? null,
      namaToko: item.mobil.penjual.profilPenjual?.namaToko ?? null,
    },
  };
}

function ringkasMasuk(item: BarisMasuk) {
  return {
    id: item.id,
    nominal: Number(item.nominal),
    status: item.status,
    ditanggapiAt: item.ditanggapiAt,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    mobil: {
      id: item.mobil.id,
      slug: item.mobil.slug,
      model: item.mobil.model,
      tahun: item.mobil.tahun,
      harga: Number(item.mobil.harga),
      status: item.mobil.status,
      merk: item.mobil.merk,
      fotoUtama: item.mobil.foto[0]?.url ?? null,
    },
    pembeli: item.pembeli,
  };
}

@Injectable()
export class PenawaranService {
  constructor(private readonly prisma: PrismaService) {}

  async buat(aktor: PenggunaSesi, dto: BuatPenawaranDto) {
    const mobil = await this.prisma.mobil.findUnique({
      where: { id: dto.mobilId },
      select: {
        id: true,
        slug: true,
        harga: true,
        status: true,
        penjualId: true,
      },
    });

    if (!mobil) {
      throw new NotFoundException("Iklan tidak ditemukan.");
    }

    if (mobil.penjualId === aktor.id) {
      throw new ForbiddenException("Anda tidak dapat menawar iklan sendiri.");
    }

    if (mobil.status !== "AKTIF") {
      throw new BadRequestException("Iklan tidak tersedia.");
    }

    const batas = Number(mobil.harga) * 10;
    if (dto.nominal > batas) {
      throw new BadRequestException(
        `Nominal penawaran maksimal 10 kali harga mobil (Rp${formatRupiah.format(batas)}).`,
      );
    }

    const penawaran = await this.prisma.penawaran.create({
      data: {
        mobilId: mobil.id,
        pembeliId: aktor.id,
        nominal: dto.nominal,
        status: "PENDING",
      },
      select: PILIH_RIWAYAT,
    });

    return {
      pesan:
        "Penawaran Anda terkirim. Penjual akan menanggapinya di halaman Riwayat Aktivitas.",
      penawaran: ringkasRiwayat(penawaran),
    };
  }

  async riwayat(aktor: PenggunaSesi) {
    const baris = await this.prisma.penawaran.findMany({
      where: { pembeliId: aktor.id },
      orderBy: { createdAt: "desc" },
      select: PILIH_RIWAYAT,
    });

    return baris.map(ringkasRiwayat);
  }

  async masuk(aktor: PenggunaSesi) {
    const baris = await this.prisma.penawaran.findMany({
      where: { mobil: { penjualId: aktor.id } },
      orderBy: { createdAt: "desc" },
      select: PILIH_MASUK,
    });

    return baris.map(ringkasMasuk);
  }

  async tanggapi(aktor: PenggunaSesi, id: string, dto: TanggapanPenawaranDto) {
    const penawaran = await this.prisma.penawaran.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        mobil: { select: { penjualId: true } },
      },
    });

    if (!penawaran || penawaran.mobil.penjualId !== aktor.id) {
      throw new NotFoundException("Penawaran tidak ditemukan.");
    }

    if (penawaran.status !== "PENDING") {
      throw new ConflictException("Penawaran sudah ditanggapi.");
    }

    const hasil = await this.prisma.penawaran.updateMany({
      where: { id, status: "PENDING" },
      data: { status: dto.status, ditanggapiAt: new Date() },
    });

    if (hasil.count === 0) {
      throw new ConflictException("Penawaran sudah ditanggapi.");
    }

    const terbaru = await this.prisma.penawaran.findUniqueOrThrow({
      where: { id },
      select: PILIH_MASUK,
    });

    return ringkasMasuk(terbaru);
  }
}
