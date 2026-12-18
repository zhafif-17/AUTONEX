const API_INTERNAL = (
  process.env.API_INTERNAL_URL || "http://127.0.0.1:4000"
).replace(/\/$/, "");

export function serverApiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_INTERNAL}${normalized}`;
}

/**
 * Fetch data dari backend NestJS untuk server component. Mengembalikan null
 * bila backend tidak dapat dihubungi atau membalas status non-2xx, supaya
 * halaman tetap bisa dirender dengan state kosong/error.
 */
export async function serverGet<T>(
  path: string,
  revalidateSeconds = 0,
): Promise<T | null> {
  try {
    const response = await fetch(serverApiUrl(path), {
      headers: { accept: "application/json" },
      ...(revalidateSeconds > 0
        ? { next: { revalidate: revalidateSeconds } }
        : { cache: "no-store" as const }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}
