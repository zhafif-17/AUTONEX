import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import type { BuatTestDriveDto } from "./dto/test-drive.dto";

const PILIH_TEST_DRIVE = {
  id: true,
  mobilId: true,
  nama: true,
  nomorTelepon: true,
  tanggal: true,
  jam: true,
  catatan: true,
  createdAt: true,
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
  pembeli: { select: { id: true, nama: true } },
};

type BarisTestDrive = Prisma.PermintaanTestDriveGetPayload<{
  select: typeof PILIH_TEST_DRIVE;
}>;

function ringkas(item: BarisTestDrive) {
  return {
    id: item.id,
    mobilId: item.mobilId,
    nama: item.nama,
    nomorTelepon: item.nomorTelepon,
    tanggal: item.tanggal.toISOString().slice(0, 10),
    jam: item.jam,
    catatan: item.catatan,
    createdAt: item.createdAt,
    pembeli: item.pembeli,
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
  };
}

function hariIniLokal(): string {
  const sekarang = new Date();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");
  return `${sekarang.getFullYear()}-${bulan}-${hari}`;
}

function tanggalDariIso(nilai: string): Date {
  const [tahun, bulan, hari] = nilai.split("-").map(Number);
  const tanggal = new Date(Date.UTC(tahun, bulan - 1, hari));

  if (
    tanggal.getUTCFullYear() !== tahun ||
    tanggal.getUTCMonth() !== bulan - 1 ||
    tanggal.getUTCDate() !== hari
  ) {
    throw new BadRequestException("Tanggal tidak valid.");
  }

  return tanggal;
}

function menitDariJam(jam: string): number {
  const [j, m] = jam.split(":").map(Number);
  return j * 60 + m;
}

@Injectable()
export class TestDriveService {
  constructor(private readonly prisma: PrismaService) {}

  async buat(aktor: PenggunaSesi, dto: BuatTestDriveDto) {
    const mobil = await this.prisma.mobil.findUnique({
      where: { id: dto.mobilId },
      select: { id: true, slug: true, status: true, penjualId: true },
    });

    if (!mobil) {
      throw new NotFoundException("Iklan tidak ditemukan.");
    }

    if (mobil.penjualId === aktor.id) {
      throw new ForbiddenException(
        "Anda tidak dapat meminta test drive iklan sendiri.",
      );
    }

    if (mobil.status !== "AKTIF") {
      throw new BadRequestException("Iklan tidak tersedia.");
    }

    if (dto.tanggal <= hariIniLokal()) {
      throw new BadRequestException("Pilih tanggal mulai besok.");
    }

    const menit = menitDariJam(dto.jam);
    if (menit < 8 * 60 || menit > 17 * 60) {
      throw new BadRequestException("Jam harus antara 08:00 dan 17:00.");
    }

    const tanggal = tanggalDariIso(dto.tanggal);
    const catatan = dto.catatan ? dto.catatan : null;

    const testDrive = await this.prisma.permintaanTestDrive.create({
      data: {
        mobilId: mobil.id,
        pembeliId: aktor.id,
        nama: dto.nama,
        nomorTelepon: dto.nomorTelepon,
        tanggal,
        jam: dto.jam,
        catatan,
      },
      select: PILIH_TEST_DRIVE,
    });

    return {
      pesan: "Permintaan test drive terkirim.",
      testDrive: ringkas(testDrive),
    };
  }

  async masuk(aktor: PenggunaSesi) {
    const baris = await this.prisma.permintaanTestDrive.findMany({
      where: { mobil: { penjualId: aktor.id } },
      orderBy: { createdAt: "desc" },
      select: PILIH_TEST_DRIVE,
    });

    return baris.map(ringkas);
  }
}
