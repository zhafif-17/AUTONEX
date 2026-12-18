import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { PenggunaSesi } from "../auth/auth.types";

function slugDasar(nama: string): string {
  return nama
    .toLocaleLowerCase("id")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

@Injectable()
export class MerkService {
  private readonly logger = new Logger(MerkService.name);

  constructor(private readonly prisma: PrismaService) {}

  async daftar() {
    const merk = await this.prisma.merk.findMany({
      orderBy: { nama: "asc" },
      include: { _count: { select: { mobil: true } } },
    });

    return merk.map((item) => ({
      id: item.id,
      nama: item.nama,
      slug: item.slug,
      jumlahMobil: item._count.mobil,
    }));
  }

  async tambah(nama: string) {
    const bentrok = await this.prisma.merk.findFirst({ where: { nama } });
    if (bentrok) throw new ConflictException("Merk sudah terdaftar.");

    const merk = await this.prisma.merk.create({
      data: { nama, slug: await this.slugUnik(nama) },
    });

    return { id: merk.id, nama: merk.nama, slug: merk.slug, jumlahMobil: 0 };
  }

  async ubah(id: number, nama: string, aktor: PenggunaSesi) {
    const merk = await this.prisma.merk.findUnique({ where: { id } });
    if (!merk) throw new NotFoundException("Merk tidak ditemukan.");

    const bentrok = await this.prisma.merk.findFirst({
      where: { nama, NOT: { id } },
    });
    if (bentrok) throw new ConflictException("Merk sudah terdaftar.");

    const slug =
      merk.nama === nama ? merk.slug : await this.slugUnik(nama, merk.id);
    const hasil = await this.prisma.merk.update({
      where: { id },
      data: { nama, slug },
    });

    this.logger.log(
      `Admin ${aktor.email} mengubah merk "${merk.nama}" menjadi "${hasil.nama}" (id ${id}).`,
    );

    return {
      id: hasil.id,
      nama: hasil.nama,
      slug: hasil.slug,
      jumlahMobil: await this.prisma.mobil.count({ where: { merkId: id } }),
    };
  }

  async hapus(id: number, aktor: PenggunaSesi) {
    const merk = await this.prisma.merk.findUnique({
      where: { id },
      include: { _count: { select: { mobil: true } } },
    });
    if (!merk) throw new NotFoundException("Merk tidak ditemukan.");

    if (merk._count.mobil > 0) {
      throw new ConflictException(
        "Merk sudah dipakai iklan. Ubah namanya saja.",
      );
    }

    await this.prisma.merk.delete({ where: { id } });
    this.logger.log(
      `Admin ${aktor.email} menghapus merk "${merk.nama}" (id ${id}).`,
    );

    return { id, terhapus: true };
  }

  /** Slug dibuat dari nama; bila bertabrakan, diberi akhiran angka. */
  private async slugUnik(nama: string, kecualiId?: number): Promise<string> {
    const dasar = slugDasar(nama) || "merk";
    let calon = dasar;
    let urutan = 2;

    for (;;) {
      const ada = await this.prisma.merk.findUnique({
        where: { slug: calon },
        select: { id: true },
      });
      if (!ada || ada.id === kecualiId) return calon;
      calon = `${dasar}-${urutan}`;
      urutan += 1;
    }
  }
}
