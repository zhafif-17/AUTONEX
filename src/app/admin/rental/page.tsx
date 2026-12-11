import type { Metadata } from "next";
import { RentalsAdminPage } from "@/components/admin-pages";

export const metadata: Metadata = { title: "Master Tempat Rental" };
export default function Page() { return <RentalsAdminPage/>; }
