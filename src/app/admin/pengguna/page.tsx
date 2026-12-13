import type { Metadata } from "next";
import { UsersAdminPage } from "@/components/admin-pages";

export const metadata: Metadata = { title: "Kelola Pengguna" };
export default function Page() {
  return <UsersAdminPage />;
}
