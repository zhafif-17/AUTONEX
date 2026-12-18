import { Module } from "@nestjs/common";
import { PenjualPublikController } from "./penjual-publik.controller";
import { ProfilModule } from "./profil.module";

/**
 * Rute publik `/api/penjual/:id` dipisah agar dapat diimpor paling akhir.
 * Rute dinamis ini akan menangkap `/api/penjual/*` lain bila didaftarkan
 * lebih dulu, sehingga modul dengan rute statis (mis. `/penjual/penawaran`)
 * harus terdaftar sebelum modul ini.
 */
@Module({
  imports: [ProfilModule],
  controllers: [PenjualPublikController],
})
export class PenjualPublikModule {}
