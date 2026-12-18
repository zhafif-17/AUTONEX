import { Transform } from "class-transformer";
import {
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

const TANPA_HTML = /^[^<>]*$/;

export class BuatUlasanDto {
  @Transform(rapikan)
  @IsString({ message: "ID penawaran harus berupa teks." })
  @IsNotEmpty({ message: "ID penawaran wajib diisi." })
  @MaxLength(64, { message: "ID penawaran tidak valid." })
  @Matches(/^[a-zA-Z0-9_-]+$/, { message: "ID penawaran tidak valid." })
  penawaranId!: string;

  @IsInt({ message: "Rating harus bilangan bulat 1 sampai 5." })
  @Min(1, { message: "Rating minimal 1." })
  @Max(5, { message: "Rating maksimal 5." })
  rating!: number;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Komentar harus berupa teks." })
  @MaxLength(500, { message: "Komentar maksimal 500 karakter." })
  @Matches(TANPA_HTML, {
    message: "Komentar tidak boleh mengandung tag HTML.",
  })
  komentar?: string;
}
