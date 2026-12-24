import { Controller, Get, Header, Param } from "@nestjs/common";
import { Publik } from "../auth/decorators/publik.decorator";
import { SeoService } from "./seo.service";

@Controller()
export class SeoController {
  constructor(private readonly seo: SeoService) {}

  /** GET /api/sitemap */
  @Get("sitemap")
  @Publik()
  @Header("Cache-Control", "public, max-age=3600")
  async sitemap() {
    return this.seo.sitemap();
  }

  /** GET /api/mobil/:slug/metadata */
  @Get("mobil/:slug/metadata")
  @Publik()
  async metadata(@Param("slug") slug: string) {
    return { metadata: await this.seo.metadata(slug) };
  }
}
