import type { Metadata } from "next";
import { BrandsAdminPage } from "@/components/admin-pages";

export const metadata: Metadata = { title: "Master Merk" };
export default function Page() {
  return <BrandsAdminPage />;
}
