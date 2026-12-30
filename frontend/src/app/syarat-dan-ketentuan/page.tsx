import type { Metadata } from "next";
import { SyaratKetentuanPage } from "@/components/legal-pages";

export const metadata: Metadata = {
  title: "Syarat dan Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan layanan AUTONEX bagi pembeli, penjual, dan pengunjung katalog mobil bekas.",
};

export default function Page() {
  return <SyaratKetentuanPage />;
}
