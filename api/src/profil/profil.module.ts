import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { ProfilController } from "./profil.controller";
import { ProfilService } from "./profil.service";

@Module({
  imports: [PrismaModule],
  controllers: [ProfilController],
  providers: [ProfilService],
  exports: [ProfilService],
})
export class ProfilModule {}
