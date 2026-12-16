import type { Metadata } from "next";
import { BannersAdminPage } from "@/components/admin-banners";

export const metadata: Metadata = { title: "Kelola Banner Beranda" };

export default function Page() {
  return <BannersAdminPage />;
}
