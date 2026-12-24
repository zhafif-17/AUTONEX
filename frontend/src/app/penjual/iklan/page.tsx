import type { Metadata } from "next";
import { SellerListingsPage } from "@/components/seller-pages";

export const metadata: Metadata = { title: "Iklan Saya" };
export default function Page() {
  return <SellerListingsPage />;
}
