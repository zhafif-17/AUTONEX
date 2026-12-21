import { Body, Controller, Get, Param, Post, Req } from "@nestjs/common";
import type { Request } from "express";
import { aktorDari } from "../admin/aktor";
import { Peran } from "../auth/decorators/peran.decorator";
import { ChatService } from "./chat.service";
import { BuatPercakapanDto } from "./dto/chat.dto";

@Controller("percakapan")
@Peran("BUYER", "SELLER")
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  /** GET /api/percakapan */
  @Get()
  async daftar(@Req() req: Request) {
    return { percakapan: await this.chat.daftar(aktorDari(req)) };
  }

  /** GET /api/percakapan/belum-dibaca */
  @Get("belum-dibaca")
  async belumDibaca(@Req() req: Request) {
    return { jumlah: await this.chat.jumlahBelumDibaca(aktorDari(req)) };
  }

  /** GET /api/percakapan/:id */
  @Get(":id")
  async detail(@Param("id") id: string, @Req() req: Request) {
    return { percakapan: await this.chat.detail(aktorDari(req), id) };
  }

  /** POST /api/percakapan */
  @Post()
  @Peran("BUYER")
  async buat(@Body() dto: BuatPercakapanDto, @Req() req: Request) {
    return this.chat.buat(aktorDari(req), dto);
  }

  /** POST /api/percakapan/:id/baca */
  @Post(":id/baca")
  async tandaiDibaca(@Param("id") id: string, @Req() req: Request) {
    return this.chat.tandaiDibaca(aktorDari(req), id);
  }
}
