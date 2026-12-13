import type { Metadata } from "next";
import { SellerPublicPage } from "@/components/public-pages";

export async function generateMetadata({
  params,
}: PageProps<"/penjual/[id]">): Promise<Metadata> {
  const { id } = await params;
  return {
    title:
      id === "toko-nusantara"
        ? "Profil Penjual Dimas Motor Bekasi"
        : id === "garasi-jakarta"
          ? "Profil Penjual Ratna Auto Serpong"
          : "Profil Penjual Tidak Tersedia",
    description:
      "Lihat informasi penjual, mobil aktif, dan ulasan pada profil AUTONEX.",
  };
}
export default async function Page({ params }: PageProps<"/penjual/[id]">) {
  const { id } = await params;
  return <SellerPublicPage id={id} />;
}
