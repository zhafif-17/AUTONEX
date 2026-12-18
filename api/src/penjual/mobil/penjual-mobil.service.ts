import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { unlink } from "node:fs/promises";
import { basename, resolve } from "node:path";
import type { PenggunaSesi } from "../../auth/auth.types";
import { PrismaService } from "../../prisma/prisma.service";
import { ProfilService } from "../../profil/profil.service";
import type {
  BuatMobilDto,
  StatusMobilDto,
  UbahMobilDto,
} from "./dto/mobil.dto";
import type { SimpanInspeksiDto } from "./dto/inspeksi.dto";

const PILIH_MOBIL = {
  id: true,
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
      id: true,
      kondisiMesin: true,
      kondisiBodi: true,
      kondisiInterior: true,
      kondisiKakiKaki: true,
      pernahKecelakaan: true,
      nomorSertifikat: true,
      tanggalInspeksi: true,
      catatan: true,
      createdAt: true,
      updatedAt: true,
    },
  },
  _count: {
    select: {
      wishlist: true,
      penawaran: true,
      percakapan: true,
      testDrive: true,
    },
  },
} as const satisfies Prisma.MobilSelect;

type MobilPenjual = Prisma.MobilGetPayload<{ select: typeof PILIH_MOBIL }>;

function slugDasar(nama: string): string {
  return nama
    .toLocaleLowerCase("id")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 150);
}

function tanggalDariIso(nilai: string): Date {
  const [tahun, bulan, hari] = nilai.split("-").map(Number);
  const tanggal = new Date(Date.UTC(tahun, bulan - 1, hari));

  if (
    tanggal.getUTCFullYear() !== tahun ||
    tanggal.getUTCMonth() !== bulan - 1 ||
    tanggal.getUTCDate() !== hari
  ) {
    throw new BadRequestException("Tanggal inspeksi tidak valid.");
  }

  return tanggal;
}

function ringkasMobil(mobil: MobilPenjual) {
  return {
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
    merk: mobil.merk,
    foto: mobil.foto,
    punyaInspeksi: Boolean(mobil.inspeksi),
    inspeksi: mobil.inspeksi
      ? {
          id: mobil.inspeksi.id,
          kondisiMesin: mobil.inspeksi.kondisiMesin,
          kondisiBodi: mobil.inspeksi.kondisiBodi,
          kondisiInterior: mobil.inspeksi.kondisiInterior,
          kondisiKakiKaki: mobil.inspeksi.kondisiKakiKaki,
          pernahKecelakaan: mobil.inspeksi.pernahKecelakaan,
          nomorSertifikat: mobil.inspeksi.nomorSertifikat,
          tanggalInspeksi: mobil.inspeksi.tanggalInspeksi
            .toISOString()
            .slice(0, 10),
          catatan: mobil.inspeksi.catatan,
          createdAt: mobil.inspeksi.createdAt,
          updatedAt: mobil.inspeksi.updatedAt,
        }
      : null,
    statistik: {
      dilihat: mobil.jumlahDilihat,
      wishlist: mobil._count.wishlist,
      penawaran: mobil._count.penawaran,
      percakapan: mobil._count.percakapan,
      testDrive: mobil._count.testDrive,
    },
    createdAt: mobil.createdAt,
    updatedAt: mobil.updatedAt,
  };
}

@Injectable()
export class PenjualMobilService {
  private readonly logger = new Logger(PenjualMobilService.name);
  private readonly folderFoto = resolve(
    process.env.UPLOAD_DIR ?? "./uploads",
    "mobil",
  );

  constructor(
    private readonly prisma: PrismaService,
    private readonly profil: ProfilService,
  ) {}

  private urlFoto(namaBerkas: string): string {
    return `/uploads/mobil/${namaBerkas}`;
  }

  private async hapusBerkas(urls: string[]): Promise<void> {
    await Promise.all(
      urls.map(async (url) => {
        try {
          await unlink(resolve(this.folderFoto, basename(url)));
        } catch {
          // Berkas mungkin sudah tidak ada; hapus data tetap dilanjutkan.
        }
      }),
    );
  }

