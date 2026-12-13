import type { Metadata } from "next";
import { ArticleDetailRoute } from "@/components/article-pages";
import { automotiveArticles } from "@/lib/articles";

export function generateStaticParams() {
  return automotiveArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/artikel/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = automotiveArticles.find((item) => item.slug === slug);
  if (!article) {
    return {
      title: "Artikel & Panduan Otomotif",
      description:
        "Baca tips, panduan jual beli, dan hitungan kredit mobil seken di AUTONEX.",
    };
  }
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      url: `/artikel/${article.slug}`,
      type: "article",
      images: [{ url: article.image, alt: article.imageAlt }],
    },
  };
}

export default async function Page({ params }: PageProps<"/artikel/[slug]">) {
  const { slug } = await params;
  const article = automotiveArticles.find((item) => item.slug === slug);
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      ) : null}
      <ArticleDetailRoute slug={slug} initialArticle={article} />
    </>
  );
}
