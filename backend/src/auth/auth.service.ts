import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcrypt";
import { OAuth2Client } from "google-auth-library";
import { randomInt } from "node:crypto";
import type { Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { MailService } from "../mail/mail.service";
import {
  PEMBIT_TOKEN,
  SESI_BERLAKU_MS,
  TAHAP_SESI,
  TAHAP_VERIFIKASI,
  VERIFIKASI_BERLAKU_MS,
} from "./cookie";

const KODE_BERLAKU_MS = 10 * 60 * 1000;
const KODE_BERLAKU_MENIT = 10;
const MAKS_PERCOBAAN = 5;
const COOLDOWN_KIRIM_ULANG_MS = 60 * 1000;
const BCRYPT_ROUNDS = 10;

/** Penerbit ID token yang diterima Google Identity Services. */
const PENERBIT_GOOGLE = ["https://accounts.google.com", "accounts.google.com"];

export type AkunPublik = {
  id: string;
  email: string;
  nomorTelepon: string | null;
  nama: string;
  role: Role;
};

export type HasilMintaKode = {
  email: string;
  nama: string;
  kedaluwarsaAt: Date;
  cooldownDetik: number;
};

/** Menyamarkan alamat email agar log tidak memuat data pribadi penuh. */
function samarkanEmail(email: string | null | undefined): string {
  if (!email) return "***";
  const [nama, domain] = email.split("@");
  if (!domain) return "***";
  const awal = nama.slice(0, 2);
  return `${awal}${"*".repeat(Math.max(1, nama.length - 2))}@${domain}`;
}

function keAkunPublik(user: {
  id: string;
  email: string | null;
  nomorTelepon: string | null;
  nama: string;
  role: Role;
}): AkunPublik {
  return {
    id: user.id,
    email: user.email ?? "",
    nomorTelepon: user.nomorTelepon,
    nama: user.nama,
    role: user.role,
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  /** Memverifikasi ID token Google, menyiapkan akun, lalu mengirim kode ke email. */
  async masukGoogle(idToken: string): Promise<HasilMintaKode & { id: string }> {
    const clientId = this.config.get<string>("GOOGLE_CLIENT_ID")?.trim();
    if (!clientId) {
      throw new ServiceUnavailableException(
        "Login Google belum dikonfigurasi di server.",
      );
    }

    const klien = new OAuth2Client(clientId);
    let muatan: {
      sub?: string;
      iss?: string;
      aud?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    } | null;

    try {
      const tiket = await klien.verifyIdToken({ idToken, audience: clientId });
      muatan = tiket.getPayload() ?? null;
    } catch {
      throw new UnauthorizedException(
        "Token Google tidak valid atau sudah kedaluwarsa.",
      );
    }

    // Pemeriksaan ganda: penerbit dan audiens harus benar-benar milik aplikasi.
    if (!muatan || !PENERBIT_GOOGLE.includes(muatan.iss ?? "")) {
      throw new UnauthorizedException(
        "Token Google tidak valid atau sudah kedaluwarsa.",
      );
    }
    const audiens = Array.isArray(muatan.aud) ? muatan.aud : [muatan.aud];
    if (!audiens.includes(clientId)) {
      throw new UnauthorizedException(
        "Token Google tidak valid atau sudah kedaluwarsa.",
      );
    }

    const email = muatan.email?.trim().toLowerCase();
    const googleSub = muatan.sub;
    if (!email || !googleSub) {
      throw new UnauthorizedException("Token Google tidak memuat data akun.");
    }
    if (!muatan.email_verified) {
      throw new UnauthorizedException("Email Google belum terverifikasi.");
    }

    const user = await this.simpanAkunGoogle({
      email,
      googleSub,
      nama: muatan.name,
    });

    if (!user.isActive) {
      throw new UnauthorizedException(
        "Akun Anda dinonaktifkan. Hubungi Admin AUTONEX.",
      );
    }
    if (!user.email) {
      throw new UnauthorizedException("Akun Google tidak memiliki email.");
    }

    const hasil = await this.buatDanKirimKode(user.id, user.email, user.nama);
    return { ...hasil, id: user.id };
  }

  /** Membuat akun BUYER saat login pertama, atau menyelaraskan googleSub. */
  private async simpanAkunGoogle(muatan: {
    email: string;
    googleSub: string;
    nama?: string;
  }) {
    const { email, googleSub } = muatan;
    const nama = muatan.nama?.trim() || email.split("@")[0];

    const akunGoogle = await this.prisma.user.findUnique({
      where: { googleSub },
    });
    if (akunGoogle) return akunGoogle;

    const terdaftar = await this.prisma.user.findUnique({ where: { email } });
    if (terdaftar) {
      // Email sudah diverifikasi Google, jadi akun yang sama diselaraskan.
      return this.prisma.user.update({
        where: { id: terdaftar.id },
        data: { googleSub },
      });
    }

    try {
      return await this.prisma.user.create({
        data: { email, nama, googleSub, role: "BUYER" },
      });
    } catch (error) {
      // Permintaan ganda bisa membuat akun yang sama tercatat dua kali.
      const adaSekarang = await this.prisma.user.findFirst({
        where: { OR: [{ email }, { googleSub }] },
      });
      if (adaSekarang) return adaSekarang;
      throw error;
    }
  }

  private async buatDanKirimKode(
    userId: string,
    email: string,
    nama: string,
  ): Promise<HasilMintaKode> {
    const kode = randomInt(0, 1_000_000).toString().padStart(6, "0");
    const kodeHash = await bcrypt.hash(kode, BCRYPT_ROUNDS);
    const sekarang = new Date();
    const kedaluwarsaAt = new Date(sekarang.getTime() + KODE_BERLAKU_MS);

    await this.prisma.$transaction([
      // Kode lama langsung tidak berlaku agar hanya kode terbaru yang bisa dipakai.
      this.prisma.kodeVerifikasi.updateMany({
        where: { userId, digunakanAt: null, kedaluwarsaAt: { gt: sekarang } },
        data: { kedaluwarsaAt: sekarang },
      }),
      this.prisma.kodeVerifikasi.create({
        data: { userId, kodeHash, kedaluwarsaAt },
      }),
    ]);

    await this.mail.kirimKodeVerifikasi({
      email,
      kode,
      berlakuMenit: KODE_BERLAKU_MENIT,
    });

    return {
      email,
      nama,
      kedaluwarsaAt,
      cooldownDetik: COOLDOWN_KIRIM_ULANG_MS / 1000,
    };
  }

  /** Memeriksa kode 6 digit, maksimal 5 percobaan salah. */
  async verifikasi(userId: string, kode: string): Promise<AkunPublik> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException(
        "Sesi verifikasi tidak valid. Silakan masuk lagi.",
      );
    }
    if (!user.isActive) {
      throw new UnauthorizedException(
        "Akun Anda dinonaktifkan. Hubungi Admin AUTONEX.",
      );
    }

    const catatan = await this.prisma.kodeVerifikasi.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    if (!catatan) {
      throw new BadRequestException(
        "Kode tidak ditemukan. Silakan kirim ulang kode.",
      );
    }
    if (catatan.digunakanAt) {
      throw new BadRequestException(
        "Kode sudah dipakai. Silakan kirim ulang kode.",
      );
    }

    const sekarang = new Date();
    if (catatan.kedaluwarsaAt <= sekarang) {
      throw new BadRequestException(
        "Kode kedaluwarsa. Silakan kirim ulang kode.",
      );
    }
    if (catatan.percobaan >= MAKS_PERCOBAAN) {
      throw new BadRequestException(
        "Kode salah. Sisa percobaan: 0. Silakan kirim ulang kode.",
      );
    }

    const cocok = await bcrypt.compare(kode, catatan.kodeHash);
    if (!cocok) {
      const percobaan = catatan.percobaan + 1;
      await this.prisma.kodeVerifikasi.update({
        where: { id: catatan.id },
        data: {
          percobaan,
          ...(percobaan >= MAKS_PERCOBAAN ? { kedaluwarsaAt: sekarang } : {}),
        },
      });

      const sisa = Math.max(0, MAKS_PERCOBAAN - percobaan);
      throw new BadRequestException(
        sisa > 0
          ? `Kode salah. Sisa percobaan: ${sisa}.`
          : "Kode salah. Sisa percobaan: 0. Silakan kirim ulang kode.",
      );
    }

    await this.prisma.$transaction([
      this.prisma.kodeVerifikasi.update({
        where: { id: catatan.id },
        data: { digunakanAt: sekarang },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { terakhirAktifAt: sekarang },
      }),
    ]);

    return {
      ...keAkunPublik(user),
    };
  }

  /** Mengirim kode baru, minimal 60 detik sejak kode terakhir dikirim. */
  async kirimUlang(userId: string): Promise<HasilMintaKode> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException(
        "Sesi verifikasi tidak valid. Silakan masuk lagi.",
      );
    }
    if (!user.isActive) {
      throw new UnauthorizedException(
        "Akun Anda dinonaktifkan. Hubungi Admin AUTONEX.",
      );
    }

    const terakhir = await this.prisma.kodeVerifikasi.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    if (terakhir) {
      const berlalu = Date.now() - terakhir.createdAt.getTime();
      const sisaJeda = COOLDOWN_KIRIM_ULANG_MS - berlalu;
      if (sisaJeda > 0) {
        throw new HttpException(
          `Tunggu ${Math.ceil(sisaJeda / 1000)} detik sebelum mengirim ulang kode.`,
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    if (!user.email) {
      throw new BadRequestException(
        "Akun ini tidak memiliki email untuk menerima kode verifikasi.",
      );
    }

    this.logger.log(
      `Kirim ulang kode verifikasi untuk ${samarkanEmail(user.email)}`,
    );
    return this.buatDanKirimKode(user.id, user.email, user.nama);
  }

  async buatTokenVerifikasi(userId: string): Promise<string> {
    return this.jwt.signAsync(
      { sub: userId, tahap: TAHAP_VERIFIKASI },
      { expiresIn: VERIFIKASI_BERLAKU_MS / 1000 },
    );
  }

  async bacaTokenVerifikasi(token: string | undefined): Promise<string> {
    if (!token) {
      throw new UnauthorizedException(
        "Sesi verifikasi berakhir. Silakan masuk lagi.",
      );
    }

    try {
      const muatan = await this.jwt.verifyAsync<{
        sub?: string;
        tahap?: string;
      }>(token, { issuer: PEMBIT_TOKEN });
      if (muatan.tahap !== TAHAP_VERIFIKASI || !muatan.sub) {
        throw new Error("Token bukan token verifikasi.");
      }
      return muatan.sub;
    } catch {
      throw new UnauthorizedException(
        "Sesi verifikasi berakhir. Silakan masuk lagi.",
      );
    }
  }

  async buatTokenSesi(akun: AkunPublik): Promise<string> {
    return this.jwt.signAsync(
      {
        sub: akun.id,
        email: akun.email,
        role: akun.role,
        tahap: TAHAP_SESI,
      },
      { expiresIn: SESI_BERLAKU_MS / 1000 },
    );
  }

  /** Data akun untuk GET /api/auth/saya. */
  async akunSaya(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        nama: true,
        nomorTelepon: true,
        role: true,
        isActive: true,
        createdAt: true,
        profilPenjual: {
          select: { namaToko: true, kota: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException("Sesi tidak valid. Silakan masuk lagi.");
    }

    return {
      id: user.id,
      email: user.email ?? "",
      nomorTelepon: user.nomorTelepon,
      nama: user.nama,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      profilPenjual: user.profilPenjual,
    };
  }
}