  private async slugUnik(dasar: string, kecualiId?: string): Promise<string> {
    const akar = slugDasar(dasar) || "mobil";
    let calon = akar;
    let nomor = 2;

    for (;;) {
      const bentrok = await this.prisma.mobil.findFirst({
        where: {
          slug: calon,
          ...(kecualiId ? { NOT: { id: kecualiId } } : {}),
        },
        select: { id: true },
      });
      if (!bentrok) return calon;
      calon = `${akar}-${nomor}`;
      nomor += 1;
    }
  }

  private async mobilMilik(aktor: PenggunaSesi, id: string) {
    const mobil = await this.prisma.mobil.findFirst({
      where: { id, penjualId: aktor.id },
      select: PILIH_MOBIL,
    });
    if (!mobil) throw new NotFoundException("Iklan tidak ditemukan.");
    return mobil;
  }

  async daftar(aktor: PenggunaSesi) {
    const mobil = await this.prisma.mobil.findMany({
      where: { penjualId: aktor.id },
      orderBy: { createdAt: "desc" },
      select: PILIH_MOBIL,
    });
    return mobil.map(ringkasMobil);
  }

  async detail(aktor: PenggunaSesi, id: string) {
    return ringkasMobil(await this.mobilMilik(aktor, id));
  }

  async statistik(aktor: PenggunaSesi, id: string) {
    const mobil = await this.mobilMilik(aktor, id);
    return {
      mobilId: mobil.id,
      slug: mobil.slug,
      judul: `${mobil.merk.nama} ${mobil.model} ${mobil.tahun}`,
      status: mobil.status,
      jumlahDilihat: mobil.jumlahDilihat,
      jumlahWishlist: mobil._count.wishlist,
      jumlahPenawaran: mobil._count.penawaran,
      jumlahPercakapan: mobil._count.percakapan,
      jumlahTestDrive: mobil._count.testDrive,
    };
  }

  async buat(aktor: PenggunaSesi, dto: BuatMobilDto) {
    // PRD Bab 6 bagian O: profil penjual wajib lengkap sebelum iklan pertama.
    await this.profil.wajibProfilPenjualLengkap(aktor.id);

    const merk = await this.prisma.merk.findUnique({
      where: { id: dto.merkId },
      select: { id: true, nama: true },
    });
    if (!merk) throw new BadRequestException("Merk tidak ditemukan.");

    const mobil = await this.prisma.mobil.create({
      data: {
        penjualId: aktor.id,
        merkId: merk.id,
        slug: await this.slugUnik(`${merk.nama}-${dto.model}-${dto.tahun}`),
        model: dto.model,
        tahun: dto.tahun,
        transmisi: dto.transmisi,
        harga: new Prisma.Decimal(dto.harga),
        kilometer: dto.kilometer,
        kota: dto.kota,
        deskripsi: dto.deskripsi,
      },
      select: PILIH_MOBIL,
    });

    this.logger.log(
      `Penjual ${aktor.email} membuat iklan ${mobil.slug} (${mobil.id}).`,
    );

    return ringkasMobil(mobil);
  }

  async ubah(aktor: PenggunaSesi, id: string, dto: UbahMobilDto) {
    await this.mobilMilik(aktor, id);

    if (dto.merkId !== undefined) {
      const merk = await this.prisma.merk.findUnique({
        where: { id: dto.merkId },
        select: { id: true },
      });
      if (!merk) throw new BadRequestException("Merk tidak ditemukan.");
    }

    const mobil = await this.prisma.mobil.update({
      where: { id },
      data: {
        ...(dto.merkId !== undefined ? { merkId: dto.merkId } : {}),
        ...(dto.model !== undefined ? { model: dto.model } : {}),
        ...(dto.tahun !== undefined ? { tahun: dto.tahun } : {}),
        ...(dto.transmisi !== undefined ? { transmisi: dto.transmisi } : {}),
        ...(dto.harga !== undefined
          ? { harga: new Prisma.Decimal(dto.harga) }
          : {}),
        ...(dto.kilometer !== undefined ? { kilometer: dto.kilometer } : {}),
        ...(dto.kota !== undefined ? { kota: dto.kota } : {}),
        ...(dto.deskripsi !== undefined ? { deskripsi: dto.deskripsi } : {}),
      },
      select: PILIH_MOBIL,
    });

    this.logger.log(`Penjual ${aktor.email} mengubah iklan ${mobil.slug}.`);

    return ringkasMobil(mobil);
  }

