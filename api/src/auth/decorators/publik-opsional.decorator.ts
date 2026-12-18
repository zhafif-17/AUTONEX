import { SetMetadata } from "@nestjs/common";

export const KUNCI_PUBLIK_OPSIONAL = "autonex:publik-opsional";

/**
 * Endpoint publik yang tetap membaca sesi bila cookie tersedia.
 * Dipakai halaman detail publik untuk mengenali pemilik iklan tanpa
 * mewajibkan pengunjung masuk.
 */
export const PublikOpsional = () => SetMetadata(KUNCI_PUBLIK_OPSIONAL, true);
