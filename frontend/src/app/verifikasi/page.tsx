import type { Metadata } from "next";
import { VerifyPage } from "@/components/public-pages";

export const metadata: Metadata = {
  title: "Verifikasi Kode Email",
  description:
    "Masukkan kode verifikasi enam digit yang dikirim ke email akun Google Anda.",
};
export default function Page() {
  return <VerifyPage />;
}
