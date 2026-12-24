import { Module } from "@nestjs/common";
import { PrismaModule } from "../../prisma/prisma.module";
import { ProfilModule } from "../../profil/profil.module";
import { PenjualMobilController } from "./penjual-mobil.controller";
import { PenjualMobilService } from "./penjual-mobil.service";

@Module({
  imports: [PrismaModule, ProfilModule],
  controllers: [PenjualMobilController],
  providers: [PenjualMobilService],
  exports: [PenjualMobilService],
})
export class PenjualMobilModule {}
