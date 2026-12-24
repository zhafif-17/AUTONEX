import type { Metadata } from "next";
import { ActivityPage } from "@/components/account-pages";

export const metadata: Metadata = { title: "Riwayat Aktivitas" };
export default function Page() {
  return <ActivityPage />;
}
