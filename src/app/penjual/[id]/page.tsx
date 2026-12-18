import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SellerPublicPage } from "@/components/public-pages";
import {
  type ApiProfilPenjualPublik,
  type ApiRingkasanUlasan,
  type ApiUlasan,
} from "@/lib/api-types";
import { serverGet } from "@/lib/server-api";

export async function generateMetadata({
  params,
}: PageProps<"/penjual/[id]">): Promise<Metadata> {
  const { id } = await params;
  const data = await serverGet<ApiProfilPenjualPublik>(
    `/api/penjual/${encodeURIComponent(id)}`,
  );
  if (!data?.penjual) {
    return {
      title: "Profil Penjual Tidak Tersedia",
      description:
        "Profil penjual ini tidak ditemukan atau tidak dapat ditampilkan.",
      robots: { index: false, follow: true },
    };
  }
  return {
    title: `Profil Penjual ${data.penjual.namaToko}`,
    description: `Lihat mobil aktif dan ulasan penjual ${data.penjual.namaToko} di ${data.penjual.kota} pada AUTONEX.`,
  };
}

export default async function Page({ params }: PageProps<"/penjual/[id]">) {
  const { id } = await params;
  const [profil, ulasan] = await Promise.all([
    serverGet<ApiProfilPenjualPublik>(
      `/api/penjual/${encodeURIComponent(id)}`,
    ),
    serverGet<ApiRingkasanUlasan>(
      `/api/ulasan/penjual/${encodeURIComponent(id)}`,
    ),
  ]);

  if (!profil?.penjual) notFound();

  const daftarUlasan: ApiUlasan[] = ulasan?.ulasan ?? profil.ulasan ?? [];

  return (
    <SellerPublicPage
      penjual={profil.penjual}
      mobil={profil.mobil}
      ulasan={daftarUlasan}
      ringkasan={ulasan?.ringkasan ?? null}
    />
  );
}
