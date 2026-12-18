import { BadRequestException } from "@nestjs/common";
import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";

const TAHUN_BERJALAN = new Date().getFullYear();

const keHurufBesar = ({ value }: { value: unknown }) =>
  typeof value === "string" && value.trim() !== ""
    ? value.trim().toUpperCase()
    : undefined;

const daftarSlugMerk = ({
  value,
}: {
  value: unknown;
}): string[] | undefined => {
  if (value === undefined || value === null || value === "") return undefined;
  const mentah = Array.isArray(value) ? value : [value];
  const hasil = mentah
    .flatMap((item) => (typeof item === "string" ? item.split(",") : []))
    .map((slug) => slug.trim().toLocaleLowerCase("id"))
    .filter(Boolean);

  for (const slug of hasil) {
    if (!/^[a-z0-9-]+$/.test(slug) || slug.length > 80) {
      throw new BadRequestException("Filter merk tidak valid.");
    }
  }

  return hasil.length > 0 ? Array.from(new Set(hasil)) : undefined;
};

export class FilterKatalogDto {
  @IsOptional()
  @Transform(keHurufBesar)
  @IsIn(["MANUAL", "MATIC"], {
    message: "Transmisi harus MANUAL atau MATIC.",
  })
  transmisi?: "MANUAL" | "MATIC";

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "Tahun dari harus berupa angka." })
  @Min(1990, { message: "Tahun dari minimal 1990." })
  @Max(TAHUN_BERJALAN, {
    message: `Tahun dari maksimal ${TAHUN_BERJALAN}.`,
  })
  tahunDari?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "Tahun sampai harus berupa angka." })
  @Min(1990, { message: "Tahun sampai minimal 1990." })
  @Max(TAHUN_BERJALAN, {
    message: `Tahun sampai maksimal ${TAHUN_BERJALAN}.`,
  })
  tahunSampai?: number;

  @IsOptional()
  @Transform(daftarSlugMerk)
  @IsArray({ message: "Filter merk tidak valid." })
  @ArrayMaxSize(20, { message: "Maksimal 20 merk dalam satu filter." })
  @IsString({ each: true, message: "Filter merk tidak valid." })
  merk?: string[];
}
