import type { Metadata } from "next";
import { ArticlesAdminPage } from "@/components/admin-articles";

export const metadata: Metadata = { title: "Kelola Artikel & Panduan" };

export default function Page() {
  return <ArticlesAdminPage />;
}
