import type { MetadataRoute } from "next";
import type { ApiArtikel } from "@/lib/api-types";
import { serverGet } from "@/lib/server-api";

export const dynamic = "force-dynamic";

type ApiSitemap = {
  situs: string;
  url: Array<{
    url: string;
    lastmod: string;
    changeFrequency: "weekly";
    priority: number;
  }>;
};

const siteUrl = (
  process.env.SITE_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "http://localhost:3000"
)
  .trim()
  .replace(/\/+$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [apiSitemap, artikelData] = await Promise.all([
    serverGet<ApiSitemap>("/api/sitemap", 3600),
    serverGet<{ artikel: ApiArtikel[] }>("/api/artikel", 3600),
  ]);
  const base = apiSitemap?.situs?.replace(/\/+$/, "") || siteUrl;
  const mobilUrls: MetadataRoute.Sitemap = (apiSitemap?.url ?? []).map(
    (item) => ({
      url: item.url,
      lastModified: item.lastmod,
      changeFrequency: item.changeFrequency,
      priority: item.priority,
    }),
  );

  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/mobil`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/jual-mobil`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/tukar-tambah`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/artikel`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/faq`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/tentang-kami`, changeFrequency: "monthly", priority: 0.5 },
    ...mobilUrls,
    ...(artikelData?.artikel ?? []).map((article) => ({
      url: `${base}/artikel/${article.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
