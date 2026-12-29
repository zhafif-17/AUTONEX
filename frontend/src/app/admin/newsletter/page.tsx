import type { Metadata } from "next";
import { NewsletterAdminPage } from "@/components/admin-pages";

export const metadata: Metadata = { title: "Kelola Newsletter" };

export default function Page() {
  return <NewsletterAdminPage />;
}
