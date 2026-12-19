import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import type {
  BuatArtikelDto,
  SectionArtikelDto,
  UbahArtikelDto,
} from "./dto/artikel.dto";

type ArtikelRow = {
  id: string;
  slug: string;
  judul: string;
  ringkasan: string;
  kategori: string;
  gambar: string;
  gambarAlt: string;
  cta: string;
  ctaHref: string;
  readTime: string;
  sections: Prisma.JsonValue;
  tanggal: Date;
  createdAt: Date;
  updatedAt: Date;
};

function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
  return slug || "artikel-baru";
}

function hitungReadTime(sections: SectionArtikelDto[]) {
  const words = sections
    .flatMap((section) => section.paragraphs.join(" ").split(/\s+/))
    .filter(Boolean).length;
  return `${Math.max(2, Math.ceil(words / 200))} menit baca`;
}

function bacaSections(value: Prisma.JsonValue): SectionArtikelDto[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const section = item as { heading?: unknown; paragraphs?: unknown };
    if (typeof section.heading !== "string" || !Array.isArray(section.paragraphs))
      return [];
    const paragraphs = section.paragraphs.filter(
      (paragraph): paragraph is string => typeof paragraph === "string",
    );
    return [{ heading: section.heading, paragraphs }];
  });
}

function keArtikel(row: ArtikelRow) {
  return {
    id: row.id,
    slug: row.slug,
    judul: row.judul,
    ringkasan: row.ringkasan,
    kategori: row.kategori,
    gambar: row.gambar,
    gambarAlt: row.gambarAlt,
    cta: row.cta,
    ctaHref: row.ctaHref,
    readTime: row.readTime,
    sections: bacaSections(row.sections),
    tanggal: row.tanggal,
  };
}

@Injectable()
export class ArtikelService {
  private readonly logger = new Logger(ArtikelService.name);

  constructor(private readonly prisma: PrismaService) {}

  async daftar() {
    const rows = await this.prisma.artikel.findMany({
      orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }],
    });
    return rows.map((row) => keArtikel(row as ArtikelRow));
  }

  async detail(slug: string) {
    const row = await this.prisma.artikel.findUnique({ where: { slug } });
    return row ? keArtikel(row as ArtikelRow) : null;
  }

  private async slugUnik(judul: string) {
    const base = slugify(judul);
    let slug = base;
    let counter = 2;
    while (await this.prisma.artikel.findUnique({ where: { slug } })) {
      slug = `${base}-${counter}`;
      counter += 1;
    }
    return slug;
  }

  async tambah(dto: BuatArtikelDto, aktor: PenggunaSesi) {
    const slug = await this.slugUnik(dto.judul);
    const artikel = await this.prisma.artikel.create({
      data: {
        slug,
        judul: dto.judul,
        ringkasan: dto.ringkasan,
        kategori: dto.kategori,
        gambar: dto.gambar,
        gambarAlt: dto.gambarAlt,
        cta: dto.cta,
        ctaHref: dto.ctaHref,
        readTime: hitungReadTime(dto.sections),
        sections: dto.sections as unknown as Prisma.InputJsonValue,
      },
    });

    this.logger.log(
      `Admin ${aktor.email} menerbitkan artikel "${artikel.judul}" (${artikel.slug}).`,
    );

    return keArtikel(artikel as ArtikelRow);
  }

  async ubah(id: string, dto: UbahArtikelDto, aktor: PenggunaSesi) {
    const ada = await this.prisma.artikel.findUnique({ where: { id } });
    if (!ada) throw new NotFoundException("Artikel tidak ditemukan.");

    const sections = dto.sections;
    const artikel = await this.prisma.artikel.update({
      where: { id },
      data: {
        ...(dto.judul !== undefined ? { judul: dto.judul } : {}),
        ...(dto.ringkasan !== undefined ? { ringkasan: dto.ringkasan } : {}),
        ...(dto.kategori !== undefined ? { kategori: dto.kategori } : {}),
        ...(dto.gambar !== undefined ? { gambar: dto.gambar } : {}),
        ...(dto.gambarAlt !== undefined ? { gambarAlt: dto.gambarAlt } : {}),
        ...(dto.cta !== undefined ? { cta: dto.cta } : {}),
        ...(dto.ctaHref !== undefined ? { ctaHref: dto.ctaHref } : {}),
        ...(sections !== undefined
          ? {
              sections: sections as unknown as Prisma.InputJsonValue,
              readTime: hitungReadTime(sections),
            }
          : {}),
      },
    });

    this.logger.log(
      `Admin ${aktor.email} mengubah artikel "${artikel.judul}" (${id}).`,
    );

    return keArtikel(artikel as ArtikelRow);
  }

  async hapus(id: string, aktor: PenggunaSesi) {
    const ada = await this.prisma.artikel.findUnique({ where: { id } });
    if (!ada) throw new NotFoundException("Artikel tidak ditemukan.");

    await this.prisma.artikel.delete({ where: { id } });
    this.logger.log(
      `Admin ${aktor.email} menghapus artikel "${ada.judul}" (${id}).`,
    );

    return { id, terhapus: true };
  }
}
