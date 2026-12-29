import { Transform } from "class-transformer";
import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import type { Role } from "@prisma/client";

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

export class NamaMerkDto {
  @Transform(rapikan)
  @IsString({ message: "Nama merk harus berupa teks." })
  @IsNotEmpty({ message: "Nama merk wajib diisi." })
  @MaxLength(60, { message: "Nama merk maksimal 60 karakter." })
  nama!: string;
}

export class BuatRentalDto {
  @Transform(rapikan)
  @IsString({ message: "Nama harus berupa teks." })
  @IsNotEmpty({ message: "Nama wajib diisi." })
  @MaxLength(100, { message: "Nama maksimal 100 karakter." })
  nama!: string;

  @Transform(rapikan)
  @IsString({ message: "Kota harus berupa teks." })
  @IsNotEmpty({ message: "Kota wajib diisi." })
  @MaxLength(100, { message: "Kota maksimal 100 karakter." })
  kota!: string;

  @Transform(rapikan)
  @IsString({ message: "Alamat harus berupa teks." })
  @IsNotEmpty({ message: "Alamat wajib diisi." })
  @MaxLength(255, { message: "Alamat maksimal 255 karakter." })
  alamat!: string;

  @Transform(rapikan)
  @IsString({ message: "Nomor telepon harus berupa teks." })
  @Matches(/^[0-9]{10,15}$/, {
    message: "Nomor telepon harus 10 sampai 15 digit angka.",
  })
  nomorTelepon!: string;

  @IsOptional()
  @Transform(rapikan)
  @IsEmail({}, { message: "Format email tidak valid." })
  @MaxLength(255, { message: "Email maksimal 255 karakter." })
  email?: string;
}

export class UbahRentalDto {
  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Nama harus berupa teks." })
  @IsNotEmpty({ message: "Nama tidak boleh kosong." })
  @MaxLength(100, { message: "Nama maksimal 100 karakter." })
  nama?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Kota harus berupa teks." })
  @IsNotEmpty({ message: "Kota tidak boleh kosong." })
  @MaxLength(100, { message: "Kota maksimal 100 karakter." })
  kota?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Alamat harus berupa teks." })
  @IsNotEmpty({ message: "Alamat tidak boleh kosong." })
  @MaxLength(255, { message: "Alamat maksimal 255 karakter." })
  alamat?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Nomor telepon harus berupa teks." })
  @Matches(/^[0-9]{10,15}$/, {
    message: "Nomor telepon harus 10 sampai 15 digit angka.",
  })
  nomorTelepon?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsEmail({}, { message: "Format email tidak valid." })
  @MaxLength(255, { message: "Email maksimal 255 karakter." })
  email?: string;
}

export class UbahPeranDto {
  @IsIn(["BUYER", "SELLER"], {
    message: "Peran hanya dapat diubah menjadi BUYER atau SELLER.",
  })
  peran!: "BUYER" | "SELLER";
}

export class UbahStatusDto {
  @IsIn([true, false], {
    message: "Status akun harus bernilai true atau false.",
  })
  isActive!: boolean;
}

export type FilterTidakAktif = "30-60" | "30" | "60";

export class DaftarPenggunaQueryDto {
  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Kata kunci harus berupa teks." })
  @MaxLength(100, { message: "Kata kunci maksimal 100 karakter." })
  cari?: string;

  @IsOptional()
  @IsIn(["BUYER", "SELLER", "ADMIN"], {
    message: "Filter peran tidak dikenal.",
  })
  peran?: Role;

  @IsOptional()
  @IsIn(["30-60", "30", "60"], {
    message: "Filter tidak aktif harus bernilai 30-60, 30, atau 60 hari.",
  })
  tidakAktif?: FilterTidakAktif;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt({ message: "Halaman harus bilangan bulat." })
  @Min(1, { message: "Halaman minimal 1." })
  halaman?: number;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt({ message: "Jumlah per halaman harus bilangan bulat." })
  @Min(1, { message: "Jumlah per halaman minimal 1." })
  @Max(100, { message: "Jumlah per halaman maksimal 100." })
  perHalaman?: number;
}

export class DaftarNewsletterQueryDto {
  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Kata kunci harus berupa teks." })
  @MaxLength(100, { message: "Kata kunci maksimal 100 karakter." })
  cari?: string;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt({ message: "Halaman harus bilangan bulat." })
  @Min(1, { message: "Halaman minimal 1." })
  halaman?: number;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt({ message: "Jumlah per halaman harus bilangan bulat." })
  @Min(1, { message: "Jumlah per halaman minimal 1." })
  @Max(100, { message: "Jumlah per halaman maksimal 100." })
  perHalaman?: number;
}
