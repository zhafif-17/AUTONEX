import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
} from "@nestjs/common";
import type { Request } from "express";
import { Peran } from "../auth/decorators/peran.decorator";
import { Publik } from "../auth/decorators/publik.decorator";
import { aktorDari } from "../admin/aktor";
import { ArtikelService } from "./artikel.service";
import { BuatArtikelDto, UbahArtikelDto } from "./dto/artikel.dto";

@Controller("artikel")
export class ArtikelPublikController {
  constructor(private readonly artikel: ArtikelService) {}

  /** GET /api/artikel */
  @Get()
  @Publik()
  async daftar() {
    return { artikel: await this.artikel.daftar() };
  }

  /** GET /api/artikel/:slug */
  @Get(":slug")
  @Publik()
  async detail(@Param("slug") slug: string) {
    const artikel = await this.artikel.detail(slug);
    if (!artikel) throw new NotFoundException("Artikel tidak ditemukan.");
    return { artikel };
  }
}

@Controller("admin/artikel")
@Peran("ADMIN")
export class ArtikelAdminController {
  constructor(private readonly artikel: ArtikelService) {}

  /** GET /api/admin/artikel */
  @Get()
  async daftar() {
    return { artikel: await this.artikel.daftar() };
  }

  /** POST /api/admin/artikel */
  @Post()
  async tambah(@Body() dto: BuatArtikelDto, @Req() req: Request) {
    return { artikel: await this.artikel.tambah(dto, aktorDari(req)) };
  }

  /** PATCH /api/admin/artikel/:id */
  @Patch(":id")
  async ubah(
    @Param("id") id: string,
    @Body() dto: UbahArtikelDto,
    @Req() req: Request,
  ) {
    return { artikel: await this.artikel.ubah(id, dto, aktorDari(req)) };
  }

  /** DELETE /api/admin/artikel/:id */
  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  async hapus(@Param("id") id: string, @Req() req: Request) {
    return this.artikel.hapus(id, aktorDari(req));
  }
}
