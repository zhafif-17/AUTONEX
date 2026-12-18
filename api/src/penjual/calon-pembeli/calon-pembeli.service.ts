import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { StatusIklan, StatusPenawaran } from "@prisma/client";
import type { PenggunaSesi } from "../../auth/auth.types";
import { PrismaService } from "../../prisma/prisma.service";

const ID_VALID = /^[a-zA-Z0-9_-]{1,64}$/;

type Sumber = "CHAT" | "PENAWARAN" | "TEST_DRIVE";

type MobilRingkas = {
  id: string;
  slug: string;
  model: string;
  tahun: number;
  harga: number;
  status: StatusIklan;
  merk: { nama: string; slug: string };
  fotoUtama: string | null;
};

type MobilCalon = MobilRingkas & {
  sumber: Sumber[];
  aktivitasTerakhir: Date;
};

type CalonPembeliItem = {
  pembeli: {
    id: string;
    nama: string;
    nomorTelepon: string | null;
  };
  sumber: Sumber[];
  aktivitasTerakhir: Date;
  mobil: Map<string, MobilCalon>;
  percakapan: Array<{
    id: string;
    mobilId: string;
    jumlahPesan: number;
    pesanTerakhir: { id: string; isi: string; createdAt: Date } | null;
    createdAt: Date;
  }>;
  penawaran: Array<{
    id: string;
    mobilId: string;
    nominal: number;
    status: StatusPenawaran;
    ditanggapiAt: Date | null;
    createdAt: Date;
  }>;
  testDrive: Array<{
    id: string;
    mobilId: string;
    nama: string;
    nomorTelepon: string;
    tanggal: string;
    jam: string;
    catatan: string | null;
    createdAt: Date;
  }>;
};

const PILIH_MOBIL_RINGKAS = {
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
};

function ringkasMobil(mobil: {
  id: string;
  slug: string;
  model: string;
  tahun: number;
  harga: unknown;
  status: StatusIklan;
  merk: { nama: string; slug: string };
  foto: Array<{ url: string }>;
}): MobilRingkas {
  return {
    id: mobil.id,
    slug: mobil.slug,
    model: mobil.model,
    tahun: mobil.tahun,
    harga: Number(mobil.harga),
    status: mobil.status,
    merk: mobil.merk,
    fotoUtama: mobil.foto[0]?.url ?? null,
  };
}

function lebihBaru(kiri: Date, kanan: Date): Date {
  return kiri.getTime() >= kanan.getTime() ? kiri : kanan;
}

@Injectable()
export class CalonPembeliService {
  constructor(private readonly prisma: PrismaService) {}

