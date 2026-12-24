import type { Metadata } from "next";
import { SellerProfilePage } from "@/components/seller-pages";

export const metadata: Metadata = { title: "Profil Penjual" };
export default function Page() {
  return <SellerProfilePage />;
}
