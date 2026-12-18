import { Transform, Type } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";

const TAHUN_BERJALAN = new Date().getFullYear();
const TANPA_HTML = /^[^<>]*$/;
const HARGA_MAKS = 999_999_999_999_999;

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

const keHurufBesar = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim().toUpperCase() : value;

export class BuatMobilDto {
  @Type(() => Number)
  @IsInt({ message: "Merk wajib dipilih." })
  @Min(1, { message: "Merk wajib dipilih." })
  merkId!: number;

  @Transform(rapikan)
  @IsString({ message: "Model harus berupa teks." })
  @IsNotEmpty({ message: "Model wajib diisi." })
  @MaxLength(100, { message: "Model maksimal 100 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  model!: string;

  @Type(() => Number)
  @IsInt({ message: "Tahun harus berupa angka." })
  @Min(1990, { message: "Tahun minimal 1990." })
  @Max(TAHUN_BERJALAN, {
    message: `Tahun maksimal ${TAHUN_BERJALAN}.`,
  })
  tahun!: number;

  @Transform(keHurufBesar)
  @IsIn(["MANUAL", "MATIC"], {
    message: "Transmisi harus MANUAL atau MATIC.",
  })
  transmisi!: "MANUAL" | "MATIC";

  @Type(() => Number)
  @IsInt({ message: "Harga harus berupa bilangan bulat rupiah." })
  @Min(1, { message: "Harga harus lebih dari 0." })
  @Max(HARGA_MAKS, { message: "Harga melebihi batas yang didukung." })
  harga!: number;

  @Type(() => Number)
  @IsInt({ message: "Kilometer harus berupa angka." })
  @Min(0, { message: "Kilometer minimal 0." })
  @Max(1_000_000, { message: "Kilometer maksimal 1.000.000." })
  kilometer!: number;

  @Transform(rapikan)
  @IsString({ message: "Kota harus berupa teks." })
  @IsNotEmpty({ message: "Kota wajib diisi." })
  @MinLength(3, { message: "Kota minimal 3 karakter." })
  @MaxLength(100, { message: "Kota maksimal 100 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  kota!: string;

  @Transform(rapikan)
  @IsString({ message: "Deskripsi harus berupa teks." })
  @IsNotEmpty({ message: "Deskripsi wajib diisi." })
  @MinLength(50, { message: "Deskripsi minimal 50 karakter." })
  @MaxLength(3000, { message: "Deskripsi maksimal 3000 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  deskripsi!: string;
}

export class UbahMobilDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "Merk wajib dipilih." })
  @Min(1, { message: "Merk wajib dipilih." })
  merkId?: number;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Model harus berupa teks." })
  @IsNotEmpty({ message: "Model tidak boleh kosong." })
  @MaxLength(100, { message: "Model maksimal 100 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  model?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "Tahun harus berupa angka." })
  @Min(1990, { message: "Tahun minimal 1990." })
  @Max(TAHUN_BERJALAN, {
    message: `Tahun maksimal ${TAHUN_BERJALAN}.`,
  })
  tahun?: number;

  @IsOptional()
  @Transform(keHurufBesar)
  @IsIn(["MANUAL", "MATIC"], {
    message: "Transmisi harus MANUAL atau MATIC.",
  })
  transmisi?: "MANUAL" | "MATIC";

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "Harga harus berupa bilangan bulat rupiah." })
  @Min(1, { message: "Harga harus lebih dari 0." })
  @Max(HARGA_MAKS, { message: "Harga melebihi batas yang didukung." })
  harga?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "Kilometer harus berupa angka." })
  @Min(0, { message: "Kilometer minimal 0." })
  @Max(1_000_000, { message: "Kilometer maksimal 1.000.000." })
  kilometer?: number;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Kota harus berupa teks." })
  @IsNotEmpty({ message: "Kota tidak boleh kosong." })
  @MinLength(3, { message: "Kota minimal 3 karakter." })
  @MaxLength(100, { message: "Kota maksimal 100 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  kota?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Deskripsi harus berupa teks." })
  @IsNotEmpty({ message: "Deskripsi tidak boleh kosong." })
  @MinLength(50, { message: "Deskripsi minimal 50 karakter." })
  @MaxLength(3000, { message: "Deskripsi maksimal 3000 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  deskripsi?: string;
}

export class StatusMobilDto {
  @Transform(keHurufBesar)
  @IsIn(["AKTIF", "NONAKTIF", "TERJUAL"], {
    message: "Status harus AKTIF, NONAKTIF, atau TERJUAL.",
  })
  status!: "AKTIF" | "NONAKTIF" | "TERJUAL";
}

export class UrutanFotoDto {
  @Type(() => Number)
  @IsInt({ message: "Urutan foto harus berupa angka." })
  @Min(1, { message: "Urutan foto minimal 1." })
  @Max(8, { message: "Urutan foto maksimal 8." })
  urutan!: number;
}
