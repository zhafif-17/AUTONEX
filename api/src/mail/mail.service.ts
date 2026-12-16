import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import type { Queue } from "bullmq";
import {
  JOB_KODE_VERIFIKASI,
  QUEUE_EMAIL,
  type PayloadKodeVerifikasi,
} from "./mail.constants";

@Injectable()
export class MailService {
  constructor(
    @InjectQueue(QUEUE_EMAIL)
    private readonly antrean: Queue<PayloadKodeVerifikasi>,
  ) {}

  /**
   * Pengiriman email dijalankan lewat antrean BullMQ supaya permintaan HTTP
   * tidak menunggu server SMTP.
   */
  async kirimKodeVerifikasi(payload: PayloadKodeVerifikasi): Promise<void> {
    await this.antrean.add(JOB_KODE_VERIFIKASI, payload, {
      attempts: 3,
      backoff: { type: "exponential", delay: 5000 },
      removeOnComplete: 100,
      removeOnFail: 500,
    });
  }
}
