import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
} from "@nestjs/common";
import type { Request } from "express";
import { aktorDari } from "../admin/aktor";
import { Peran } from "../auth/decorators/peran.decorator";
import { TambahWishlistDto } from "./dto/wishlist.dto";
import { WishlistService } from "./wishlist.service";

@Controller("wishlist")
@Peran("BUYER")
export class WishlistController {
  constructor(private readonly wishlist: WishlistService) {}

  /** GET /api/wishlist */
  @Get()
  async daftar(@Req() req: Request) {
    return { wishlist: await this.wishlist.daftar(aktorDari(req).id) };
  }

  /** POST /api/wishlist */
  @Post()
  async tambah(@Body() dto: TambahWishlistDto, @Req() req: Request) {
    return this.wishlist.tambah(aktorDari(req).id, dto.mobilId);
  }

  /** DELETE /api/wishlist/:mobilId */
  @Delete(":mobilId")
  @HttpCode(HttpStatus.OK)
  async hapus(@Param("mobilId") mobilId: string, @Req() req: Request) {
    return this.wishlist.hapus(aktorDari(req).id, mobilId);
  }
}
