import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
} from "@nestjs/common";
import type { Request } from "express";
import { Peran } from "../auth/decorators/peran.decorator";
import { Publik } from "../auth/decorators/publik.decorator";
import { aktorDari } from "./aktor";
import { BannerService } from "./banner.service";
import { BuatBannerDto, UbahBannerDto } from "./dto/banner.dto";

@Controller("banner")
export class BannerPublikController {
  constructor(private readonly banner: BannerService) {}

  /** GET /api/banner */
  @Get()
  @Publik()
  async daftar() {
    return { banner: await this.banner.daftarPublik() };
  }
}

@Controller("admin/banner")
@Peran("ADMIN")
export class BannerAdminController {
  constructor(private readonly banner: BannerService) {}

  /** GET /api/admin/banner */
  @Get()
  async daftar() {
    return { banner: await this.banner.daftarAdmin() };
  }

  /** POST /api/admin/banner */
  @Post()
  async tambah(@Body() dto: BuatBannerDto, @Req() req: Request) {
    return { banner: await this.banner.tambah(dto, aktorDari(req)) };
  }

  /** PATCH /api/admin/banner/:id */
  @Patch(":id")
  async ubah(
    @Param("id") id: string,
    @Body() dto: UbahBannerDto,
    @Req() req: Request,
  ) {
    return { banner: await this.banner.ubah(id, dto, aktorDari(req)) };
  }

  /** DELETE /api/admin/banner/:id */
  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  async hapus(@Param("id") id: string, @Req() req: Request) {
    return this.banner.hapus(id, aktorDari(req));
  }
}
