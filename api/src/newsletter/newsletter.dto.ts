import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, MaxLength } from "class-validator";

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim().toLowerCase() : value;

export class BuatNewsletterDto {
  @Transform(rapikan)
  @IsNotEmpty({ message: "Email wajib diisi." })
  @IsEmail({}, { message: "Format email tidak valid." })
  @MaxLength(191, { message: "Email maksimal 191 karakter." })
  email!: string;
}
