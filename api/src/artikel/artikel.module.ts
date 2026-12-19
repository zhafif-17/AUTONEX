import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import {
  ArtikelAdminController,
  ArtikelPublikController,
} from "./artikel.controller";
import { ArtikelService } from "./artikel.service";

@Module({
  imports: [PrismaModule],
  controllers: [ArtikelPublikController, ArtikelAdminController],
  providers: [ArtikelService],
})
export class ArtikelModule {}
