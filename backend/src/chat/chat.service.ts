import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import type { BuatPercakapanDto } from "./dto/chat.dto";

const ID_VALID = /^[a-zA-Z0-9_-]{1,64}$/;
const PANJANG_PESAN = 1000;

const PILIH_PESAN = {
  id: true,
  percakapanId: true,
  pengirimId: true,
  isi: true,
  createdAt: true,
  pengirim: { select: { id: true, nama: true } },
};

const PILIH_PERCAKAPAN = {
  id: true,
  mobilId: true,
  pembeliId: true,
  penjualId: true,
  dibacaPembeliPada: true,
  dibacaPenjualPada: true,
  createdAt: true,
  pembeli: {
    select: {
      id: true,
      nama: true,
      profilPenjual: { select: { namaToko: true } },
    },
  },
  penjual: {
    select: {
      id: true,
      nama: true,
      profilPenjual: { select: { namaToko: true } },
    },
  },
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
  pesan: {
    orderBy: { createdAt: "desc" as const },
    take: 1,
    select: PILIH_PESAN,
  },
  _count: { select: { pesan: true } },
};

type BarisPesan = Prisma.PesanGetPayload<{ select: typeof PILIH_PESAN }>;
type BarisPercakapan = Prisma.PercakapanGetPayload<{
  select: typeof PILIH_PERCAKAPAN;
}>;

export function ringkasPesan(item: BarisPesan) {
  return {
    id: item.id,
    percakapanId: item.percakapanId,
    pengirimId: item.pengirimId,
    isi: item.isi,
    createdAt: item.createdAt,
    pengirim: item.pengirim,
  };
}

function pihak(user: BarisPercakapan["pembeli"]) {
  return {
    id: user.id,
    nama: user.nama,
    namaToko: user.profilPenjual?.namaToko ?? null,
  };
}

