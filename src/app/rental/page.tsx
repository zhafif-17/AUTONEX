import type { Metadata } from "next";
import { RentalPage } from "@/components/public-pages";

export const metadata: Metadata = { title: "Jual Mobil ke Tempat Rental", description: "Daftar tempat rental mobil dan kontak yang dapat dihubungi." };
export default function Page() { return <RentalPage/>; }
