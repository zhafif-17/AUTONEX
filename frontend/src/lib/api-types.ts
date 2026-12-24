import type { Banner } from "@/lib/banners";
import type { Car, CarInspection } from "@/lib/data";
import type { Article } from "@/lib/articles";

export type ApiPeran = "BUYER" | "SELLER" | "ADMIN";
export type ApiTransmisi = "MANUAL" | "MATIC";
export type ApiStatusIklan = "AKTIF" | "NONAKTIF" | "TERJUAL";
export type ApiStatusPenawaran = "PENDING" | "DITERIMA" | "DITOLAK";

export type ApiMerk = { id: number; nama: string; slug: string };
export type ApiFoto = { id: string; url: string; urutan: number };

export type ApiInspeksi = {
  kondisiMesin: string;
  kondisiBodi: string;
  kondisiInterior: string;
  kondisiKakiKaki: string;
  pernahKecelakaan: boolean;
  nomorSertifikat: string | null;
  tanggalInspeksi: string;
  catatan?: string | null;
};

export type ApiMobilRingkas = {
  id: string;
  slug: string;
  model: string;
  tahun: number;
  transmisi: ApiTransmisi;
  harga: number;
  kilometer: number;
  kota: string;
  merk: ApiMerk;
  fotoUtama: string | null;
  punyaInspeksi?: boolean;
  pernahKecelakaan?: boolean | null;
  penjual?: { id: string; namaToko: string | null; kota?: string | null } | null;
  createdAt: string;
};

export type ApiKatalog = { mobil: ApiMobilRingkas[]; merk: ApiMerk[] };

