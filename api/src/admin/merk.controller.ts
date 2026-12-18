import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from "@nestjs/common";
import type { Request } from "express";
import { Peran } from "../auth/decorators/peran.decorator";
import { aktorDari } from "./aktor";
import { NamaMerkDto } from "./dto/admin.dto";
import { MerkService } from "./merk.service";

@Controller("admin/merk")
@Peran("ADMIN")
export class MerkController {
  constructor(private readonly merk: MerkService) {}

  /** GET /api/admin/merk */
  @Get()
  async daftar() {
    return { merk: await this.merk.daftar() };
  }

  /** POST /api/admin/merk */
  @Post()
  async tambah(@Body() dto: NamaMerkDto) {
    return { merk: await this.merk.tambah(dto.nama) };
  }

  /** PATCH /api/admin/merk/:id */
  @Patch(":id")
  async ubah(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: NamaMerkDto,
    @Req() req: Request,
  ) {
    return { merk: await this.merk.ubah(id, dto.nama, aktorDari(req)) };
  }

  /** DELETE /api/admin/merk/:id */
  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  async hapus(@Param("id", ParseIntPipe) id: number, @Req() req: Request) {
    return this.merk.hapus(id, aktorDari(req));
  }
}
