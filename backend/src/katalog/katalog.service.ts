import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import type { FilterKatalogDto } from "./dto/filter-katalog.dto";

@Injectable()
export class KatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async daftar(filter: FilterKatalogDto) {
    if (
      filter.tahunDari !== undefined &&
      filter.tahunSampai !== undefined &&
      filter.tahunDari > filter.tahunSampai
    ) {
      throw new BadRequestException(
        "Tahun dari tidak boleh lebih besar dari tahun sampai.",
      );
    }

    const where: Prisma.MobilWhereInput = {
      status: "AKTIF",
      ...(filter.transmisi ? { transmisi: filter.transmisi } : {}),
      ...(filter.tahunDari !== undefined || filter.tahunSampai !== undefined
        ? {
            tahun: {
              ...(filter.tahunDari !== undefined
                ? { gte: filter.tahunDari }
                : {}),
              ...(filter.tahunSampai !== undefined
                ? { lte: filter.tahunSampai }
                : {}),
            },
          }
        : {}),
      ...(filter.merk && filter.merk.length > 0
        ? { merk: { slug: { in: filter.merk } } }
        : {}),
    };

    const [mobil, merk] = await Promise.all([
      this.prisma.mobil.findMany({
        where,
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
          inspeksi: {
            select: { pernahKecelakaan: true, tanggalInspeksi: true },
          },
          penjual: {
            select: {
              id: true,
              profilPenjual: { select: { namaToko: true, kota: true } },
            },
          },
        },
      }),
      this.prisma.merk.findMany({
        orderBy: { nama: "asc" },
        select: { id: true, nama: true, slug: true },
      }),
    ]);

    return {
      mobil: mobil.map((item) => ({
        id: item.id,
        slug: item.slug,
        model: item.model,
        tahun: item.tahun,
        transmisi: item.transmisi,
        harga: Number(item.harga),
        kilometer: item.kilometer,
        kota: item.kota,
        merk: item.merk,
        fotoUtama: item.foto[0]?.url ?? null,
        punyaInspeksi: Boolean(item.inspeksi),
        pernahKecelakaan: item.inspeksi?.pernahKecelakaan ?? null,
        penjual: {
          id: item.penjual.id,
          namaToko: item.penjual.profilPenjual?.namaToko ?? null,
          kota: item.penjual.profilPenjual?.kota ?? item.kota,
        },
        createdAt: item.createdAt,
      })),
      merk,
    };
  }

  async detail(slug: string, pengguna?: PenggunaSesi) {
    if (!/^[a-z0-9-]{1,160}$/.test(slug)) {
      throw new NotFoundException("Iklan tidak ditemukan.");
    }

    const mobil = await this.prisma.mobil.findUnique({
      where: { slug },
      select: {
        id: true,
        penjualId: true,
        slug: true,
        model: true,
        tahun: true,
        transmisi: true,
        harga: true,
        kilometer: true,
        kota: true,
        deskripsi: true,
        status: true,
        jumlahDilihat: true,
        createdAt: true,
        updatedAt: true,
        merk: { select: { id: true, nama: true, slug: true } },
        foto: {
          orderBy: { urutan: "asc" },
          select: { id: true, url: true, urutan: true },
        },
        inspeksi: {
          select: {
            kondisiMesin: true,
            kondisiBodi: true,
            kondisiInterior: true,
            kondisiKakiKaki: true,
            pernahKecelakaan: true,
            nomorSertifikat: true,
            tanggalInspeksi: true,
            catatan: true,
          },
        },
        penjual: {
          select: {
            id: true,
            profilPenjual: {
              select: { namaToko: true, kota: true, nomorTelepon: true },
            },
          },
        },
      },
    });

    if (!mobil) {
      throw new NotFoundException("Iklan tidak ditemukan.");
    }

    // PRD Bab 6 bagian A & Task 2.8: iklan NONAKTIF/TERJUAL tidak membuka data penjual.
    if (mobil.status !== "AKTIF") {
      return {
        tersedia: false as const,
        status: mobil.status,
        pesan: "Iklan tidak tersedia",
        mobil: null,
      };
    }

    const bukanPemilik = !pengguna || pengguna.id !== mobil.penjualId;
    let jumlahDilihat = mobil.jumlahDilihat;

    if (bukanPemilik) {
      const diperbarui = await this.prisma.mobil.update({
        where: { id: mobil.id },
        data: { jumlahDilihat: { increment: 1 } },
        select: { jumlahDilihat: true },
      });
      jumlahDilihat = diperbarui.jumlahDilihat;
    }

    return {
      tersedia: true as const,
      status: mobil.status,
      pesan: null,
      mobil: {
        id: mobil.id,
        slug: mobil.slug,
        model: mobil.model,
        tahun: mobil.tahun,
        transmisi: mobil.transmisi,
        harga: Number(mobil.harga),
        kilometer: mobil.kilometer,
        kota: mobil.kota,
        deskripsi: mobil.deskripsi,
        status: mobil.status,
        jumlahDilihat,
        merk: mobil.merk,
        foto: mobil.foto,
        inspeksi: mobil.inspeksi
          ? {
              ...mobil.inspeksi,
              tanggalInspeksi: mobil.inspeksi.tanggalInspeksi
                .toISOString()
                .slice(0, 10),
            }
          : null,
        penjual: {
          id: mobil.penjual.id,
          namaToko: mobil.penjual.profilPenjual?.namaToko ?? null,
          kota: mobil.penjual.profilPenjual?.kota ?? mobil.kota,
          nomorTelepon: mobil.penjual.profilPenjual?.nomorTelepon ?? null,
        },
        adalahPemilik: Boolean(pengguna && pengguna.id === mobil.penjualId),
        createdAt: mobil.createdAt,
        updatedAt: mobil.updatedAt,
      },
    };
  }
}
