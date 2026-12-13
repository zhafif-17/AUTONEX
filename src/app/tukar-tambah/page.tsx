import type { Metadata } from "next";
import { TradeInPage } from "@/components/sales-pages";

export const metadata: Metadata = {
  title: "Tukar Tambah Mobil",
  description:
    "Pilih mobil lama dan mobil incaran dari katalog AUTONEX untuk mengajukan tukar tambah.",
};
export default function Page() {
  return <TradeInPage />;
}
