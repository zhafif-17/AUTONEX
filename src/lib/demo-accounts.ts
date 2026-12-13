export type DemoRole = "ADMIN" | "SELLER" | "BUYER";

export const demoAccounts = [
  {
    name: "Admin AUTONEX",
    email: "admin@autonex.test",
    password: "Admin123!",
    role: "ADMIN",
    redirect: "/admin/pengguna",
  },
  {
    name: "Seller Demo",
    email: "seller@autonex.test",
    password: "Seller123!",
    role: "SELLER",
    redirect: "/penjual/iklan",
  },
  {
    name: "Buyer Demo",
    email: "buyer@autonex.test",
    password: "Buyer123!",
    role: "BUYER",
    redirect: "/akun/aktivitas",
  },
] as const satisfies ReadonlyArray<{
  name: string;
  email: string;
  password: string;
  role: DemoRole;
  redirect: string;
}>;
