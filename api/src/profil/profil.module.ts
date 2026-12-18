import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { PenjualPublikController } from "./penjual-publik.controller";
import { ProfilController } from "./profil.controller";
import { ProfilService } from "./profil.service";

@Module({
  imports: [PrismaModule],
  controllers: [ProfilController, PenjualPublikController],
  providers: [ProfilService],
  exports: [ProfilService],
})
export class ProfilModule {}
