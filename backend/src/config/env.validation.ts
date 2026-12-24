const WAJIB = ["DATABASE_URL", "JWT_SECRET"] as const;
const SARAN = ["GOOGLE_CLIENT_ID", "REDIS_URL", "CORS_ORIGIN"] as const;
const PANJANG_MIN_JWT = 32;
const NILAI_LEMAH = [
  "secret",
  "rahasia",
  "changeme",
  "ganti",
  "jwt_secret",
  "password",
];

/**
 * Validasi variabel lingkungan saat API dinyalakan.
 * Variabel yang hanya dibutuhkan fitur tertentu (mis. GOOGLE_CLIENT_ID)
 * tidak dibuat wajib, cukup diberi peringatan.
 */
export function validasiEnv(
  konfigurasi: Record<string, unknown>,
): Record<string, unknown> {
  const kosong = WAJIB.filter((kunci) => {
    const nilai = konfigurasi[kunci];
    return typeof nilai !== "string" || nilai.trim() === "";
  });

  if (kosong.length > 0) {
    throw new Error(
      `Variabel lingkungan wajib belum diisi: ${kosong.join(", ")}. Salin api/.env.example ke api/.env lalu lengkapi.`,
    );
  }

  // JWT_SECRET yang pendek atau mudah ditebak bisa dipakai memalsukan sesi.
  const jwtSecret = String(konfigurasi.JWT_SECRET ?? "");
  if (
    jwtSecret.length < PANJANG_MIN_JWT ||
    NILAI_LEMAH.some((kata) => jwtSecret.toLowerCase().includes(kata))
  ) {
    throw new Error(
      `JWT_SECRET terlalu lemah. Gunakan minimal ${PANJANG_MIN_JWT} karakter acak (mis. hasil "openssl rand -hex 32").`,
    );
  }

  for (const kunci of SARAN) {
    const nilai = konfigurasi[kunci];
    if (typeof nilai !== "string" || nilai.trim() === "") {
      console.warn(
        `[config] ${kunci} belum diisi. Fitur yang membutuhkannya akan menolak permintaan.`,
      );
    }
  }

  const smtpHost = String(konfigurasi.SMTP_HOST ?? "").trim();
  if (smtpHost) {
    const kurang = ["SMTP_USER", "SMTP_PASS", "MAIL_FROM"].filter((kunci) => {
      const nilai = konfigurasi[kunci];
      return typeof nilai !== "string" || nilai.trim() === "";
    });
    if (kurang.length > 0) {
      console.warn(
        `[config] SMTP_HOST terisi tetapi ${kurang.join(", ")} kosong. Pengiriman email bisa gagal.`,
      );
    }
  }

  const nodeEnv = String(konfigurasi.NODE_ENV ?? "").trim().toLowerCase();
  if (nodeEnv === "production") {
    const cors = String(konfigurasi.CORS_ORIGIN ?? "");
    if (!cors.trim() || cors.includes("localhost") || cors.includes("127.0.0.1")) {
      console.warn(
        "[config] CORS_ORIGIN di produksi masih kosong atau lokal. Isi dengan domain publik frontend.",
      );
    }
  }

  return konfigurasi;
}
