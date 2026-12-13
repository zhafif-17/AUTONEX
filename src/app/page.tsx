import type { Metadata } from "next";
import { HomePage } from "@/components/public-pages";

export const metadata: Metadata = {
  title: "AUTONEX, Jual Beli Mobil Seken dengan Inspeksi dan Simulasi Cicilan",
  description:
    "Cari mobil seken, cek laporan inspeksi, dan hitung perkiraan cicilan sebelum menghubungi penjual.",
};
export default function Page() {
  return <HomePage />;
}
