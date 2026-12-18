import type { MetadataRoute } from "next";

const siteUrl = (
  process.env.SITE_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "http://localhost:3000"
)
  .trim()
  .replace(/\/+$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/mobil", "/jual-mobil", "/tukar-tambah", "/penjual/"],
      disallow: [
        "/akun/",
        "/penjual/iklan",
        "/penjual/calon-pembeli",
        "/penjual/penawaran",
        "/penjual/profil",
        "/admin/",
        "/chat/",
        "/masuk",
        "/verifikasi",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
