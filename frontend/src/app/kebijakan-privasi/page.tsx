import type { Metadata } from "next";
import { KebijakanPrivasiPage } from "@/components/legal-pages";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi AUTONEX tentang pengumpulan, penggunaan, penyimpanan, dan perlindungan data pribadi pengguna.",
};

export default function Page() {
  return <KebijakanPrivasiPage />;
}
