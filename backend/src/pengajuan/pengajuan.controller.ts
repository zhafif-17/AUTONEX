import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { Publik } from "../auth/decorators/publik.decorator";
import { BuatJualMobilDto, BuatTukarTambahDto } from "./pengajuan.dto";
import { PengajuanService } from "./pengajuan.service";

@Controller("jual-mobil")
export class JualMobilController {
  constructor(private readonly pengajuan: PengajuanService) {}

  /** POST /api/jual-mobil */
  @Post()
  @Publik()
  @HttpCode(HttpStatus.CREATED)
  async kirim(@Body() dto: BuatJualMobilDto) {
    const hasil = await this.pengajuan.simpanJualMobil(dto);
    return { berhasil: true, id: hasil.id };
  }
}

@Controller("tukar-tambah")
export class TukarTambahController {
  constructor(private readonly pengajuan: PengajuanService) {}

  /** POST /api/tukar-tambah */
  @Post()
  @Publik()
  @HttpCode(HttpStatus.CREATED)
  async kirim(@Body() dto: BuatTukarTambahDto) {
    const hasil = await this.pengajuan.simpanTukarTambah(dto);
    return { berhasil: true, id: hasil.id };
  }
}
