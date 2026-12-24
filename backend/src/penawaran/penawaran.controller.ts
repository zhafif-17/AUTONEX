import { Body, Controller, Get, Post, Req } from "@nestjs/common";
import type { Request } from "express";
import { aktorDari } from "../admin/aktor";
import { Peran } from "../auth/decorators/peran.decorator";
import { BuatPenawaranDto } from "./dto/penawaran.dto";
import { PenawaranService } from "./penawaran.service";

@Controller("penawaran")
@Peran("BUYER")
export class PenawaranController {
  constructor(private readonly penawaran: PenawaranService) {}

  /** GET /api/penawaran */
  @Get()
  async riwayat(@Req() req: Request) {
    return { penawaran: await this.penawaran.riwayat(aktorDari(req)) };
  }

  /** POST /api/penawaran */
  @Post()
  async buat(@Body() dto: BuatPenawaranDto, @Req() req: Request) {
    return this.penawaran.buat(aktorDari(req), dto);
  }
}
