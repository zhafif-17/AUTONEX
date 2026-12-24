import type { Metadata } from "next";
import { ArticlesPage } from "@/components/article-pages";
import { mapArtikelToArticle, type ApiArtikel } from "@/lib/api-types";
import { serverGet } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Artikel & Panduan Otomotif",
  description:
    "Tips singkat, panduan jual beli, dan hitungan kredit mobil seken dari AUTONEX.",
};

export default async function Page() {
  const data = await serverGet<{ artikel: ApiArtikel[] }>("/api/artikel");
  const articles = (data?.artikel ?? []).map(mapArtikelToArticle);
  return <ArticlesPage articles={articles} />;
}
