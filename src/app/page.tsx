import type { Metadata } from "next";
import { HomePage } from "@/components/public-pages";
import {
  mapBanner,
  mapRingkasToCar,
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
  const [bannerData, katalog] = await Promise.all([
    serverGet<{ banner: ApiBanner[] }>("/api/banner"),
    serverGet<ApiKatalog>("/api/mobil"),
  ]);

  return (
    <HomePage
      banners={(bannerData?.banner ?? []).map(mapBanner)}
      cars={(katalog?.mobil ?? []).slice(0, 3).map(mapRingkasToCar)}
    />
  );
}
