import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

const POLA_GAMBAR =
  /^(\/(?:images|uploads)\/[^\s<>"']+|https?:\/\/[^\s<>"']+|data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+)$/;

const POLA_TAUTAN = /^(\/(?!\/)[^\s<>]*|https?:\/\/[^\s<>]+)?$/;

export class BuatBannerDto {
  @Transform(rapikan)
  @IsString({ message: "Gambar banner harus berupa teks." })
  @IsNotEmpty({ message: "Gambar banner wajib diisi." })
  @MaxLength(1_500_000, { message: "Ukuran gambar banner terlalu besar." })
  @Matches(POLA_GAMBAR, {
    message:
      "Format gambar banner harus URL /images, /uploads, http(s), atau data URL JPG/PNG/WEBP.",
  })
  gambar!: string;

  @Transform(rapikan)
  @IsString({ message: "Teks alternatif harus berupa teks." })
  @IsNotEmpty({ message: "Teks alternatif wajib diisi." })
  @MaxLength(140, { message: "Teks alternatif maksimal 140 karakter." })
  @Matches(/^[^<>]*$/, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  alt!: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Tautan harus berupa teks." })
  @MaxLength(120, { message: "Tautan maksimal 120 karakter." })
  @Matches(POLA_TAUTAN, {
    message: "Tautan harus diawali / atau http(s):// tanpa karakter terlarang.",
  })
  tautan?: string;

  @IsOptional()
  @IsInt({ message: "Urutan harus bilangan bulat." })
  @Min(0, { message: "Urutan minimal 0." })
  @Max(1000, { message: "Urutan maksimal 1000." })
  urutan?: number;

  @IsOptional()
  @IsBoolean({ message: "Status aktif harus bernilai boolean." })
  aktif?: boolean;
}

export class UbahBannerDto {
  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Gambar banner harus berupa teks." })
  @IsNotEmpty({ message: "Gambar banner tidak boleh kosong." })
  @MaxLength(1_500_000, { message: "Ukuran gambar banner terlalu besar." })
  @Matches(POLA_GAMBAR, {
    message:
      "Format gambar banner harus URL /images, /uploads, http(s), atau data URL JPG/PNG/WEBP.",
  })
  gambar?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Teks alternatif harus berupa teks." })
  @IsNotEmpty({ message: "Teks alternatif tidak boleh kosong." })
  @MaxLength(140, { message: "Teks alternatif maksimal 140 karakter." })
  @Matches(/^[^<>]*$/, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  alt?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Tautan harus berupa teks." })
  @MaxLength(120, { message: "Tautan maksimal 120 karakter." })
  @Matches(POLA_TAUTAN, {
    message: "Tautan harus diawali / atau http(s):// tanpa karakter terlarang.",
  })
  tautan?: string;

  @IsOptional()
  @IsInt({ message: "Urutan harus bilangan bulat." })
  @Min(0, { message: "Urutan minimal 0." })
  @Max(1000, { message: "Urutan maksimal 1000." })
  urutan?: number;

  @IsOptional()
  @IsBoolean({ message: "Status aktif harus bernilai boolean." })
  aktif?: boolean;
}
