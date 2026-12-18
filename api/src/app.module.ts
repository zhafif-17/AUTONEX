import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AdminModule } from "./admin/admin.module";
import { AuthModule } from "./auth/auth.module";
import { validasiEnv } from "./config/env.validation";
import { KatalogModule } from "./katalog/katalog.module";
import { MailModule } from "./mail/mail.module";
import { PenawaranModule } from "./penawaran/penawaran.module";
import { PenjualMobilModule } from "./penjual/mobil/penjual-mobil.module";
import { PrismaModule } from "./prisma/prisma.module";
import { PenjualPublikModule } from "./profil/penjual-publik.module";
import { ProfilModule } from "./profil/profil.module";
import { TestDriveModule } from "./test-drive/test-drive.module";
import { WishlistModule } from "./wishlist/wishlist.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env"],
      validate: validasiEnv,
    }),
    PrismaModule,
    MailModule,
    AuthModule,
    AdminModule,
    KatalogModule,
    ProfilModule,
    PenjualMobilModule,
    WishlistModule,
    PenawaranModule,
    TestDriveModule,
    // Rute publik `/penjual/:id` diimpor paling akhir agar tidak menangkap
    // rute statis `/penjual/mobil` dan `/penjual/penawaran`.
    PenjualPublikModule,
  ],
})
export class AppModule {}
