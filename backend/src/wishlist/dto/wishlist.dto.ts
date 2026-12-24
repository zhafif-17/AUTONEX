import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, Matches, MaxLength } from "class-validator";

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

export class TambahWishlistDto {
  @Transform(rapikan)
  @IsString({ message: "ID mobil harus berupa teks." })
  @IsNotEmpty({ message: "ID mobil wajib diisi." })
  @MaxLength(64, { message: "ID mobil tidak valid." })
  @Matches(/^[a-zA-Z0-9_-]+$/, { message: "ID mobil tidak valid." })
  mobilId!: string;
}