export type ApiMobilDetail = {
  id: string;
  slug: string;
  model: string;
  tahun: number;
  transmisi: ApiTransmisi;
  harga: number;
  kilometer: number;
  kota: string;
  deskripsi: string;
  status: ApiStatusIklan;
  jumlahDilihat: number;
  merk: ApiMerk;
  foto: ApiFoto[];
  inspeksi: ApiInspeksi | null;
  penjual: {
    id: string;
    namaToko: string | null;
    kota: string | null;
    nomorTelepon: string | null;
  };
  adalahPemilik: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ApiDetailMobil = {
  tersedia: boolean;
  status: ApiStatusIklan;
  pesan: string | null;
  mobil: ApiMobilDetail | null;
};

export type ApiBanner = {
  id: string;
  gambar: string;
  alt: string;
  tautan: string | null;
  urutan: number;
  aktif?: boolean;
};

export type ApiPengguna = {
  id: string;
  email: string;
  nama: string;
  nomorTelepon: string | null;
  role: ApiPeran;
  isActive: boolean;
  createdAt: string;
  profilPenjual: { namaToko: string; kota: string } | null;
};

export type ApiAdminPengguna = {
  pengguna: ApiPengguna[];
  total: number;
  halaman: number;
  perHalaman: number;
  totalHalaman: number;
};

export type ApiAdminMerk = {
  id: number;
  nama: string;
  slug: string;
  jumlahMobil: number;
};

export type ApiArtikelSection = {
  heading: string;
  paragraphs: string[];
};

export type ApiArtikel = {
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
  sections: ApiArtikelSection[];
  tanggal: string;
};

export type ApiSellerMobil = {
  id: string;
  slug: string;
  model: string;
  tahun: number;
  transmisi: ApiTransmisi;
  harga: number;
  kilometer: number;
  kota: string;
  deskripsi: string;
  status: ApiStatusIklan;
  merk: ApiMerk;
  foto: ApiFoto[];
  punyaInspeksi: boolean;
  inspeksi:
    | (ApiInspeksi & {
        id: string;
        createdAt: string;
        updatedAt: string;
      })
    | null;
  statistik: {
    dilihat: number;
    wishlist: number;
    penawaran: number;
    percakapan: number;
    testDrive: number;
  };
  createdAt: string;
  updatedAt: string;
};

export type ApiSellerStatistik = {
  mobilId: string;
  slug: string;
  judul: string;
  status: ApiStatusIklan;
  jumlahDilihat: number;
  jumlahWishlist: number;
  jumlahPenawaran: number;
  jumlahPercakapan: number;
  jumlahTestDrive: number;
};

export type ApiWishlistItem = {
  id: string;
  mobilId: string;
  createdAt: string;
  tersedia: boolean;
  keterangan: string | null;
  mobil: {
    id: string;
    slug: string;
    model: string;
    tahun: number;
    transmisi: ApiTransmisi;
    harga: number;
    kilometer: number;
    kota: string;
    status: ApiStatusIklan;
    merk: ApiMerk;
    fotoUtama: string | null;
    penjual: { id: string; namaToko: string | null; kota: string | null } | null;
  };
};

export type ApiPenawaranRiwayat = {
  id: string;
  nominal: number;
  status: ApiStatusPenawaran;
  ditanggapiAt: string | null;
  createdAt: string;
  updatedAt: string;
  sudahDiulas: boolean;
  mobil: {
    id: string;
    slug: string;
    model: string;
    tahun: number;
    harga: number;
    status: ApiStatusIklan;
    merk: { nama: string; slug: string };
    fotoUtama: string | null;
    namaToko: string | null;
  };
};

export type ApiPenawaranMasuk = {
  id: string;
  nominal: number;
  status: ApiStatusPenawaran;
  ditanggapiAt: string | null;
  createdAt: string;
  updatedAt: string;
  mobil: {
    id: string;
    slug: string;
    model: string;
    tahun: number;
    harga: number;
    status: ApiStatusIklan;
    merk: { nama: string; slug: string };
    fotoUtama: string | null;
  };
  pembeli: { id: string; nama: string; nomorTelepon: string | null };
};

export type ApiPesan = {
  id: string;
  percakapanId: string;
  pengirimId: string;
  isi: string;
  createdAt: string;
  pengirim?: { id: string; nama: string };
};

export type ApiPercakapan = {
  id: string;
  mobilId: string;
  pembeliId: string;
  penjualId: string;
  peran: "PEMBELI" | "PENJUAL";
  createdAt: string;
  lawanBicara: { id: string; nama: string; namaToko: string | null };
  jumlahPesan: number;
  belumDibaca: number;
  pesanTerakhir: ApiPesan | null;
  mobil: {
    id: string;
    slug: string;
    model: string;
    tahun: number;
    harga: number;
    status: ApiStatusIklan;
    merk: { nama: string; slug: string };
    fotoUtama: string | null;
  };
};

export type ApiPercakapanDetail = ApiPercakapan & { pesan: ApiPesan[] };

export type ApiCalonPembeli = {
  pembeli: { id: string; nama: string; nomorTelepon: string | null };
  sumber: Array<"CHAT" | "PENAWARAN" | "TEST_DRIVE">;
  aktivitasTerakhir: string;
  mobil: Array<{
    id: string;
    slug: string;
    model: string;
    tahun: number;
    harga: number;
    status: ApiStatusIklan;
    merk: { nama: string; slug: string };
    fotoUtama: string | null;
    sumber: Array<"CHAT" | "PENAWARAN" | "TEST_DRIVE">;
    aktivitasTerakhir: string;
  }>;
  percakapan: Array<{
    id: string;
    mobilId: string;
    jumlahPesan: number;
    pesanTerakhir: { id: string; isi: string; createdAt: string } | null;
    createdAt: string;
  }>;
  penawaran: Array<{
    id: string;
    mobilId: string;
    nominal: number;
    status: ApiStatusPenawaran;
    ditanggapiAt: string | null;
    createdAt: string;
  }>;
  testDrive: Array<{
    id: string;
    mobilId: string;
    nama: string;
    nomorTelepon: string;
    tanggal: string;
    jam: string;
    catatan: string | null;
    createdAt: string;
  }>;
};

export type ApiUlasan = {
  id: string;
  penawaranId?: string;
  mobilId?: string;
  rating: number;
  komentar: string | null;
  createdAt: string;
  namaPembeli: string;
  mobil: { id: string; slug: string; merk: string; model: string; tahun: number };
};

export type ApiProfilPenjualPublik = {
  penjual: {
    id: string;
    namaToko: string;
    kota: string;
    nomorTelepon: string;
  };
  mobil: Array<{
    id: string;
    slug: string;
    model: string;
    tahun: number;
    transmisi: ApiTransmisi;
    harga: number;
    kilometer: number;
    kota: string;
    createdAt: string;
    merk: ApiMerk;
    foto: ApiFoto[];
  }>;
  ulasan: ApiUlasan[];
};

export type ApiRingkasanUlasan = {
  ringkasan: { jumlah: number; rataRata: number };
  ulasan: ApiUlasan[];
};

export function mapInspeksi(
  inspeksi: ApiInspeksi | null | undefined,
): CarInspection | undefined {
  if (!inspeksi) return undefined;
  return {
    engine: inspeksi.kondisiMesin,
    body: inspeksi.kondisiBodi,
    interior: inspeksi.kondisiInterior,
    suspension: inspeksi.kondisiKakiKaki,
    accident: inspeksi.pernahKecelakaan,
    date: inspeksi.tanggalInspeksi,
    certificate: inspeksi.nomorSertifikat ?? "-",
  };
}

export function mapRingkasToCar(mobil: ApiMobilRingkas): Car {
  return {
    id: mobil.id,
    slug: mobil.slug,
    brand: mobil.merk.nama,
    model: mobil.model,
    year: mobil.tahun,
    image: mobil.fotoUtama ?? undefined,
    transmission: mobil.transmisi === "MATIC" ? "Matic" : "Manual",
    price: mobil.harga,
    mileage: mobil.kilometer,
    city: mobil.kota,
    sellerId: mobil.penjual?.id ?? "",
    seller: mobil.penjual?.namaToko ?? "Penjual",
    description: "",
    inspection: undefined,
    status: "AKTIF",
    createdAt: mobil.createdAt,
  };
}

export function mapDetailToCar(mobil: ApiMobilDetail): Car {
  return {
    id: mobil.id,
    slug: mobil.slug,
    brand: mobil.merk.nama,
    model: mobil.model,
    year: mobil.tahun,
    image: mobil.foto[0]?.url,
    photos: mobil.foto.map((foto) => ({ id: foto.id, url: foto.url })),
    transmission: mobil.transmisi === "MATIC" ? "Matic" : "Manual",
    price: mobil.harga,
    mileage: mobil.kilometer,
    city: mobil.kota,
    sellerId: mobil.penjual.id,
    seller: mobil.penjual.namaToko ?? "Penjual",
    sellerPhone: mobil.penjual.nomorTelepon,
    sellerCity: mobil.penjual.kota ?? mobil.kota,
    description: mobil.deskripsi,
    inspection: mapInspeksi(mobil.inspeksi),
    status: mobil.status,
    owner: mobil.adalahPemilik,
    views: mobil.jumlahDilihat,
    createdAt: mobil.createdAt,
  };
}

export function mapSellerMobilToCar(mobil: ApiSellerMobil): Car {
  return {
    id: mobil.id,
    slug: mobil.slug,
    brand: mobil.merk.nama,
    model: mobil.model,
    year: mobil.tahun,
    image: mobil.foto[0]?.url,
    photos: mobil.foto.map((foto) => ({ id: foto.id, url: foto.url })),
    transmission: mobil.transmisi === "MATIC" ? "Matic" : "Manual",
    price: mobil.harga,
    mileage: mobil.kilometer,
    city: mobil.kota,
    sellerId: "",
    seller: "",
    description: mobil.deskripsi,
    inspection: mapInspeksi(mobil.inspeksi),
    status: mobil.status,
    views: mobil.statistik.dilihat,
    wishlists: mobil.statistik.wishlist,
    offers: mobil.statistik.penawaran,
    createdAt: mobil.createdAt,
  };
}

export function mapWishlistToCar(item: ApiWishlistItem): Car {
  return {
    id: item.mobil.id,
    slug: item.mobil.slug,
    brand: item.mobil.merk.nama,
    model: item.mobil.model,
    year: item.mobil.tahun,
    image: item.mobil.fotoUtama ?? undefined,
    transmission: item.mobil.transmisi === "MATIC" ? "Matic" : "Manual",
    price: item.mobil.harga,
    mileage: item.mobil.kilometer,
    city: item.mobil.kota,
    sellerId: item.mobil.penjual?.id ?? "",
    seller: item.mobil.penjual?.namaToko ?? "Penjual",
    description: "",
    status: item.mobil.status,
  };
}

export function mapBanner(banner: ApiBanner): Banner {
  return {
    id: banner.id,
    image: banner.gambar,
    alt: banner.alt,
    href: banner.tautan ?? undefined,
  };
}

export function formatTanggalArtikel(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function mapArtikelToArticle(item: ApiArtikel): Article {
  return {
    slug: item.slug,
    title: item.judul,
    excerpt: item.ringkasan,
    category: item.kategori,
    date: formatTanggalArtikel(item.tanggal),
    readTime: item.readTime,
    image: item.gambar,
    imageAlt: item.gambarAlt,
    cta: item.cta,
    ctaHref: item.ctaHref,
    sections: item.sections.map((section) => ({
      heading: section.heading,
      paragraphs: section.paragraphs,
    })),
  };
}

export function formatTanggal(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(date);
}

export function formatWaktu(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
