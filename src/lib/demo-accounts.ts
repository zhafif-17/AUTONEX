export type DemoRole = "ADMIN" | "SELLER" | "BUYER";

/**
 * Akun contoh hasil seed. Tidak menyimpan kata sandi: login hanya lewat Google
 * dan modul ini ikut dibundel ke browser.
 */
export const demoAccounts = [
  {
    name: "Admin AUTONEX",
    email: "admin@autonex.test",
    role: "ADMIN",
    redirect: "/admin/pengguna",
  },
  {
    name: "Seller Demo",
    email: "seller@autonex.test",
    role: "SELLER",
    redirect: "/penjual/iklan",
  },
  {
    name: "Buyer Demo",
    email: "buyer@autonex.test",
    role: "BUYER",
    redirect: "/akun/aktivitas",
  },
] as const satisfies ReadonlyArray<{
  name: string;
  email: string;
  role: DemoRole;
  redirect: string;
}>;
