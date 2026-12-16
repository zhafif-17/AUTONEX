import type { Role } from "@prisma/client";

export type PenggunaSesi = {
  id: string;
  email: string;
  nama: string;
  role: Role;
};

declare global {
  namespace Express {
    interface Request {
      pengguna?: PenggunaSesi;
    }
  }
}
