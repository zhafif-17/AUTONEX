import type { Metadata } from "next";
import { ChatListPage } from "@/components/account-pages";

export const metadata: Metadata = { title: "Daftar Chat" };
export default function Page() {
  return <ChatListPage />;
}