  async ubahStatus(aktor: PenggunaSesi, id: string, dto: StatusMobilDto) {
    await this.mobilMilik(aktor, id);

    const mobil = await this.prisma.mobil.update({
      where: { id },
      data: { status: dto.status },
      select: PILIH_MOBIL,
    });

    this.logger.log(
      `Penjual ${aktor.email} mengubah status iklan ${mobil.slug} menjadi ${mobil.status}.`,
    );

    return ringkasMobil(mobil);
  }

  /**
   * Iklan yang sudah memiliki penawaran atau percakapan tidak dihapus,
   * hanya dinonaktifkan (PRD Bab 6 bagian Q).
   */
  async hapus(aktor: PenggunaSesi, id: string) {
    const mobil = await this.prisma.mobil.findFirst({
      where: { id, penjualId: aktor.id },
      select: {
        id: true,
        slug: true,
        foto: { select: { url: true } },
        _count: { select: { penawaran: true, percakapan: true } },
      },
    });
    if (!mobil) throw new NotFoundException("Iklan tidak ditemukan.");

    if (mobil._count.penawaran > 0 || mobil._count.percakapan > 0) {
      await this.prisma.mobil.update({
        where: { id },
        data: { status: "NONAKTIF" },
      });

      this.logger.log(
        `Penjual ${aktor.email} menonaktifkan iklan ${mobil.slug} karena sudah memiliki penawaran atau percakapan.`,
      );

      return {
        dihapus: false,
        status: "NONAKTIF",
        pesan:
          "Iklan tidak dihapus karena sudah memiliki penawaran atau percakapan. Status diubah menjadi NONAKTIF.",
      };
    }

    await this.prisma.$transaction([
      // Permintaan test drive tanpa penawaran/percakapan tidak menghalangi hapus.
      this.prisma.permintaanTestDrive.deleteMany({ where: { mobilId: id } }),
      this.prisma.mobil.delete({ where: { id } }),
    ]);

    await this.hapusBerkas(mobil.foto.map((item) => item.url));

    this.logger.log(`Penjual ${aktor.email} menghapus iklan ${mobil.slug}.`);

    return { dihapus: true, status: null, pesan: "Iklan berhasil dihapus." };
  }

  async unggahFoto(
    aktor: PenggunaSesi,
    id: string,
    files: Express.Multer.File[],
    urutanDiminta?: number,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException("Pilih minimal 1 foto.");
    }

    const urlsBaru = files.map((file) => this.urlFoto(file.filename));

