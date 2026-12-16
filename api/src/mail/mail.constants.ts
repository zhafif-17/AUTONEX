export const QUEUE_EMAIL = "email";
export const JOB_KODE_VERIFIKASI = "kode-verifikasi";

export type PayloadKodeVerifikasi = {
  email: string;
  kode: string;
  berlakuMenit: number;
};

export function koneksiRedis(url: string | undefined) {
  const nilai = url?.trim() || "redis://127.0.0.1:6379";
  const parsed = new URL(nilai);
  return {
    host: parsed.hostname,
    port: Number(parsed.port || 6379),
    username: parsed.username || undefined,
    password: parsed.password || undefined,
    db: parsed.pathname.length > 1 ? Number(parsed.pathname.slice(1)) : 0,
    maxRetriesPerRequest: null,
  };
}
