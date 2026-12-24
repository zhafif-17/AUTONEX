import type { Metadata } from "next";
import { SellCarPage } from "@/components/sales-pages";

export const metadata: Metadata = {
  title: "Jual Mobil",
  description:
    "Kirim rincian kendaraan Anda untuk memulai pengajuan penjualan melalui AUTONEX.",
};
export default function Page() {
  return <SellCarPage />;
}
