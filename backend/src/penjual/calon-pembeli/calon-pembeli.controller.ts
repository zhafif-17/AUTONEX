import { Controller, Get, Query, Req } from "@nestjs/common";
import type { Request } from "express";
import { aktorDari } from "../../admin/aktor";
import { Peran } from "../../auth/decorators/peran.decorator";
import { CalonPembeliService } from "./calon-pembeli.service";

@Controller("penjual/calon-pembeli")
@Peran("SELLER")
export class CalonPembeliController {
  constructor(private readonly calonPembeli: CalonPembeliService) {}

  /** GET /api/penjual/calon-pembeli */
  @Get()
  async daftar(@Req() req: Request, @Query("mobilId") mobilId?: string) {
    return this.calonPembeli.daftar(aktorDari(req), mobilId?.trim());
  }
}
