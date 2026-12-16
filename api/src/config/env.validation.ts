const WAJIB = ["DATABASE_URL", "JWT_SECRET"] as const;
const SARAN = ["GOOGLE_CLIENT_ID", "REDIS_URL", "CORS_ORIGIN"] as const;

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

  for (const kunci of SARAN) {
    const nilai = konfigurasi[kunci];
    if (typeof nilai !== "string" || nilai.trim() === "") {
      console.warn(
        `[config] ${kunci} belum diisi. Fitur yang membutuhkannya akan menolak permintaan.`,
      );
    }
  }

  return konfigurasi;
}
