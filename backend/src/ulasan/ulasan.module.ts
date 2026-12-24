import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { UlasanController } from "./ulasan.controller";
import { UlasanService } from "./ulasan.service";

@Module({
  imports: [PrismaModule],
  controllers: [UlasanController],
  providers: [UlasanService],
  exports: [UlasanService],
})
export class UlasanModule {}