  async daftar(aktor: PenggunaSesi, mobilId?: string) {
    if (mobilId !== undefined && mobilId !== "") {
      if (!ID_VALID.test(mobilId)) {
        throw new BadRequestException("ID mobil tidak valid.");
      }

      const milik = await this.prisma.mobil.findFirst({
        where: { id: mobilId, penjualId: aktor.id },
        select: { id: true },
      });
      if (!milik) {
        throw new NotFoundException("Iklan tidak ditemukan.");
      }
    }

    const filterMobil = mobilId ? { mobilId } : {};

    const [percakapan, penawaran, testDrive] = await Promise.all([
      this.prisma.percakapan.findMany({
        where: { penjualId: aktor.id, ...filterMobil },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          mobilId: true,
          pembeliId: true,
          createdAt: true,
          pembeli: { select: { id: true, nama: true, nomorTelepon: true } },
          mobil: { select: PILIH_MOBIL_RINGKAS },
          pesan: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { id: true, isi: true, createdAt: true },
          },
          _count: { select: { pesan: true } },
        },
      }),
      this.prisma.penawaran.findMany({
        where: { mobil: { penjualId: aktor.id }, ...filterMobil },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          mobilId: true,
          pembeliId: true,
          nominal: true,
          status: true,
          ditanggapiAt: true,
          createdAt: true,
          pembeli: { select: { id: true, nama: true, nomorTelepon: true } },
          mobil: { select: PILIH_MOBIL_RINGKAS },
        },
      }),
      this.prisma.permintaanTestDrive.findMany({
        where: { mobil: { penjualId: aktor.id }, ...filterMobil },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          mobilId: true,
          pembeliId: true,
          nama: true,
          nomorTelepon: true,
          tanggal: true,
          jam: true,
          catatan: true,
          createdAt: true,
          pembeli: { select: { id: true, nama: true, nomorTelepon: true } },
          mobil: { select: PILIH_MOBIL_RINGKAS },
        },
      }),
    ]);

    const peta = new Map<string, CalonPembeliItem>();

    const pastikan = (
      pembeli: { id: string; nama: string; nomorTelepon: string | null },
      mobil: Parameters<typeof ringkasMobil>[0],
      waktu: Date,
      sumber: Sumber,
    ) => {
      let entri = peta.get(pembeli.id);

      if (!entri) {
        entri = {
          pembeli: {
            id: pembeli.id,
            nama: pembeli.nama,
            nomorTelepon: pembeli.nomorTelepon,
          },
          sumber: [],
          aktivitasTerakhir: waktu,
          mobil: new Map(),
          percakapan: [],
          penawaran: [],
          testDrive: [],
        };
        peta.set(pembeli.id, entri);
      }

      if (!entri.pembeli.nomorTelepon && pembeli.nomorTelepon) {
        entri.pembeli.nomorTelepon = pembeli.nomorTelepon;
      }

      if (!entri.sumber.includes(sumber)) entri.sumber.push(sumber);
      entri.aktivitasTerakhir = lebihBaru(entri.aktivitasTerakhir, waktu);

      const mobilAda = entri.mobil.get(mobil.id);
      if (mobilAda) {
        if (!mobilAda.sumber.includes(sumber)) mobilAda.sumber.push(sumber);
        mobilAda.aktivitasTerakhir = lebihBaru(
          mobilAda.aktivitasTerakhir,
          waktu,
        );
      } else {
        entri.mobil.set(mobil.id, {
          ...ringkasMobil(mobil),
          sumber: [sumber],
          aktivitasTerakhir: waktu,
        });
      }

      return entri;
    };

    for (const item of percakapan) {
      const pesanTerakhir = item.pesan[0] ?? null;
      const waktu = pesanTerakhir?.createdAt ?? item.createdAt;
      const entri = pastikan(item.pembeli, item.mobil, waktu, "CHAT");
      entri.percakapan.push({
        id: item.id,
        mobilId: item.mobilId,
        jumlahPesan: item._count.pesan,
        pesanTerakhir,
        createdAt: item.createdAt,
      });
    }

    for (const item of penawaran) {
      const entri = pastikan(
        item.pembeli,
        item.mobil,
        item.createdAt,
        "PENAWARAN",
      );
      entri.penawaran.push({
        id: item.id,
        mobilId: item.mobilId,
        nominal: Number(item.nominal),
        status: item.status,
        ditanggapiAt: item.ditanggapiAt,
        createdAt: item.createdAt,
      });
    }

    for (const item of testDrive) {
      const entri = pastikan(
        item.pembeli,
        item.mobil,
        item.createdAt,
        "TEST_DRIVE",
      );
      if (!entri.pembeli.nomorTelepon && item.nomorTelepon) {
        entri.pembeli.nomorTelepon = item.nomorTelepon;
      }
      entri.testDrive.push({
        id: item.id,
        mobilId: item.mobilId,
        nama: item.nama,
        nomorTelepon: item.nomorTelepon,
        tanggal: item.tanggal.toISOString().slice(0, 10),
        jam: item.jam,
        catatan: item.catatan,
        createdAt: item.createdAt,
      });
    }

    const calonPembeli = [...peta.values()]
      .sort(
        (a, b) => b.aktivitasTerakhir.getTime() - a.aktivitasTerakhir.getTime(),
      )
      .map((entri) => ({
        ...entri,
        mobil: [...entri.mobil.values()].sort(
          (a, b) =>
            b.aktivitasTerakhir.getTime() - a.aktivitasTerakhir.getTime(),
        ),
      }));

    return {
      calonPembeli,
      ringkasan: {
        totalCalonPembeli: calonPembeli.length,
        totalMobil: new Set(
          calonPembeli.flatMap((item) => item.mobil.map((m) => m.id)),
        ).size,
        totalPercakapan: percakapan.length,
        totalPenawaran: penawaran.length,
        totalTestDrive: testDrive.length,
      },
    };
  }
}
