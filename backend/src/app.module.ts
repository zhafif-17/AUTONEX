import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { AdminModule } from "./admin/admin.module";
import { ArtikelModule } from "./artikel/artikel.module";
import { AuthModule } from "./auth/auth.module";
import { ChatModule } from "./chat/chat.module";
import { validasiEnv } from "./config/env.validation";
import { KatalogModule } from "./katalog/katalog.module";
import { MailModule } from "./mail/mail.module";
import { NewsletterModule } from "./newsletter/newsletter.module";
import { PengajuanModule } from "./pengajuan/pengajuan.module";
import { PenawaranModule } from "./penawaran/penawaran.module";
import { CalonPembeliModule } from "./penjual/calon-pembeli/calon-pembeli.module";
import { PenjualMobilModule } from "./penjual/mobil/penjual-mobil.module";
import { PrismaModule } from "./prisma/prisma.module";
import { PenjualPublikModule } from "./profil/penjual-publik.module";
import { ProfilModule } from "./profil/profil.module";
import { SeoModule } from "./seo/seo.module";
import { TestDriveModule } from "./test-drive/test-drive.module";
import { UlasanModule } from "./ulasan/ulasan.module";
import { WishlistModule } from "./wishlist/wishlist.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env"],
      validate: validasiEnv,
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const ttl = Number(config.get<string>("RATE_LIMIT_TTL") ?? 60_000);
        const limit = Number(config.get<string>("RATE_LIMIT_LIMIT") ?? 100);

        return {
          throttlers: [
            {
              name: "default",
              ttl: Number.isFinite(ttl) && ttl > 0 ? ttl : 60_000,
              limit: Number.isFinite(limit) && limit > 0 ? limit : 100,
            },
          ],
          errorMessage:
            "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.",
        };
      },
    }),
    PrismaModule,
    MailModule,
    AuthModule,
    AdminModule,
    ArtikelModule,
    NewsletterModule,
    PengajuanModule,
    KatalogModule,
    ProfilModule,
    PenjualMobilModule,
    WishlistModule,
    PenawaranModule,
    TestDriveModule,
    ChatModule,
    UlasanModule,
    CalonPembeliModule,
    SeoModule,
    // Rute publik `/penjual/:id` diimpor paling akhir agar tidak menangkap
    // rute statis `/penjual/mobil` dan `/penjual/penawaran`.
    PenjualPublikModule,
  ],
})
export class AppModule {}
