import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://autonex.example"),
  title: { default: "AUTONEX, Jual Beli Mobil Seken dengan Inspeksi dan Simulasi Cicilan", template: "%s | AUTONEX" },
  description: "Cari mobil seken, baca laporan inspeksi, dan hitung perkiraan cicilan di AUTONEX.",
  openGraph: { type: "website", siteName: "AUTONEX", title: "AUTONEX, Jual Beli Mobil Seken dengan Inspeksi dan Simulasi Cicilan", description: "Cari mobil seken, baca laporan inspeksi, dan hitung perkiraan cicilan di AUTONEX.", url: "https://autonex.example" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="id" className={`h-full antialiased ${inter.variable}`}><body className="flex min-h-full flex-col"><SiteShell>{children}</SiteShell></body></html>;
}
