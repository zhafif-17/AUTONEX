import { Body, Controller, Get, Param, Patch, Req } from "@nestjs/common";
import type { Request } from "express";
import { aktorDari } from "../admin/aktor";
import { Peran } from "../auth/decorators/peran.decorator";
import { TanggapanPenawaranDto } from "./dto/penawaran.dto";
import { PenawaranService } from "./penawaran.service";

@Controller("penjual/penawaran")
@Peran("SELLER")
export class PenjualPenawaranController {
  constructor(private readonly penawaran: PenawaranService) {}

  /** GET /api/penjual/penawaran */
  @Get()
  async masuk(@Req() req: Request) {
    return { penawaran: await this.penawaran.masuk(aktorDari(req)) };
  }

  /** PATCH /api/penjual/penawaran/:id */
  @Patch(":id")
  async tanggapi(
    @Param("id") id: string,
    @Body() dto: TanggapanPenawaranDto,
    @Req() req: Request,
  ) {
    return {
      penawaran: await this.penawaran.tanggapi(aktorDari(req), id, dto),
    };
  }
}
