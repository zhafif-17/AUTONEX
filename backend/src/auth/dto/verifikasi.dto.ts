import { Matches } from "class-validator";

export class VerifikasiDto {
  @Matches(/^\d{6}$/, {
    message: "Kode verifikasi harus 6 digit angka.",
  })
  kode!: string;
}
