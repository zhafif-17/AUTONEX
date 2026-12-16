import { SetMetadata } from "@nestjs/common";

export const KUNCI_PUBLIK = "autonex:publik";

/**
 * Menandai endpoint yang boleh diakses tanpa sesi.
 * Tanpa penanda ini, seluruh endpoint wajib login (fail closed).
 */
export const Publik = () => SetMetadata(KUNCI_PUBLIK, true);
