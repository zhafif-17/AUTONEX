import type { Metadata } from "next";
import { IncomingOffersPage } from "@/components/seller-pages";

export const metadata: Metadata = { title: "Penawaran Masuk" };
export default function Page() {
  return <IncomingOffersPage />;
}
