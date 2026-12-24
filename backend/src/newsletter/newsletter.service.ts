import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class NewsletterService {
  constructor(private readonly prisma: PrismaService) {}

  async daftar(email: string) {
    const row = await this.prisma.newsletter.upsert({
      where: { email },
      update: {},
      create: { email },
    });
    return { email: row.email };
  }
}
