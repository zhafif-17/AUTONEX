import type { Metadata } from "next";
import { LeadsPage } from "@/components/seller-pages";

export const metadata: Metadata = { title: "Calon Pembeli" };
export default function Page() {
  return <LeadsPage />;
}
