import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Query,
  Req,
} from "@nestjs/common";
import type { Request } from "express";
import { Peran } from "../auth/decorators/peran.decorator";
import { aktorDari } from "./aktor";
import { DaftarNewsletterQueryDto } from "./dto/admin.dto";
import { NewsletterAdminService } from "./newsletter.service";

@Controller("admin/newsletter")
@Peran("ADMIN")
export class NewsletterAdminController {
  constructor(private readonly newsletter: NewsletterAdminService) {}

  /** GET /api/admin/newsletter?cari=&halaman=&perHalaman= */
  @Get()
  async daftar(@Query() query: DaftarNewsletterQueryDto) {
    return this.newsletter.daftar(query);
  }

  /** DELETE /api/admin/newsletter/:id */
  @Delete(":id")
  @HttpCode(HttpStatus.OK)
  async hapus(@Param("id") id: string, @Req() req: Request) {
    return this.newsletter.hapus(aktorDari(req), id);
  }
}
