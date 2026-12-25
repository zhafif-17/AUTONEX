import type { Metadata } from "next";
import { ComparePage } from "@/components/public-pages";
import {
  mapDetailToCar,
  mapRingkasToCar,
  type ApiDetailMobil,
  type ApiKatalog,
} from "@/lib/api-types";
import type { Car } from "@/lib/data";
import { serverGet } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Perbandingan Mobil",
  description:
    "Bandingkan harga, tahun, transmisi, kilometer, kota, dan ringkasan inspeksi hingga empat mobil.",
};

const readParam = (value: string | string[] | undefined) =>
  typeof value === "string" ? value.trim() : "";

export default async function Page({ searchParams }: PageProps<"/bandingkan">) {
  const query = await searchParams;
  const katalog = await serverGet<ApiKatalog>("/api/mobil");
  const options = (katalog?.mobil ?? []).map(mapRingkasToCar);

  const requestedA = readParam(query.a);
  const requestedB = readParam(query.b);
  const requestedC = readParam(query.c);
  const requestedD = readParam(query.d);
  const requestedSlugs = [requestedA, requestedB, requestedC, requestedD];

  const slots = [
    requestedA || options[0]?.slug || "",
    requestedB || options[1]?.slug || "",
    requestedC,
    requestedD,
  ].filter(Boolean);
  const uniqueSlugs = Array.from(new Set(slots));

  const details = await Promise.all(
    uniqueSlugs.map((slug) =>
      serverGet<ApiDetailMobil>(`/api/mobil/${encodeURIComponent(slug)}`),
    ),
  );

  const carsBySlug = new Map<string, Car>();
  const resolvedSlugs = new Set<string>();
  uniqueSlugs.forEach((slug, index) => {
    const detail = details[index];
    if (detail?.tersedia && detail.mobil) {
      carsBySlug.set(slug, mapDetailToCar(detail.mobil));
      resolvedSlugs.add(slug);
    }
  });
  const cars: Car[] = slots
    .slice(0, 4)
    .map((slug) => carsBySlug.get(slug))
    .filter((car): car is Car => Boolean(car));

  const invalid = requestedSlugs.some(
    (slug) => Boolean(slug) && !resolvedSlugs.has(slug),
  );

  return (
    <ComparePage
      key={requestedSlugs.join("|")}
      cars={cars}
      unavailable={invalid}
      options={options}
    />
  );
}
