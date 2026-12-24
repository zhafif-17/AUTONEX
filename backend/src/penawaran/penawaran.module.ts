import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { PenawaranController } from "./penawaran.controller";
import { PenawaranService } from "./penawaran.service";
import { PenjualPenawaranController } from "./penjual-penawaran.controller";

@Module({
  imports: [PrismaModule],
  controllers: [PenawaranController, PenjualPenawaranController],
  providers: [PenawaranService],
  exports: [PenawaranService],
})
export class PenawaranModule {}
