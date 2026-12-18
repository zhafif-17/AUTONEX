import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import type { BuatBannerDto, UbahBannerDto } from "./dto/banner.dto";

@Injectable()
export class BannerService {
  private readonly logger = new Logger(BannerService.name);

  constructor(private readonly prisma: PrismaService) {}

  async daftarPublik() {
    return this.prisma.banner.findMany({
      where: { aktif: true },
      orderBy: [{ urutan: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        gambar: true,
        alt: true,
        tautan: true,
        urutan: true,
      },
    });
  }

  async daftarAdmin() {
    return this.prisma.banner.findMany({
      orderBy: [{ urutan: "asc" }, { createdAt: "asc" }],
    });
  }

  async tambah(dto: BuatBannerDto, aktor: PenggunaSesi) {
    let urutan = dto.urutan;
    if (urutan === undefined) {
      const terakhir = await this.prisma.banner.aggregate({
        _max: { urutan: true },
      });
      urutan = (terakhir._max.urutan ?? 0) + 1;
    }

    const banner = await this.prisma.banner.create({
      data: {
        gambar: dto.gambar,
        alt: dto.alt,
        tautan: dto.tautan ? dto.tautan : null,
        urutan,
        aktif: dto.aktif ?? true,
      },
    });

    this.logger.log(
      `Admin ${aktor.email} menambah banner "${banner.alt}" (${banner.id}).`,
    );

    return banner;
  }

  async ubah(id: string, dto: UbahBannerDto, aktor: PenggunaSesi) {
    const ada = await this.prisma.banner.findUnique({ where: { id } });
    if (!ada) throw new NotFoundException("Banner tidak ditemukan.");

    const banner = await this.prisma.banner.update({
      where: { id },
      data: {
        ...(dto.gambar !== undefined ? { gambar: dto.gambar } : {}),
        ...(dto.alt !== undefined ? { alt: dto.alt } : {}),
        ...(dto.tautan !== undefined
          ? { tautan: dto.tautan ? dto.tautan : null }
          : {}),
        ...(dto.urutan !== undefined ? { urutan: dto.urutan } : {}),
        ...(dto.aktif !== undefined ? { aktif: dto.aktif } : {}),
      },
    });

    this.logger.log(
      `Admin ${aktor.email} mengubah banner "${banner.alt}" (${id}).`,
    );

    return banner;
  }

  async hapus(id: string, aktor: PenggunaSesi) {
    const ada = await this.prisma.banner.findUnique({ where: { id } });
    if (!ada) throw new NotFoundException("Banner tidak ditemukan.");

    await this.prisma.banner.delete({ where: { id } });
    this.logger.log(
      `Admin ${aktor.email} menghapus banner "${ada.alt}" (${id}).`,
    );

    return { id, terhapus: true };
  }
}
