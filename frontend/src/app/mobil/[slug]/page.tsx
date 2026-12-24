import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarDetailPage } from "@/components/public-pages";
import {
  mapDetailToCar,
  type ApiDetailMobil,
  type ApiKatalog,
} from "@/lib/api-types";
import { serverGet } from "@/lib/server-api";
import { formatRupiah } from "@/lib/data";
import { toJsonLd } from "@/lib/json-ld";

type ApiMetadata = {
  metadata: {
    slug: string;
    judul: string;
    deskripsi: string;
    foto: string | null;
    fotoAbsolut: string | null;
    harga: number;
    tahun: number;
    transmisi: "MANUAL" | "MATIC";
    merk: string;
    model: string;
    kota: string;
    url: string;
  };
};

export async function generateMetadata({
  params,
}: PageProps<"/mobil/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await serverGet<ApiMetadata>(
    `/api/mobil/${encodeURIComponent(slug)}/metadata`,
  );
  if (!data?.metadata) {
    return {
      title: "Iklan tidak tersedia",
      description: "Mobil ini tidak ditemukan atau iklannya tidak aktif.",
      robots: { index: false, follow: true },
    };
  }
  const item = data.metadata;
  return {
    title: item.judul,
    description: item.deskripsi,
    alternates: { canonical: item.url },
    openGraph: {
      title: item.judul,
      description: item.deskripsi,
      url: item.url,
      type: "website",
      images: item.fotoAbsolut ? [{ url: item.fotoAbsolut }] : undefined,
    },
  };
}

export default async function Page({ params }: PageProps<"/mobil/[slug]">) {
  const { slug } = await params;
  const [data, katalog] = await Promise.all([
    serverGet<ApiDetailMobil>(`/api/mobil/${encodeURIComponent(slug)}`),
    serverGet<ApiKatalog>("/api/mobil"),
  ]);

  if (!data || !data.tersedia || !data.mobil) notFound();

  const car = mapDetailToCar(data.mobil);
  const compareSlug = (katalog?.mobil ?? []).find(
    (item) => item.slug !== car.slug,
  )?.slug;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Vehicle",
    name: `${car.brand} ${car.model} ${car.year}`,
    brand: { "@type": "Brand", name: car.brand },
    modelDate: String(car.year),
    vehicleTransmission: car.transmission,
    mileageFromOdometer: {
      "@type": "QuantitativeValue",
      value: car.mileage,
      unitCode: "KMT",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "IDR",
      price: car.price,
      description: formatRupiah(car.price),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <CarDetailPage car={car} compareSlug={compareSlug} />
    </>
  );
}
