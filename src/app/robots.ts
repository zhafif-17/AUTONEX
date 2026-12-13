import type { MetadataRoute } from "next";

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
    sitemap: "https://autonex.example/sitemap.xml",
  };
}
