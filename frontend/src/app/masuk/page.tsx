import type { Metadata } from "next";
import { LoginPage } from "@/components/public-pages";

export const metadata: Metadata = {
  title: "Masuk dengan Google",
  description: "Masuk AUTONEX menggunakan akun Google dan verifikasi email.",
};
export default function Page() {
  return <LoginPage />;
}
