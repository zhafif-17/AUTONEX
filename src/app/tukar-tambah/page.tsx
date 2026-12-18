import type { Metadata } from "next";
import { TradeInPage } from "@/components/sales-pages";
import { mapRingkasToCar, type ApiKatalog } from "@/lib/api-types";
import { serverGet } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Tukar Tambah Mobil",
  description:
    "Pilih mobil lama dan mobil incaran dari katalog AUTONEX untuk mengajukan tukar tambah.",
};

export default async function Page() {
  const katalog = await serverGet<ApiKatalog>("/api/mobil");
  const cars = (katalog?.mobil ?? []).map(mapRingkasToCar);
  return <TradeInPage cars={cars} />;
}
