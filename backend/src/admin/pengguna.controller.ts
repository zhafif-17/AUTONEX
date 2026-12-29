import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Query,
  Req,
} from "@nestjs/common";
import type { Request } from "express";
import { Peran } from "../auth/decorators/peran.decorator";
import { aktorDari } from "./aktor";
import {
  DaftarPenggunaQueryDto,
  UbahPeranDto,
  UbahStatusDto,
} from "./dto/admin.dto";
import { PenggunaService } from "./pengguna.service";

@Controller("admin/pengguna")
@Peran("ADMIN")
export class PenggunaController {
  constructor(private readonly pengguna: PenggunaService) {}

  /** GET /api/admin/pengguna?cari=&peran=&halaman=&perHalaman= */
  @Get()
  async daftar(@Query() query: DaftarPenggunaQueryDto) {
    return this.pengguna.daftar(query);
  }

  /** PATCH /api/admin/pengguna/:id/peran */
  @Patch(":id/peran")
  @HttpCode(HttpStatus.OK)
  async ubahPeran(
    @Param("id") id: string,
    @Body() dto: UbahPeranDto,
    @Req() req: Request,
  ) {
    return {
      pengguna: await this.pengguna.ubahPeran(aktorDari(req), id, dto.peran),
    };
  }

  /** PATCH /api/admin/pengguna/:id/status */
  @Patch(":id/status")
  @HttpCode(HttpStatus.OK)
  async ubahStatus(
    @Param("id") id: string,
    @Body() dto: UbahStatusDto,
    @Req() req: Request,
  ) {
    return {
      pengguna: await this.pengguna.ubahStatus(
        aktorDari(req),
        id,
        dto.isActive,
      ),
    };
  }

  /** DELETE /api/admin/pengguna/:id */
  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  async hapus(@Param("id") id: string, @Req() req: Request) {
    return this.pengguna.hapus(aktorDari(req), id);
  }
}
