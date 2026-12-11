import type { Metadata } from "next";
import { CatalogPage } from "@/components/public-pages";

export async function generateMetadata({
  searchParams,
}: PageProps<"/mobil">): Promise<Metadata> {
  const query = await searchParams;
  const brands = query.merk
    ? Array.isArray(query.merk)
      ? query.merk
      : [query.merk]
    : [];
  const transmission =
    typeof query.transmisi === "string" ? query.transmisi.toUpperCase() : "";
  const transmissionLabel =
    transmission === "MATIC"
      ? "Matic"
      : transmission === "MANUAL"
        ? "Manual"
        : "";
  const title = ["Mobil Seken", brands.join(" "), transmissionLabel]
    .filter(Boolean)
    .join(" ");
  return {
    title: title === "Mobil Seken" ? "Katalog Mobil Seken" : title,
    description: "Cari mobil seken berdasarkan transmisi, tahun, dan merk.",
  };
}
export default async function Page({ searchParams }: PageProps<"/mobil">) {
  const query = await searchParams;
  const selected = query.merk;
  const brands = Array.isArray(selected)
    ? selected
    : selected
      ? [selected]
      : [];
  return (
    <CatalogPage
      initial={{
        query: typeof query.q === "string" ? query.q : "",
        city: typeof query.kota === "string" ? query.kota : "",
        transmission:
          typeof query.transmisi === "string"
            ? query.transmisi.toLowerCase()
            : "",
        yearFrom: typeof query.tahunDari === "string" ? query.tahunDari : "",
        yearTo: typeof query.tahunSampai === "string" ? query.tahunSampai : "",
        brands,
      }}
    />
  );
}
