import type { Metadata } from "next";
import { AboutPage } from "@/components/about-page";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Kenali AUTONEX, portal jual beli mobil seken dengan informasi iklan terbuka, inspeksi dari penjual, dan simulasi cicilan.",
};

export default function Page() {
  return <AboutPage />;
}
