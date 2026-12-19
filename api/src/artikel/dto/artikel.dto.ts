import { Transform, Type } from "class-transformer";
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator";

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

const POLA_GAMBAR =
  /^(\/(?:images|uploads)\/[^\s<>"']+|https?:\/\/[^\s<>"']+|data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+)$/;

const POLA_TAUTAN = /^(\/(?!\/)[^\s<>]*|https?:\/\/[^\s<>]+)$/;

export class SectionArtikelDto {
  @Transform(rapikan)
  @IsString({ message: "Subjudul bagian harus berupa teks." })
  @IsNotEmpty({ message: "Subjudul bagian wajib diisi." })
  @MaxLength(140, { message: "Subjudul bagian maksimal 140 karakter." })
  heading!: string;

  @IsArray({ message: "Isi bagian harus berupa daftar paragraf." })
  @ArrayMinSize(1, { message: "Setiap bagian minimal punya satu paragraf." })
  @IsString({ each: true, message: "Paragraf harus berupa teks." })
  @MaxLength(3_000, { each: true, message: "Paragraf maksimal 3000 karakter." })
  paragraphs!: string[];
}

export class BuatArtikelDto {
  @Transform(rapikan)
  @IsString({ message: "Judul harus berupa teks." })
  @IsNotEmpty({ message: "Judul wajib diisi." })
  @MinLength(8, { message: "Judul minimal 8 karakter." })
  @MaxLength(160, { message: "Judul maksimal 160 karakter." })
  judul!: string;

  @Transform(rapikan)
  @IsString({ message: "Ringkasan harus berupa teks." })
  @IsNotEmpty({ message: "Ringkasan wajib diisi." })
  @MinLength(20, { message: "Ringkasan minimal 20 karakter." })
  @MaxLength(300, { message: "Ringkasan maksimal 300 karakter." })
  ringkasan!: string;

  @Transform(rapikan)
  @IsString({ message: "Kategori harus berupa teks." })
  @IsNotEmpty({ message: "Kategori wajib diisi." })
  @MinLength(3, { message: "Kategori minimal 3 karakter." })
  @MaxLength(60, { message: "Kategori maksimal 60 karakter." })
  kategori!: string;

  @Transform(rapikan)
  @IsString({ message: "Gambar harus berupa teks." })
  @IsNotEmpty({ message: "Gambar wajib diisi." })
  @MaxLength(1_500_000, { message: "Ukuran gambar terlalu besar." })
  @Matches(POLA_GAMBAR, {
    message:
      "Format gambar harus URL /images, /uploads, http(s), atau data URL JPG/PNG/WEBP.",
  })
  gambar!: string;

  @Transform(rapikan)
  @IsString({ message: "Alt text gambar harus berupa teks." })
  @IsNotEmpty({ message: "Alt text gambar wajib diisi." })
  @MaxLength(160, { message: "Alt text gambar maksimal 160 karakter." })
  @Matches(/^[^<>]*$/, {
    message: "Alt text mengandung karakter yang tidak diizinkan.",
  })
  gambarAlt!: string;

  @Transform(rapikan)
  @IsString({ message: "Teks tombol harus berupa teks." })
  @IsNotEmpty({ message: "Teks tombol wajib diisi." })
  @MaxLength(60, { message: "Teks tombol maksimal 60 karakter." })
  cta!: string;

  @Transform(rapikan)
  @IsString({ message: "Tujuan tombol harus berupa teks." })
  @IsNotEmpty({ message: "Tujuan tombol wajib diisi." })
  @MaxLength(160, { message: "Tujuan tombol maksimal 160 karakter." })
  @Matches(POLA_TAUTAN, {
    message:
      "Tujuan tombol harus diawali / atau http(s):// tanpa karakter terlarang.",
  })
  ctaHref!: string;

  @IsArray({ message: "Isi artikel harus berupa daftar bagian." })
  @ArrayMinSize(1, { message: "Artikel minimal punya satu bagian." })
  @ValidateNested({ each: true })
  @Type(() => SectionArtikelDto)
  sections!: SectionArtikelDto[];
}

export class UbahArtikelDto {
  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Judul harus berupa teks." })
  @IsNotEmpty({ message: "Judul tidak boleh kosong." })
  @MinLength(8, { message: "Judul minimal 8 karakter." })
  @MaxLength(160, { message: "Judul maksimal 160 karakter." })
  judul?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Ringkasan harus berupa teks." })
  @IsNotEmpty({ message: "Ringkasan tidak boleh kosong." })
  @MinLength(20, { message: "Ringkasan minimal 20 karakter." })
  @MaxLength(300, { message: "Ringkasan maksimal 300 karakter." })
  ringkasan?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Kategori harus berupa teks." })
  @IsNotEmpty({ message: "Kategori tidak boleh kosong." })
  @MinLength(3, { message: "Kategori minimal 3 karakter." })
  @MaxLength(60, { message: "Kategori maksimal 60 karakter." })
  kategori?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Gambar harus berupa teks." })
  @IsNotEmpty({ message: "Gambar tidak boleh kosong." })
  @MaxLength(1_500_000, { message: "Ukuran gambar terlalu besar." })
  @Matches(POLA_GAMBAR, {
    message:
      "Format gambar harus URL /images, /uploads, http(s), atau data URL JPG/PNG/WEBP.",
  })
  gambar?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Alt text gambar harus berupa teks." })
  @IsNotEmpty({ message: "Alt text gambar tidak boleh kosong." })
  @MaxLength(160, { message: "Alt text gambar maksimal 160 karakter." })
  @Matches(/^[^<>]*$/, {
    message: "Alt text mengandung karakter yang tidak diizinkan.",
  })
  gambarAlt?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Teks tombol harus berupa teks." })
  @IsNotEmpty({ message: "Teks tombol tidak boleh kosong." })
  @MaxLength(60, { message: "Teks tombol maksimal 60 karakter." })
  cta?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Tujuan tombol harus berupa teks." })
  @IsNotEmpty({ message: "Tujuan tombol tidak boleh kosong." })
  @MaxLength(160, { message: "Tujuan tombol maksimal 160 karakter." })
  @Matches(POLA_TAUTAN, {
    message:
      "Tujuan tombol harus diawali / atau http(s):// tanpa karakter terlarang.",
  })
  ctaHref?: string;

  @IsOptional()
  @IsArray({ message: "Isi artikel harus berupa daftar bagian." })
  @ArrayMinSize(1, { message: "Artikel minimal punya satu bagian." })
  @ValidateNested({ each: true })
  @Type(() => SectionArtikelDto)
  sections?: SectionArtikelDto[];
}
