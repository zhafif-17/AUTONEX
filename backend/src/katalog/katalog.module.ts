import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { KatalogController } from "./katalog.controller";
import { KatalogService } from "./katalog.service";

@Module({
  imports: [PrismaModule],
  controllers: [KatalogController],
  providers: [KatalogService],
  exports: [KatalogService],
})
export class KatalogModule {}
