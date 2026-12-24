import { Transform } from "class-transformer";
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from "class-validator";

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

const TANPA_HTML = /^[^<>]*$/;

export class BuatTestDriveDto {
  @Transform(rapikan)
  @IsString({ message: "ID mobil harus berupa teks." })
  @IsNotEmpty({ message: "ID mobil wajib diisi." })
  @MaxLength(64, { message: "ID mobil tidak valid." })
  @Matches(/^[a-zA-Z0-9_-]+$/, { message: "ID mobil tidak valid." })
  mobilId!: string;

  @Transform(rapikan)
  @IsString({ message: "Nama harus berupa teks." })
  @IsNotEmpty({ message: "Nama wajib diisi." })
  @MaxLength(100, { message: "Nama maksimal 100 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  nama!: string;

  @Transform(rapikan)
  @IsString({ message: "Nomor telepon harus berupa teks." })
  @IsNotEmpty({ message: "Nomor telepon wajib diisi." })
  @Matches(/^\d{10,15}$/, {
    message: "Nomor telepon harus 10 sampai 15 digit angka.",
  })
  nomorTelepon!: string;

  @Transform(rapikan)
  @IsString({ message: "Tanggal wajib diisi." })
  @IsNotEmpty({ message: "Tanggal wajib diisi." })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: "Tanggal harus berformat YYYY-MM-DD.",
  })
  tanggal!: string;

  @Transform(rapikan)
  @IsString({ message: "Jam wajib diisi." })
  @IsNotEmpty({ message: "Jam wajib diisi." })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: "Jam harus berformat HH:MM.",
  })
  jam!: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Catatan harus berupa teks." })
  @MaxLength(500, { message: "Catatan maksimal 500 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  catatan?: string;
}
