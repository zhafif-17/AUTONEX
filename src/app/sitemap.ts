import type { MetadataRoute } from "next";
import { cars } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://autonex.example";
  return [{ url: base, changeFrequency: "daily", priority: 1 }, { url: `${base}/mobil`, changeFrequency: "daily", priority: 0.9 }, { url: `${base}/rental`, changeFrequency: "weekly", priority: 0.6 }, { url: `${base}/jual-mobil`, changeFrequency: "weekly", priority: 0.7 }, { url: `${base}/tukar-tambah`, changeFrequency: "weekly", priority: 0.7 }, ...cars.map((car) => ({ url: `${base}/mobil/${car.slug}`, changeFrequency: "weekly" as const, priority: 0.8 }))];
}
