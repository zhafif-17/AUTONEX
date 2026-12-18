import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import type { Request } from "express";
import { aktorDari } from "../admin/aktor";
import { Peran } from "../auth/decorators/peran.decorator";
import { Publik } from "../auth/decorators/publik.decorator";
import { BuatUlasanDto } from "./dto/ulasan.dto";
import { UlasanService } from "./ulasan.service";

@Controller("ulasan")
export class UlasanController {
  constructor(private readonly ulasan: UlasanService) {}

  /** POST /api/ulasan */
  @Post()
  @Peran("BUYER")
  async buat(@Body() dto: BuatUlasanDto, @Req() req: Request) {
    return this.ulasan.buat(aktorDari(req), dto);
  }

  /** GET /api/ulasan/penjual/:penjualId */
  @Get("penjual/:penjualId")
  @Publik()
  async perPenjual(@Param("penjualId") penjualId: string) {
    return this.ulasan.perPenjual(penjualId);
  }
}
