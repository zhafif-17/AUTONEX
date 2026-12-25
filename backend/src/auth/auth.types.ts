import type { Role } from "@prisma/client";

export type PenggunaSesi = {
  id: string;
  email: string;
  nama: string;
  role: Role;
};

declare module "express-serve-static-core" {
  interface Request {
    pengguna?: PenggunaSesi;
  }
}
