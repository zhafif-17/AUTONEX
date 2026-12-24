import { Body, Controller, Get, Patch, Req } from "@nestjs/common";
import type { Request } from "express";
import { aktorDari } from "../admin/aktor";
import { Peran } from "../auth/decorators/peran.decorator";
import { SimpanProfilPenjualDto, UbahProfilDto } from "./dto/profil.dto";
import { ProfilService } from "./profil.service";

@Controller("profil")
export class ProfilController {
  constructor(private readonly profil: ProfilService) {}

  /** GET /api/profil */
  @Get()
  async saya(@Req() req: Request) {
    return { user: await this.profil.ambilProfilSaya(aktorDari(req).id) };
  }

  /** PATCH /api/profil */
  @Patch()
  async ubahSaya(@Body() dto: UbahProfilDto, @Req() req: Request) {
    return { user: await this.profil.ubahProfilSaya(aktorDari(req).id, dto) };
  }

  /** GET /api/profil/penjual */
  @Get("penjual")
  @Peran("SELLER")
  async penjual(@Req() req: Request) {
    return this.profil.ambilProfilPenjual(aktorDari(req).id);
  }

  /** PATCH /api/profil/penjual */
  @Patch("penjual")
  @Peran("SELLER")
  async simpanPenjual(
    @Body() dto: SimpanProfilPenjualDto,
    @Req() req: Request,
  ) {
    return this.profil.simpanProfilPenjual(aktorDari(req), dto);
  }
}
