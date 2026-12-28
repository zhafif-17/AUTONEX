import type { Metadata } from "next";
import { HomePage } from "@/components/public-pages";
import {
  mapArtikelToArticle,
  mapBanner,
  mapRingkasToCar,
  type ApiArtikel,
  type ApiBanner,
  type ApiKatalog,
} from "@/lib/api-types";
import { serverGet } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "AUTONEX, Jual Beli Mobil Seken dengan Inspeksi dan Simulasi Cicilan",
  description:
    "Cari mobil seken, cek laporan inspeksi, dan hitung perkiraan cicilan sebelum menghubungi penjual.",
};

export default async function Page() {
  const [bannerData, katalog, artikelData] = await Promise.all([
    serverGet<{ banner: ApiBanner[] }>("/api/banner"),
    serverGet<ApiKatalog>("/api/mobil"),
    serverGet<{ artikel: ApiArtikel[] }>("/api/artikel"),
  ]);

  return (
    <HomePage
      banners={(bannerData?.banner ?? []).map(mapBanner)}
      cars={(katalog?.mobil ?? []).slice(0, 6).map(mapRingkasToCar)}
      articles={(artikelData?.artikel ?? [])
        .map(mapArtikelToArticle)
        .slice(0, 3)}
    />
  );
}
