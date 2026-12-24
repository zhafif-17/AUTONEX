import { SetMetadata } from "@nestjs/common";

export const KUNCI_TANPA_CSRF = "autonex:tanpa-csrf";

/**
 * Menandai endpoint yang boleh dipanggil sebelum cookie CSRF terbentuk,
 * yaitu endpoint login Google yang menjadi titik masuk pertama.
 */
export const TanpaCsrf = () => SetMetadata(KUNCI_TANPA_CSRF, true);
