import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { BuatJualMobilDto, BuatTukarTambahDto } from "./pengajuan.dto";

@Injectable()
export class PengajuanService {
  private readonly logger = new Logger(PengajuanService.name);

  constructor(private readonly prisma: PrismaService) {}

  async simpanJualMobil(dto: BuatJualMobilDto) {
    const pengajuan = await this.prisma.pengajuanJualMobil.create({
      data: {
        merek: dto.merek,
        model: dto.model,
        tahun: dto.tahun,
        tipe: dto.tipe,
        mesin: dto.mesin,
        transmisi: dto.transmisi,
        jarakTempuh: dto.jarakTempuh,
        nomorTelepon: dto.nomorTelepon,
      },
    });

    this.logger.log(
      `Pengajuan jual mobil ${dto.merek} ${dto.model} (${pengajuan.id}).`,
    );

    return { id: pengajuan.id };
  }

  async simpanTukarTambah(dto: BuatTukarTambahDto) {
    const pengajuan = await this.prisma.pengajuanTukarTambah.create({
      data: {
        merek: dto.merek,
        model: dto.model,
        tahun: dto.tahun,
        tipe: dto.tipe,
        mesin: dto.mesin,
        transmisi: dto.transmisi,
        jarakTempuh: dto.jarakTempuh,
        nama: dto.nama,
        nomorTelepon: dto.nomorTelepon,
        mobilSlug: dto.mobilSlug,
      },
    });

    this.logger.log(
      `Pengajuan tukar tambah ${dto.merek} ${dto.model} -> ${dto.mobilSlug} (${pengajuan.id}).`,
    );

    return { id: pengajuan.id };
  }
}
