import { Controller, Get, Param, Query, Req } from "@nestjs/common";
import type { Request } from "express";
import { Publik } from "../auth/decorators/publik.decorator";
import { PublikOpsional } from "../auth/decorators/publik-opsional.decorator";
import { FilterKatalogDto } from "./dto/filter-katalog.dto";
import { KatalogService } from "./katalog.service";

@Controller("mobil")
export class KatalogController {
  constructor(private readonly katalog: KatalogService) {}

  /** GET /api/mobil?transmisi=&tahunDari=&tahunSampai=&merk= */
  @Get()
  @Publik()
  async daftar(@Query() filter: FilterKatalogDto) {
    return this.katalog.daftar(filter);
  }

  /** GET /api/mobil/:slug */
  @Get(":slug")
  @PublikOpsional()
  async detail(@Param("slug") slug: string, @Req() req: Request) {
    return this.katalog.detail(slug, req.pengguna);
  }
}
