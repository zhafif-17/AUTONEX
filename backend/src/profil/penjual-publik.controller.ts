import { Controller, Get, Param } from "@nestjs/common";
import { Publik } from "../auth/decorators/publik.decorator";
import { ProfilService } from "./profil.service";

@Controller("penjual")
export class PenjualPublikController {
  constructor(private readonly profil: ProfilService) {}

  /** GET /api/penjual/:id */
  @Get(":id")
  @Publik()
  async detail(@Param("id") id: string) {
    return this.profil.profilPublik(id);
  }
}
