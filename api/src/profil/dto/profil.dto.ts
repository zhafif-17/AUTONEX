import { Transform } from "class-transformer";
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

const TANPA_HTML = /^[^<>]*$/;

export class UbahProfilDto {
  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Nama harus berupa teks." })
  @IsNotEmpty({ message: "Nama tidak boleh kosong." })
  @MinLength(3, { message: "Nama minimal 3 karakter." })
  @MaxLength(100, { message: "Nama maksimal 100 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  nama?: string;

  /** String kosong dipakai untuk mengosongkan nomor telepon. */
  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Nomor telepon harus berupa teks." })
  @Matches(/^([0-9]{10,15})?$/, {
    message: "Nomor telepon harus 10 sampai 15 digit angka.",
  })
  nomorTelepon?: string;
}

export class SimpanProfilPenjualDto {
  @Transform(rapikan)
  @IsString({ message: "Nama toko harus berupa teks." })
  @IsNotEmpty({ message: "Nama toko wajib diisi." })
  @MinLength(3, { message: "Nama toko minimal 3 karakter." })
  @MaxLength(100, { message: "Nama toko maksimal 100 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  namaToko!: string;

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
  @IsString({ message: "Nomor telepon harus berupa teks." })
  @Matches(/^[0-9]{10,15}$/, {
    message: "Nomor telepon harus 10 sampai 15 digit angka.",
  })
  nomorTelepon!: string;
}
