import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

const PILIH_WISHLIST = {
  id: true,
  mobilId: true,
  createdAt: true,
  mobil: {
    select: {
      id: true,
      slug: true,
      model: true,
      tahun: true,
      transmisi: true,
      harga: true,
      kilometer: true,
      kota: true,
      status: true,
      merk: { select: { id: true, nama: true, slug: true } },
      foto: {
        orderBy: { urutan: "asc" as const },
        take: 1,
        select: { url: true },
      },
      penjual: {
        select: {
          id: true,
          profilPenjual: { select: { namaToko: true, kota: true } },
        },
      },
    },
  },
};

type BarisWishlist = Prisma.WishlistGetPayload<{
  select: typeof PILIH_WISHLIST;
}>;

function ringkasWishlist(item: BarisWishlist) {
  const tersedia = item.mobil.status === "AKTIF";
  return {
    id: item.id,
    mobilId: item.mobilId,
    createdAt: item.createdAt,
    tersedia,
    keterangan: tersedia ? null : "Tidak tersedia",
    mobil: {
      id: item.mobil.id,
      slug: item.mobil.slug,
      model: item.mobil.model,
      tahun: item.mobil.tahun,
      transmisi: item.mobil.transmisi,
      harga: Number(item.mobil.harga),
      kilometer: item.mobil.kilometer,
      kota: item.mobil.kota,
      status: item.mobil.status,
      merk: item.mobil.merk,
      fotoUtama: item.mobil.foto[0]?.url ?? null,
      penjual: tersedia
        ? {
            id: item.mobil.penjual.id,
            namaToko: item.mobil.penjual.profilPenjual?.namaToko ?? null,
            kota: item.mobil.penjual.profilPenjual?.kota ?? item.mobil.kota,
          }
        : null,
    },
  };
}

@Injectable()
export class WishlistService {
  constructor(private readonly prisma: PrismaService) {}

  async daftar(userId: string) {
    const baris = await this.prisma.wishlist.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: PILIH_WISHLIST,
    });

    return baris.map(ringkasWishlist);
  }

  async tambah(userId: string, mobilId: string) {
    const mobil = await this.prisma.mobil.findUnique({
      where: { id: mobilId },
      select: { id: true, status: true },
    });

    if (!mobil) {
      throw new NotFoundException("Iklan tidak ditemukan.");
    }

    const sudahTersimpan = await this.prisma.wishlist.findUnique({
      where: { userId_mobilId: { userId, mobilId } },
      select: PILIH_WISHLIST,
    });

    if (sudahTersimpan) {
      return {
        sudahAda: true,
        item: ringkasWishlist(sudahTersimpan),
      };
    }

    if (mobil.status !== "AKTIF") {
      throw new BadRequestException("Iklan tidak tersedia.");
    }

    try {
      const baru = await this.prisma.wishlist.create({
        data: { userId, mobilId },
        select: PILIH_WISHLIST,
      });

      return {
        sudahAda: false,
        item: ringkasWishlist(baru),
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const ada = await this.prisma.wishlist.findUnique({
          where: { userId_mobilId: { userId, mobilId } },
          select: PILIH_WISHLIST,
        });
        if (ada) {
          return {
            sudahAda: true,
            item: ringkasWishlist(ada),
          };
        }
      }
      throw error;
    }
  }

  async hapus(userId: string, mobilId: string) {
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(mobilId)) {
      throw new NotFoundException("Mobil tidak ditemukan di wishlist.");
    }

    const hasil = await this.prisma.wishlist.deleteMany({
      where: { userId, mobilId },
    });

    if (hasil.count === 0) {
      throw new NotFoundException("Mobil tidak ditemukan di wishlist.");
    }

    return { dihapus: true, mobilId };
  }
}
