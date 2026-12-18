import { Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";

const UMUR_CACHE_MS = 60 * 60 * 1000;
const PANJANG_DESKRIPSI = 155;

type UrlSitemap = {
  url: string;
  lastmod: string;
  changeFrequency: "weekly";
  priority: number;
};

type HasilSitemap = {
  situs: string;
  dibuatPada: string;
  jumlah: number;
  url: UrlSitemap[];
};

type HasilMetadata = {
  slug: string;
  judul: string;
  deskripsi: string;
  foto: string | null;
  fotoAbsolut: string | null;
  harga: number;
  tahun: number;
  transmisi: "MANUAL" | "MATIC";
  merk: string;
  model: string;
  kota: string;
  url: string;
};

function labelTransmisi(transmisi: "MANUAL" | "MATIC") {
  return transmisi === "MATIC" ? "Matic" : "Manual";
}

@Injectable()
export class SeoService {
  private cacheSitemap: { data: HasilSitemap; kedaluwarsa: number } | null =
    null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private situs() {
    const mentah =
      this.config.get<string>("SITE_URL") ??
      this.config.get<string>("NEXT_PUBLIC_SITE_URL") ??
      "http://localhost:3000";

    return mentah.trim().replace(/\/+$/, "");
  }

  private absolut(url: string | null) {
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;
    return `${this.situs()}${url.startsWith("/") ? "" : "/"}${url}`;
  }

  async sitemap(): Promise<HasilSitemap> {
    const sekarang = Date.now();

    if (this.cacheSitemap && this.cacheSitemap.kedaluwarsa > sekarang) {
      return this.cacheSitemap.data;
    }

    const situs = this.situs();
    const daftar = await this.prisma.mobil.findMany({
      where: { status: "AKTIF" },
      orderBy: { updatedAt: "desc" },
      select: { slug: true, updatedAt: true },
    });

    const data: HasilSitemap = {
      situs,
      dibuatPada: new Date(sekarang).toISOString(),
      jumlah: daftar.length,
      url: daftar.map((mobil) => ({
        url: `${situs}/mobil/${mobil.slug}`,
        lastmod: mobil.updatedAt.toISOString(),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    };

    this.cacheSitemap = { data, kedaluwarsa: sekarang + UMUR_CACHE_MS };
    return data;
  }

  async metadata(slug: string): Promise<HasilMetadata> {
    if (!/^[a-z0-9-]{1,160}$/.test(slug)) {
      throw new NotFoundException("Iklan tidak ditemukan.");
    }

    const mobil = await this.prisma.mobil.findFirst({
      where: { slug, status: "AKTIF" },
      select: {
        slug: true,
        model: true,
        tahun: true,
        transmisi: true,
        harga: true,
        kota: true,
        deskripsi: true,
        merk: { select: { nama: true } },
        foto: {
          orderBy: { urutan: "asc" },
          take: 1,
          select: { url: true },
        },
      },
    });

    if (!mobil) {
      // Slug tidak dikenal dan iklan NONAKTIF/TERJUAL diperlakukan sama:
      // keduanya tidak boleh masuk indeks mesin pencari.
      throw new NotFoundException("Iklan tidak ditemukan.");
    }

    const judul = `${mobil.merk.nama} ${mobil.model} ${mobil.tahun} ${labelTransmisi(mobil.transmisi)} | AUTONEX`;
    const foto = mobil.foto[0]?.url ?? null;

    return {
      slug: mobil.slug,
      judul,
      deskripsi: mobil.deskripsi.slice(0, PANJANG_DESKRIPSI),
      foto,
      fotoAbsolut: this.absolut(foto),
      harga: Number(mobil.harga),
      tahun: mobil.tahun,
      transmisi: mobil.transmisi,
      merk: mobil.merk.nama,
      model: mobil.model,
      kota: mobil.kota,
      url: `${this.situs()}/mobil/${mobil.slug}`,
    };
  }
}
