import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Job } from "bullmq";
import nodemailer, { type Transporter } from "nodemailer";
import {
  JOB_KODE_VERIFIKASI,
  QUEUE_EMAIL,
  type PayloadKodeVerifikasi,
} from "./mail.constants";

const PENGIRIM_BAWAAN = "AUTONEX <no-reply@autonex.test>";

/** Menyamarkan alamat email agar log tidak memuat data pribadi penuh. */
function samarkanEmail(email: string): string {
  const [nama, domain] = email.split("@");
  if (!domain) return "***";
  const awal = nama.slice(0, 2);
  return `${awal}${"*".repeat(Math.max(1, nama.length - 2))}@${domain}`;
}

function isiEmail(kode: string, berlakuMenit: number): string {
  return [
    "Kode verifikasi AUTONEX Anda:",
    "",
    kode,
    "",
    `Kode berlaku ${berlakuMenit} menit dan hanya dapat dipakai sekali.`,
    "Jika Anda tidak meminta kode ini, abaikan email ini.",
  ].join("\n");
}

@Processor(QUEUE_EMAIL)
export class MailProcessor extends WorkerHost {
  private readonly logger = new Logger(MailProcessor.name);
  private transporter: Transporter | null = null;
  private modeDev = false;

  constructor(private readonly config: ConfigService) {
    super();
  }

  private ambilTransporter(): Transporter {
    if (this.transporter) return this.transporter;

    const host = this.config.get<string>("SMTP_HOST")?.trim();
    if (!host) {
      // Tanpa SMTP (mis. di mesin lokal) email tidak benar-benar dikirim.
      // Kode ditulis ke log server supaya alur verifikasi tetap bisa dicoba.
      this.modeDev = true;
      this.logger.warn(
        "SMTP_HOST belum diisi. Kode verifikasi ditulis ke log server, bukan dikirim lewat email.",
      );
      this.transporter = nodemailer.createTransport({ jsonTransport: true });
      return this.transporter;
    }

    const port = Number(this.config.get<string>("SMTP_PORT") ?? 587);
    const user = this.config.get<string>("SMTP_USER")?.trim();
    const pass = this.config.get<string>("SMTP_PASS");

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      // Port 587 wajib upgrade ke TLS; jangan biarkan kredensial SMTP terkirim
      // tanpa enkripsi bila server tidak menawarkan STARTTLS.
      requireTLS: port !== 465,
      tls: { minVersion: "TLSv1.2" },
      auth: user ? { user, pass } : undefined,
    });
    return this.transporter;
  }

  async process(job: Job<PayloadKodeVerifikasi>): Promise<void> {
    if (job.name !== JOB_KODE_VERIFIKASI) {
      this.logger.warn(`Job ${job.name} tidak dikenal, dilewati.`);
      return;
    }

    const { email, kode, berlakuMenit } = job.data;
    const transporter = this.ambilTransporter();

    const info = await transporter.sendMail({
      from: this.config.get<string>("MAIL_FROM") ?? PENGIRIM_BAWAAN,
      to: email,
      subject: "Kode verifikasi AUTONEX",
      text: isiEmail(kode, berlakuMenit),
    });

    if (this.modeDev) {
      this.logger.log(
        `[mode lokal] Kode verifikasi untuk ${samarkanEmail(email)}: ${kode}`,
      );
    } else {
      this.logger.log(
        `Email kode verifikasi terkirim ke ${samarkanEmail(email)} (${info.messageId ?? "ok"}).`,
      );
    }
  }
}
