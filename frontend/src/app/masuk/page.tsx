import type { Metadata } from "next";
import { LoginPage } from "@/components/public-pages";

export const metadata: Metadata = {
  title: "Masuk atau Daftar",
  description:
    "Masuk atau daftar AUTONEX menggunakan akun Google. Nomor telepon dapat ditambahkan setelah masuk melalui halaman profil.",
};
export default function Page() {
  return <LoginPage />;
}
