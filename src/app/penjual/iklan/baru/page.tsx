import type { Metadata } from "next";
import { NewListingPage } from "@/components/seller-pages";

export const metadata: Metadata = { title: "Buat Iklan" };
export default function Page() {
  return <NewListingPage />;
}
