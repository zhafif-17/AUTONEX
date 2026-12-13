import type { Metadata } from "next";
import { ComparePage } from "@/components/public-pages";
import { cars } from "@/lib/data";

export const metadata: Metadata = {
  title: "Perbandingan Dua Mobil",
  description:
    "Bandingkan harga, tahun, transmisi, kilometer, kota, dan ringkasan inspeksi dua mobil.",
};
export default async function Page({ searchParams }: PageProps<"/bandingkan">) {
  const query = await searchParams;
  const a =
    typeof query.a === "string"
      ? cars.find((car) => car.slug === query.a)
      : undefined;
  const b =
    typeof query.b === "string"
      ? cars.find((car) => car.slug === query.b)
      : undefined;
  const invalid = Boolean(
    (typeof query.a === "string" && !a) || (typeof query.b === "string" && !b),
  );
  return <ComparePage a={a} b={b} unavailable={invalid} />;
}
