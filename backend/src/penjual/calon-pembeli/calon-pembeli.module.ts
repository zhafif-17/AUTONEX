import { Module } from "@nestjs/common";
import { PrismaModule } from "../../prisma/prisma.module";
import { CalonPembeliController } from "./calon-pembeli.controller";
import { CalonPembeliService } from "./calon-pembeli.service";

@Module({
  imports: [PrismaModule],
  controllers: [CalonPembeliController],
  providers: [CalonPembeliService],
  exports: [CalonPembeliService],
})
export class CalonPembeliModule {}
