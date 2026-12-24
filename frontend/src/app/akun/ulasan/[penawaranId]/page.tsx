import type { Metadata } from "next";
import { ReviewPage } from "@/components/account-pages";

export const metadata: Metadata = { title: "Beri Ulasan" };
export default async function Page({
  params,
}: PageProps<"/akun/ulasan/[penawaranId]">) {
  const { penawaranId } = await params;
  return <ReviewPage offerId={penawaranId} />;
}
