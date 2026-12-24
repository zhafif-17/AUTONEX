import type { Metadata } from "next";
import { CatalogPage } from "@/components/public-pages";
import { mapRingkasToCar, type ApiKatalog } from "@/lib/api-types";
import { serverGet } from "@/lib/server-api";

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function selectedSlugs(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value : value ? [value] : [];
  return raw
    .flatMap((item) => item.split(","))
    .map((slug) => slug.trim().toLocaleLowerCase("id"))
    .filter(Boolean);
}

export async function generateMetadata({
  searchParams,
}: PageProps<"/mobil">): Promise<Metadata> {
  const query = await searchParams;
  const slugs = selectedSlugs(query.merk);
  const katalog = await serverGet<ApiKatalog>("/api/mobil");
  const names = slugs.map(
    (slug) => katalog?.merk.find((item) => item.slug === slug)?.nama ?? slug,
  );
  const transmission = firstValue(query.transmisi).toUpperCase();
  const transmissionLabel =
    transmission === "MATIC"
      ? "Matic"
      : transmission === "MANUAL"
        ? "Manual"
        : "";
  const title = ["Mobil Seken", names.join(" "), transmissionLabel]
    .filter(Boolean)
    .join(" ");
  return {
    title: title === "Mobil Seken" ? "Katalog Mobil Seken" : title,
    description: "Cari mobil seken berdasarkan transmisi, tahun, dan merk.",
  };
}

export default async function Page({ searchParams }: PageProps<"/mobil">) {
  const query = await searchParams;
  const slugs = selectedSlugs(query.merk);
  const transmission = firstValue(query.transmisi).toUpperCase();
  const yearFrom = firstValue(query.tahunDari);
  const yearTo = firstValue(query.tahunSampai);

  const params = new URLSearchParams();
  if (transmission === "MANUAL" || transmission === "MATIC") {
    params.set("transmisi", transmission);
  }
  if (/^\d{4}$/.test(yearFrom)) params.set("tahunDari", yearFrom);
  if (/^\d{4}$/.test(yearTo)) params.set("tahunSampai", yearTo);
  if (slugs.length) params.set("merk", slugs.join(","));

  const [base, filtered] = await Promise.all([
    serverGet<ApiKatalog>("/api/mobil"),
    params.size
      ? serverGet<ApiKatalog>(`/api/mobil?${params.toString()}`)
      : Promise.resolve(null),
  ]);
  const katalog = filtered ?? base;

  const brandNames = slugs.map(
    (slug) => base?.merk.find((item) => item.slug === slug)?.nama ?? slug,
  );

  return (
    <CatalogPage
      cars={(katalog?.mobil ?? []).map(mapRingkasToCar)}
      brands={(base?.merk ?? []).map((item) => item.nama)}
      initial={{
        query: firstValue(query.q),
        city: firstValue(query.kota),
        transmission: transmission.toLowerCase(),
        yearFrom,
        yearTo,
        brands: brandNames,
      }}
    />
  );
}
