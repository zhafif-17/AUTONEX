import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from "class-validator";

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

const TANPA_HTML = /^[^<>]*$/;

const keBoolean = ({ value }: { value: unknown }) => {
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
};

export class SimpanInspeksiDto {
  @Transform(rapikan)
  @IsString({ message: "Kondisi mesin harus berupa teks." })
  @IsNotEmpty({ message: "Kondisi mesin wajib diisi." })
  @MaxLength(500, { message: "Kondisi mesin maksimal 500 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  kondisiMesin!: string;

  @Transform(rapikan)
  @IsString({ message: "Kondisi bodi dan cat harus berupa teks." })
  @IsNotEmpty({ message: "Kondisi bodi dan cat wajib diisi." })
  @MaxLength(500, { message: "Kondisi bodi dan cat maksimal 500 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  kondisiBodi!: string;

  @Transform(rapikan)
  @IsString({ message: "Kondisi interior harus berupa teks." })
  @IsNotEmpty({ message: "Kondisi interior wajib diisi." })
  @MaxLength(500, { message: "Kondisi interior maksimal 500 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  kondisiInterior!: string;

  @Transform(rapikan)
  @IsString({ message: "Kondisi kaki-kaki harus berupa teks." })
  @IsNotEmpty({ message: "Kondisi kaki-kaki wajib diisi." })
  @MaxLength(500, { message: "Kondisi kaki-kaki maksimal 500 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  kondisiKakiKaki!: string;

  @Transform(keBoolean)
  @IsBoolean({ message: "Riwayat kecelakaan wajib diisi (Ya atau Tidak)." })
  pernahKecelakaan!: boolean;

  @Transform(rapikan)
  @IsString({ message: "Tanggal inspeksi wajib diisi." })
  @IsNotEmpty({ message: "Tanggal inspeksi wajib diisi." })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: "Tanggal inspeksi harus berformat YYYY-MM-DD.",
  })
  tanggalInspeksi!: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Nomor sertifikat harus berupa teks." })
  @MaxLength(100, { message: "Nomor sertifikat maksimal 100 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  nomorSertifikat?: string;

  @IsOptional()
  @Transform(rapikan)
  @IsString({ message: "Catatan harus berupa teks." })
  @MaxLength(500, { message: "Catatan maksimal 500 karakter." })
  @Matches(TANPA_HTML, {
    message: "Teks mengandung karakter yang tidak diizinkan.",
  })
  catatan?: string;
}
