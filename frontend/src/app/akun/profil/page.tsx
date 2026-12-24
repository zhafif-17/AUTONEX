import type { Metadata } from "next";
import { BuyerProfilePage } from "@/components/account-pages";

export const metadata: Metadata = { title: "Profil Saya" };
export default function Page() {
  return <BuyerProfilePage />;
}