export function ringkasPercakapan(
  item: BarisPercakapan,
  userId: string,
  belumDibaca = 0,
) {
  const sebagaiPembeli = item.pembeliId === userId;
  const pesanTerakhir = item.pesan[0] ?? null;

  return {
    id: item.id,
    mobilId: item.mobilId,
    pembeliId: item.pembeliId,
    penjualId: item.penjualId,
    peran: sebagaiPembeli ? ("PEMBELI" as const) : ("PENJUAL" as const),
    createdAt: item.createdAt,
    lawanBicara: sebagaiPembeli ? pihak(item.penjual) : pihak(item.pembeli),
    jumlahPesan: item._count.pesan,
    belumDibaca,
    pesanTerakhir: pesanTerakhir ? ringkasPesan(pesanTerakhir) : null,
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

function waktuTerakhir(item: BarisPercakapan): number {
  const terakhir = item.pesan[0]?.createdAt ?? item.createdAt;
  return terakhir.getTime();
}

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  async buat(aktor: PenggunaSesi, dto: BuatPercakapanDto) {
    const mobil = await this.prisma.mobil.findUnique({
      where: { id: dto.mobilId },
      select: { id: true, status: true, penjualId: true },
    });

    if (!mobil) {
      throw new NotFoundException("Iklan tidak ditemukan.");
    }

    if (mobil.penjualId === aktor.id) {
      throw new ForbiddenException(
        "Anda tidak dapat menghubungi iklan milik sendiri.",
      );
    }

    const sudahAda = await this.prisma.percakapan.findUnique({
      where: {
        mobilId_pembeliId: { mobilId: mobil.id, pembeliId: aktor.id },
      },
      select: PILIH_PERCAKAPAN,
    });

    if (sudahAda) {
      return {
        sudahAda: true,
        percakapan: ringkasPercakapan(sudahAda, aktor.id),
      };
    }

    if (mobil.status !== "AKTIF") {
      throw new BadRequestException("Iklan tidak tersedia.");
    }

    try {
      const baru = await this.prisma.percakapan.create({
        data: {
          mobilId: mobil.id,
          pembeliId: aktor.id,
          penjualId: mobil.penjualId,
        },
        select: PILIH_PERCAKAPAN,
      });

      return {
        sudahAda: false,
        percakapan: ringkasPercakapan(baru, aktor.id),
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const ada = await this.prisma.percakapan.findUnique({
          where: {
            mobilId_pembeliId: { mobilId: mobil.id, pembeliId: aktor.id },
          },
          select: PILIH_PERCAKAPAN,
        });
        if (ada) {
          return {
            sudahAda: true,
            percakapan: ringkasPercakapan(ada, aktor.id),
          };
        }
      }
      throw error;
    }
  }

  async daftar(aktor: PenggunaSesi) {
    const baris = await this.prisma.percakapan.findMany({
      where: { OR: [{ pembeliId: aktor.id }, { penjualId: aktor.id }] },
      select: PILIH_PERCAKAPAN,
    });

    const ids = baris.map((item) => item.id);
    const pesanMasuk = ids.length
      ? await this.prisma.pesan.findMany({
          where: { percakapanId: { in: ids }, pengirimId: { not: aktor.id } },
          select: { percakapanId: true, createdAt: true },
        })
      : [];
    const petaPesan = new Map<string, Date[]>();
    for (const pesan of pesanMasuk) {
      const daftar = petaPesan.get(pesan.percakapanId) ?? [];
      daftar.push(pesan.createdAt);
      petaPesan.set(pesan.percakapanId, daftar);
    }

    return baris
      .sort((a, b) => waktuTerakhir(b) - waktuTerakhir(a))
      .map((item) => {
        const dibacaPada =
          item.pembeliId === aktor.id
            ? item.dibacaPembeliPada
            : item.dibacaPenjualPada;
        const belumDibaca = (petaPesan.get(item.id) ?? []).filter(
          (createdAt) => !dibacaPada || createdAt > dibacaPada,
        ).length;
        return ringkasPercakapan(item, aktor.id, belumDibaca);
      });
  }

  async jumlahBelumDibaca(aktor: PenggunaSesi) {
    const daftar = await this.daftar(aktor);
    return daftar.reduce((total, item) => total + item.belumDibaca, 0);
  }

  async tandaiDibaca(aktor: PenggunaSesi, percakapanId: string) {
    if (!ID_VALID.test(percakapanId)) {
      throw new NotFoundException("Percakapan tidak ditemukan.");
    }

    const item = await this.prisma.percakapan.findFirst({
      where: {
        id: percakapanId,
        OR: [{ pembeliId: aktor.id }, { penjualId: aktor.id }],
      },
      select: { id: true, pembeliId: true },
    });

    if (!item) {
      throw new NotFoundException("Percakapan tidak ditemukan.");
    }

    await this.prisma.percakapan.update({
      where: { id: item.id },
      data:
        item.pembeliId === aktor.id
          ? { dibacaPembeliPada: new Date() }
          : { dibacaPenjualPada: new Date() },
    });

    return { ok: true, jumlah: await this.jumlahBelumDibaca(aktor) };
  }

  async lawanId(percakapanId: string, userId: string): Promise<string | null> {
    if (!ID_VALID.test(percakapanId)) return null;
    const item = await this.prisma.percakapan.findUnique({
      where: { id: percakapanId },
      select: { pembeliId: true, penjualId: true },
    });
    if (!item) return null;
    if (item.pembeliId === userId) return item.penjualId;
    if (item.penjualId === userId) return item.pembeliId;
    return null;
  }

  async detail(aktor: PenggunaSesi, percakapanId: string) {
    if (!ID_VALID.test(percakapanId)) {
      throw new NotFoundException("Percakapan tidak ditemukan.");
    }

    const item = await this.prisma.percakapan.findFirst({
      where: {
        id: percakapanId,
        OR: [{ pembeliId: aktor.id }, { penjualId: aktor.id }],
      },
      select: {
        ...PILIH_PERCAKAPAN,
        pesan: {
          orderBy: { createdAt: "asc" as const },
          select: PILIH_PESAN,
        },
      },
    });

    if (!item) {
      throw new NotFoundException("Percakapan tidak ditemukan.");
    }

    const dibacaPada =
      item.pembeliId === aktor.id
        ? item.dibacaPembeliPada
        : item.dibacaPenjualPada;
    const belumDibaca = item.pesan.filter(
      (pesan) =>
        pesan.pengirimId !== aktor.id &&
        (!dibacaPada || pesan.createdAt > dibacaPada),
    ).length;

    return {
      ...ringkasPercakapan(item, aktor.id, belumDibaca),
      pesan: item.pesan.map(ringkasPesan),
    };
  }

  /** Dipakai gateway untuk memastikan pengguna anggota percakapan. */
  async anggota(percakapanId: string, userId: string): Promise<boolean> {
    if (!ID_VALID.test(percakapanId)) return false;

    const ada = await this.prisma.percakapan.findFirst({
      where: {
        id: percakapanId,
        OR: [{ pembeliId: userId }, { penjualId: userId }],
      },
      select: { id: true },
    });

    return Boolean(ada);
  }

  async kirimPesan(userId: string, percakapanId: string, isi: unknown) {
    if (typeof isi !== "string") {
      throw new BadRequestException("Pesan wajib berupa teks.");
    }

    const teks = isi.trim();
    if (teks.length === 0) {
      throw new BadRequestException("Pesan tidak boleh kosong.");
    }

    if (teks.length > PANJANG_PESAN) {
      throw new BadRequestException("Pesan maksimal 1000 karakter.");
    }

    if (!(await this.anggota(percakapanId, userId))) {
      throw new NotFoundException("Percakapan tidak ditemukan.");
    }

    const pesan = await this.prisma.pesan.create({
      data: { percakapanId, pengirimId: userId, isi: teks },
      select: PILIH_PESAN,
    });

    return ringkasPesan(pesan);
  }
}
