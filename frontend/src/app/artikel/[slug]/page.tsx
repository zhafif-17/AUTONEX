import type { Metadata } from "next";
import { ArticleDetailRoute } from "@/components/article-pages";
import { mapArtikelToArticle, type ApiArtikel } from "@/lib/api-types";
import { serverGet } from "@/lib/server-api";
import { toJsonLd } from "@/lib/json-ld";

export async function generateMetadata({
  params,
}: PageProps<"/artikel/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await serverGet<{ artikel: ApiArtikel[] }>("/api/artikel");
  const article = (data?.artikel ?? []).find((item) => item.slug === slug);
  if (!article) {
    return {
      title: "Artikel & Panduan Otomotif",
      description:
        "Baca tips, panduan jual beli, dan hitungan kredit mobil seken di AUTONEX.",
    };
  }
  return {
    title: article.judul,
    description: article.ringkasan,
    openGraph: {
      title: article.judul,
      description: article.ringkasan,
      url: `/artikel/${article.slug}`,
      type: "article",
      images: [{ url: article.gambar, alt: article.gambarAlt }],
    },
  };
}

export default async function Page({ params }: PageProps<"/artikel/[slug]">) {
  const { slug } = await params;
  const data = await serverGet<{ artikel: ApiArtikel[] }>("/api/artikel");
  const articles = (data?.artikel ?? []).map(mapArtikelToArticle);
  const article = articles.find((item) => item.slug === slug);
  const structuredData = article
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.title,
        description: article.excerpt,
        image: article.image,
        articleSection: article.category,
        datePublished: article.date,
      }
    : null;
  return (
    <>
      {structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
        />
      ) : null}
      <ArticleDetailRoute article={article} articles={articles} />
    </>
  );
}
