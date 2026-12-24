import type { Metadata } from "next";
import { EditListingPage } from "@/components/seller-pages";

export const metadata: Metadata = { title: "Edit Iklan" };
export default async function Page({
  params,
}: PageProps<"/penjual/iklan/[id]">) {
  const { id } = await params;
  return <EditListingPage id={id} />;
}
