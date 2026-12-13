import type { Metadata } from "next";
import { CarDetailPage } from "@/components/public-pages";
import { cars, formatRupiah } from "@/lib/data";

export async function generateMetadata({
  params,
}: PageProps<"/mobil/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const car = cars.find((item) => item.slug === slug);
  if (!car)
    return {
      title: "Iklan tidak tersedia",
      description: "Mobil ini tidak ditemukan atau iklannya tidak aktif.",
    };
  return {
    title: `${car.brand} ${car.model} ${car.year} ${car.transmission}`,
    description: car.description.slice(0, 155),
    openGraph: {
      title: `${car.brand} ${car.model} ${car.year} ${car.transmission}`,
      description: car.description.slice(0, 155),
      url: `/mobil/${car.slug}`,
      type: "website",
    },
  };
}

export default async function Page({ params }: PageProps<"/mobil/[slug]">) {
  const { slug } = await params;
  const car = cars.find((item) => item.slug === slug);
  const structuredData = car
    ? {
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
      }
    : null;
  return (
    <>
      {structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      ) : null}
      <CarDetailPage car={car} />
    </>
  );
}