    try {
      const mobil = await this.prisma.mobil.findFirst({
        where: { id, penjualId: aktor.id },
        select: {
          id: true,
          slug: true,
          foto: { select: { urutan: true }, orderBy: { urutan: "asc" } },
        },
      });
      if (!mobil) throw new NotFoundException("Iklan tidak ditemukan.");

      if (mobil.foto.length + files.length > 8) {
        throw new BadRequestException("Maksimal 8 foto per iklan.");
      }

      const jumlahLama = mobil.foto.length;
      const urutanAwal = Math.min(
        Math.max(urutanDiminta ?? jumlahLama + 1, 1),
        jumlahLama + 1,
      );

      await this.prisma.$transaction(async (tx) => {
        if (urutanAwal <= jumlahLama) {
          await tx.fotoMobil.updateMany({
            where: { mobilId: id, urutan: { gte: urutanAwal } },
            data: { urutan: { increment: files.length } },
          });
        }

        for (const [index, file] of files.entries()) {
          await tx.fotoMobil.create({
            data: {
              mobilId: id,
              url: this.urlFoto(file.filename),
              urutan: urutanAwal + index,
            },
          });
        }
      });

      this.logger.log(
        `Penjual ${aktor.email} menambah ${files.length} foto pada iklan ${mobil.slug}.`,
      );

      return this.daftarFoto(id);
    } catch (error) {
      await this.hapusBerkas(urlsBaru);
      throw error;
    }
  }

  async daftarFoto(id: string) {
    return this.prisma.fotoMobil.findMany({
      where: { mobilId: id },
      orderBy: { urutan: "asc" },
      select: { id: true, url: true, urutan: true },
    });
  }

  async hapusFoto(aktor: PenggunaSesi, id: string, fotoId: string) {
    const mobil = await this.prisma.mobil.findFirst({
      where: { id, penjualId: aktor.id },
      select: {
        id: true,
        slug: true,
        foto: { select: { id: true, url: true }, orderBy: { urutan: "asc" } },
      },
    });
    if (!mobil) throw new NotFoundException("Iklan tidak ditemukan.");

    const foto = mobil.foto.find((item) => item.id === fotoId);
    if (!foto) throw new NotFoundException("Foto tidak ditemukan.");

    if (mobil.foto.length <= 1) {
      throw new BadRequestException("Iklan wajib memiliki minimal 1 foto.");
    }

    const sisa = mobil.foto.filter((item) => item.id !== fotoId);

    await this.prisma.$transaction(async (tx) => {
      await tx.fotoMobil.delete({ where: { id: fotoId } });
      for (const [index, item] of sisa.entries()) {
        await tx.fotoMobil.update({
          where: { id: item.id },
          data: { urutan: index + 1 },
        });
      }
    });

    await this.hapusBerkas([foto.url]);

    this.logger.log(
      `Penjual ${aktor.email} menghapus satu foto pada iklan ${mobil.slug}.`,
    );

    return this.daftarFoto(id);
  }

  async aturUrutanFoto(
    aktor: PenggunaSesi,
    id: string,
    fotoId: string,
    urutan: number,
  ) {
    const mobil = await this.prisma.mobil.findFirst({
      where: { id, penjualId: aktor.id },
      select: {
        id: true,
        slug: true,
        foto: { select: { id: true }, orderBy: { urutan: "asc" } },
      },
    });
    if (!mobil) throw new NotFoundException("Iklan tidak ditemukan.");

    const foto = mobil.foto.find((item) => item.id === fotoId);
    if (!foto) throw new NotFoundException("Foto tidak ditemukan.");

    const urutanBaru = Math.min(Math.max(urutan, 1), mobil.foto.length);
    const sisa = mobil.foto.filter((item) => item.id !== fotoId);
    sisa.splice(urutanBaru - 1, 0, foto);

    await this.prisma.$transaction(
      sisa.map((item, index) =>
        this.prisma.fotoMobil.update({
          where: { id: item.id },
          data: { urutan: index + 1 },
        }),
      ),
    );

    this.logger.log(
      `Penjual ${aktor.email} mengatur urutan foto iklan ${mobil.slug}.`,
    );

    return this.daftarFoto(id);
  }

  async ambilInspeksi(aktor: PenggunaSesi, id: string) {
    const mobil = await this.mobilMilik(aktor, id);
    return ringkasMobil(mobil).inspeksi;
  }

  async simpanInspeksi(
    aktor: PenggunaSesi,
    id: string,
    dto: SimpanInspeksiDto,
  ) {
    const mobil = await this.mobilMilik(aktor, id);
    const tanggal = tanggalDariIso(dto.tanggalInspeksi);
    const nomorSertifikat = dto.nomorSertifikat ? dto.nomorSertifikat : null;
    const catatan = dto.catatan ? dto.catatan : null;

    const inspeksi = await this.prisma.inspeksiMobil.upsert({
      where: { mobilId: mobil.id },
      update: {
        kondisiMesin: dto.kondisiMesin,
        kondisiBodi: dto.kondisiBodi,
        kondisiInterior: dto.kondisiInterior,
        kondisiKakiKaki: dto.kondisiKakiKaki,
        pernahKecelakaan: dto.pernahKecelakaan,
        tanggalInspeksi: tanggal,
        nomorSertifikat,
        catatan,
      },
      create: {
        mobilId: mobil.id,
        kondisiMesin: dto.kondisiMesin,
        kondisiBodi: dto.kondisiBodi,
        kondisiInterior: dto.kondisiInterior,
        kondisiKakiKaki: dto.kondisiKakiKaki,
        pernahKecelakaan: dto.pernahKecelakaan,
        tanggalInspeksi: tanggal,
        nomorSertifikat,
        catatan,
      },
      select: {
        id: true,
        mobilId: true,
        kondisiMesin: true,
        kondisiBodi: true,
        kondisiInterior: true,
        kondisiKakiKaki: true,
        pernahKecelakaan: true,
        nomorSertifikat: true,
        tanggalInspeksi: true,
        catatan: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    this.logger.log(
      `Penjual ${aktor.email} menyimpan inspeksi iklan ${mobil.slug}.`,
    );

    return {
      ...inspeksi,
      tanggalInspeksi: inspeksi.tanggalInspeksi.toISOString().slice(0, 10),
    };
  }
}
