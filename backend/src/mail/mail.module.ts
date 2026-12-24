import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { koneksiRedis, QUEUE_EMAIL } from "./mail.constants";
import { MailProcessor } from "./mail.processor";
import { MailService } from "./mail.service";

@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: koneksiRedis(config.get<string>("REDIS_URL")),
      }),
    }),
    BullModule.registerQueue({ name: QUEUE_EMAIL }),
  ],
  providers: [MailService, MailProcessor],
  exports: [MailService],
})
export class MailModule {}
