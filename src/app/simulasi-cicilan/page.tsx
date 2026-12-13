import type { Metadata } from "next";
import { InstallmentSimulatorPage } from "@/components/public-pages";

export const metadata: Metadata = {
  title: "Simulasi Cicilan Mobil",
  description:
    "Hitung perkiraan cicilan bulanan mobil seken dengan bunga flat per tahun.",
};

export default function Page() {
  return <InstallmentSimulatorPage />;
}
