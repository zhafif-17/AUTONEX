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
import { BuatRentalDto, UbahRentalDto } from "./dto/admin.dto";
import { RentalService } from "./rental.service";

@Controller("admin/rental")
@Peran("ADMIN")
export class RentalController {
  constructor(private readonly rental: RentalService) {}

  /** GET /api/admin/rental */
  @Get()
  async daftar() {
    return { rental: await this.rental.daftar() };
  }

  /** POST /api/admin/rental */
  @Post()
  async tambah(@Body() dto: BuatRentalDto, @Req() req: Request) {
    return { rental: await this.rental.tambah(dto, aktorDari(req)) };
  }

  /** PATCH /api/admin/rental/:id */
  @Patch(":id")
  async ubah(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UbahRentalDto,
    @Req() req: Request,
  ) {
    return { rental: await this.rental.ubah(id, dto, aktorDari(req)) };
  }

  /** DELETE /api/admin/rental/:id */
  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  async hapus(@Param("id", ParseIntPipe) id: number, @Req() req: Request) {
    return this.rental.hapus(id, aktorDari(req));
  }
}
