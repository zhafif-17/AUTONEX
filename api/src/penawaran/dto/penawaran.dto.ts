import { Transform } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

const BATAS_NOMINAL = 999_999_999_999_999;

export class BuatPenawaranDto {
  @Transform(rapikan)
  @IsString({ message: "ID mobil harus berupa teks." })
  @IsNotEmpty({ message: "ID mobil wajib diisi." })
  @MaxLength(64, { message: "ID mobil tidak valid." })
  @Matches(/^[a-zA-Z0-9_-]+$/, { message: "ID mobil tidak valid." })
  mobilId!: string;

  @IsInt({ message: "Nominal penawaran harus berupa bilangan bulat." })
  @Min(1, { message: "Nominal penawaran harus lebih dari 0." })
  @Max(BATAS_NOMINAL, { message: "Nominal penawaran terlalu besar." })
  nominal!: number;
}

export class TanggapanPenawaranDto {
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toUpperCase() : value,
  )
  @IsIn(["DITERIMA", "DITOLAK"], {
    message: "Tanggapan harus DITERIMA atau DITOLAK.",
  })
  status!: "DITERIMA" | "DITOLAK";
}
