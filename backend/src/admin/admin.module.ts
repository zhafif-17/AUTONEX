import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import {
  BannerAdminController,
  BannerPublikController,
} from "./banner.controller";
import { BannerService } from "./banner.service";
import { MerkController } from "./merk.controller";
import { MerkService } from "./merk.service";
import { NewsletterAdminController } from "./newsletter.controller";
import { NewsletterAdminService } from "./newsletter.service";
import { PenggunaController } from "./pengguna.controller";
import { PenggunaService } from "./pengguna.service";
import { RentalController } from "./rental.controller";
import { RentalService } from "./rental.service";

@Module({
  imports: [PrismaModule],
  controllers: [
    MerkController,
    RentalController,
    PenggunaController,
    BannerPublikController,
    BannerAdminController,
    NewsletterAdminController,
  ],
  providers: [
    MerkService,
    RentalService,
    PenggunaService,
    BannerService,
    NewsletterAdminService,
  ],
})
export class AdminModule {}
