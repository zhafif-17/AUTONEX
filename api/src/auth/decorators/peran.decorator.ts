import { SetMetadata } from "@nestjs/common";
import type { Role } from "@prisma/client";

export const KUNCI_PERAN = "autonex:peran";

/** Membatasi endpoint untuk peran tertentu. Tanpa penanda, semua peran yang login boleh. */
export const Peran = (...peran: Role[]) => SetMetadata(KUNCI_PERAN, peran);
