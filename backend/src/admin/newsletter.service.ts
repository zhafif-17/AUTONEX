import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import type { DaftarNewsletterQueryDto } from "./dto/admin.dto";

@Injectable()
export class NewsletterAdminService {
  private readonly logger = new Logger(NewsletterAdminService.name);

  constructor(private readonly prisma: PrismaService) {}

  async daftar(query: DaftarNewsletterQueryDto) {
    const halaman = query.halaman ?? 1;
    const perHalaman = query.perHalaman ?? 20;
    const where = query.cari
      ? {
          email: { contains: query.cari },
        }
      : {};

    const [total, newsletter] = await this.prisma.$transaction([
      this.prisma.newsletter.count({ where }),
      this.prisma.newsletter.findMany({
        where,
        select: {
          id: true,
          email: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (halaman - 1) * perHalaman,
        take: perHalaman,
      }),
    ]);

    return {
      newsletter,
      total,
      halaman,
      perHalaman,
      totalHalaman: Math.max(1, Math.ceil(total / perHalaman)),
    };
  }

  async hapus(aktor: PenggunaSesi, id: string) {
    const item = await this.prisma.newsletter.findUnique({
      where: { id },
      select: { id: true, email: true },
    });
    if (!item) {
      throw new NotFoundException("Pelanggan newsletter tidak ditemukan.");
    }

    await this.prisma.newsletter.delete({ where: { id } });

    this.logger.log(
      `Admin ${aktor.email} menghapus pelanggan newsletter ${item.email}.`,
    );

    return { dihapus: true, id: item.id };
  }
}
