import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { Publik } from "../auth/decorators/publik.decorator";
import { BuatNewsletterDto } from "./newsletter.dto";
import { NewsletterService } from "./newsletter.service";

@Controller("newsletter")
export class NewsletterController {
  constructor(private readonly newsletter: NewsletterService) {}

  /** POST /api/newsletter */
  @Post()
  @Publik()
  @HttpCode(HttpStatus.CREATED)
  async daftar(@Body() dto: BuatNewsletterDto) {
    const hasil = await this.newsletter.daftar(dto.email);
    return { berhasil: true, email: hasil.email };
  }
}
