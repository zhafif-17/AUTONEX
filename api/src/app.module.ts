import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./auth/auth.module";
import { validasiEnv } from "./config/env.validation";
import { MailModule } from "./mail/mail.module";
import { PrismaModule } from "./prisma/prisma.module";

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
  ],
})
export class AppModule {}
