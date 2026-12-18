import type { Metadata } from "next";
import { ComparePage } from "@/components/public-pages";
import {
  mapDetailToCar,
  mapRingkasToCar,
  type ApiDetailMobil,
  type ApiKatalog,
} from "@/lib/api-types";
import { serverGet } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Perbandingan Dua Mobil",
  description:
    "Bandingkan harga, tahun, transmisi, kilometer, kota, dan ringkasan inspeksi dua mobil.",
};

export default async function Page({ searchParams }: PageProps<"/bandingkan">) {
  const query = await searchParams;
  const katalog = await serverGet<ApiKatalog>("/api/mobil");
  const options = (katalog?.mobil ?? []).map(mapRingkasToCar);

  const requestedA = typeof query.a === "string" ? query.a.trim() : "";
  const requestedB = typeof query.b === "string" ? query.b.trim() : "";
  const slugA = requestedA || options[0]?.slug || "";
  const slugB = requestedB || options[1]?.slug || "";

  const [detailA, detailB] = await Promise.all([
    slugA
      ? serverGet<ApiDetailMobil>(`/api/mobil/${encodeURIComponent(slugA)}`)
      : Promise.resolve(null),
    slugB && slugB !== slugA
      ? serverGet<ApiDetailMobil>(`/api/mobil/${encodeURIComponent(slugB)}`)
      : Promise.resolve(null),
  ]);

  const carA =
    detailA?.tersedia && detailA.mobil ? mapDetailToCar(detailA.mobil) : undefined;
  const carB =
    slugB && slugB === slugA
      ? carA
      : detailB?.tersedia && detailB.mobil
        ? mapDetailToCar(detailB.mobil)
        : undefined;

  const invalid = Boolean((requestedA && !carA) || (requestedB && !carB));

  return (
    <ComparePage
      a={carA}
      b={carB}
      unavailable={invalid}
      options={options}
    />
  );
}
