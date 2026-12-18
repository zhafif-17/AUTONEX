import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { SiteShell } from "@/components/site-shell";
import { AuthProvider } from "@/components/auth-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl = (
  process.env.SITE_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "http://localhost:3000"
)
  .trim()
  .replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "AUTONEX, Jual Beli Mobil Seken dengan Inspeksi dan Simulasi Cicilan",
    template: "%s | AUTONEX",
  },
  description:
    "Cari mobil seken, baca laporan inspeksi, dan hitung perkiraan cicilan di AUTONEX.",
  openGraph: {
    type: "website",
    siteName: "AUTONEX",
    title:
      "AUTONEX, Jual Beli Mobil Seken dengan Inspeksi dan Simulasi Cicilan",
    description:
      "Cari mobil seken, baca laporan inspeksi, dan hitung perkiraan cicilan di AUTONEX.",
    url: siteUrl,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`h-full antialiased ${inter.variable} ${jakarta.variable}`}
    >
      <body className="flex min-h-full flex-col">
        <AuthProvider>
          <SiteShell>{children}</SiteShell>
        </AuthProvider>
      </body>
    </html>
  );
}
