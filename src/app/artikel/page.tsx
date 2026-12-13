import type { Metadata } from "next";
import { ArticlesPage } from "@/components/article-pages";

export const metadata: Metadata = {
  title: "Artikel & Panduan Otomotif",
  description:
    "Tips singkat, panduan jual beli, dan hitungan kredit mobil seken dari AUTONEX.",
};

export default function Page() {
  return <ArticlesPage />;
}
