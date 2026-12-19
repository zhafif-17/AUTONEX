import { Transform } from "class-transformer";
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

const rapikan = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

const rapikanTelepon = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.replace(/\D/g, "") : value;

const POLA_TELEPON = /^[0-9]{10,15}$/;
const PESAN_TELEPON = "Nomor telepon harus 10 sampai 15 digit angka.";

export class BuatJualMobilDto {
  @Transform(rapikan)
  @IsString({ message: "Merek harus berupa teks." })
  @IsNotEmpty({ message: "Merek wajib diisi." })
  @MaxLength(80, { message: "Merek maksimal 80 karakter." })
  merek!: string;

  @Transform(rapikan)
  @IsString({ message: "Model harus berupa teks." })
  @IsNotEmpty({ message: "Model wajib diisi." })
  @MaxLength(120, { message: "Model maksimal 120 karakter." })
  model!: string;

  @Transform(rapikan)
  @IsString({ message: "Tahun harus berupa teks." })
  @IsNotEmpty({ message: "Tahun wajib diisi." })
  @MaxLength(10, { message: "Tahun maksimal 10 karakter." })
  tahun!: string;

  @Transform(rapikan)
  @IsString({ message: "Tipe harus berupa teks." })
  @IsNotEmpty({ message: "Tipe wajib diisi." })
  @MaxLength(120, { message: "Tipe maksimal 120 karakter." })
  tipe!: string;

  @Transform(rapikan)
  @IsString({ message: "Jenis mesin harus berupa teks." })
  @IsNotEmpty({ message: "Jenis mesin wajib diisi." })
  @MaxLength(120, { message: "Jenis mesin maksimal 120 karakter." })
  mesin!: string;

  @Transform(rapikan)
  @IsString({ message: "Transmisi harus berupa teks." })
  @IsNotEmpty({ message: "Transmisi wajib diisi." })
  @MaxLength(60, { message: "Transmisi maksimal 60 karakter." })
  transmisi!: string;

  @Transform(rapikan)
  @IsString({ message: "Jarak tempuh harus berupa teks." })
  @IsNotEmpty({ message: "Jarak tempuh wajib diisi." })
  @MaxLength(40, { message: "Jarak tempuh maksimal 40 karakter." })
  jarakTempuh!: string;

  @Transform(rapikanTelepon)
  @IsString({ message: "Nomor telepon harus berupa teks." })
  @Matches(POLA_TELEPON, { message: PESAN_TELEPON })
  nomorTelepon!: string;
}

export class BuatTukarTambahDto extends BuatJualMobilDto {
  @Transform(rapikan)
  @IsString({ message: "Nama harus berupa teks." })
  @IsNotEmpty({ message: "Nama wajib diisi." })
  @MinLength(3, { message: "Nama minimal 3 karakter." })
  @MaxLength(100, { message: "Nama maksimal 100 karakter." })
  nama!: string;

  @Transform(rapikan)
  @IsString({ message: "Mobil incaran tidak valid." })
  @IsNotEmpty({ message: "Pilih mobil incaran dari katalog." })
  @MaxLength(160, { message: "Mobil incaran tidak valid." })
  mobilSlug!: string;
}
