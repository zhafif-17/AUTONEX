import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import {
  JualMobilController,
  TukarTambahController,
} from "./pengajuan.controller";
import { PengajuanService } from "./pengajuan.service";

@Module({
  imports: [PrismaModule],
  controllers: [JualMobilController, TukarTambahController],
  providers: [PengajuanService],
})
export class PengajuanModule {}
