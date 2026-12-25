import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { Throttle } from "@nestjs/throttler";
import { AuthService } from "./auth.service";
import {
  COOKIE_SESI,
  COOKIE_VERIFIKASI,
  opsiCookie,
  opsiHapusCookie,
  SESI_BERLAKU_MS,
  VERIFIKASI_BERLAKU_MS,
} from "./cookie";
import { Publik } from "./decorators/publik.decorator";
import { TanpaCsrf } from "./decorators/tanpa-csrf.decorator";
import { GoogleLoginDto } from "./dto/google-login.dto";
import { VerifikasiDto } from "./dto/verifikasi.dto";

/** PRD Bab 6 bagian T: maksimal 5 permintaan per 15 menit untuk kirim kode. */
const BATAS_KIRIM_KODE = {
  default: { limit: 5, ttl: 15 * 60 * 1000 },
};

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** POST /api/auth/google */
  @Post("google")
  @HttpCode(HttpStatus.OK)
  @Publik()
  @TanpaCsrf()
  @Throttle(BATAS_KIRIM_KODE)
  async google(
    @Body() dto: GoogleLoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const hasil = await this.auth.masukGoogle(dto.idToken);

    res.cookie(
      COOKIE_VERIFIKASI,
      await this.auth.buatTokenVerifikasi(hasil.id),
      opsiCookie(VERIFIKASI_BERLAKU_MS),
    );

    return {
      email: hasil.email,
      nama: hasil.nama,
      kedaluwarsaAt: hasil.kedaluwarsaAt,
      cooldownDetik: hasil.cooldownDetik,
    };
  }

  /** POST /api/auth/verifikasi */
  @Post("verifikasi")
  @HttpCode(HttpStatus.OK)
  @Publik()
  async verifikasi(
    @Body() dto: VerifikasiDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = req.cookies?.[COOKIE_VERIFIKASI] as string | undefined;
    const userId = await this.auth.bacaTokenVerifikasi(token);
    const akun = await this.auth.verifikasi(userId, dto.kode);

    res.clearCookie(COOKIE_VERIFIKASI, opsiCookie(VERIFIKASI_BERLAKU_MS));
    res.cookie(
      COOKIE_SESI,
      await this.auth.buatTokenSesi(akun),
      opsiCookie(SESI_BERLAKU_MS),
    );

    return { user: akun };
  }

  /** POST /api/auth/kirim-ulang */
  @Post("kirim-ulang")
  @HttpCode(HttpStatus.OK)
  @Publik()
  @Throttle(BATAS_KIRIM_KODE)
  async kirimUlang(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = req.cookies?.[COOKIE_VERIFIKASI] as string | undefined;
    if (!token) {
      throw new UnauthorizedException(
        "Sesi verifikasi berakhir. Silakan masuk lagi.",
      );
    }

    const userId = await this.auth.bacaTokenVerifikasi(token);
    const hasil = await this.auth.kirimUlang(userId);

    res.cookie(
      COOKIE_VERIFIKASI,
      await this.auth.buatTokenVerifikasi(userId),
      opsiCookie(VERIFIKASI_BERLAKU_MS),
    );

    return {
      email: hasil.email,
      nama: hasil.nama,
      kedaluwarsaAt: hasil.kedaluwarsaAt,
      cooldownDetik: hasil.cooldownDetik,
    };
  }

  /** GET /api/auth/saya */
  @Get("saya")
  async saya(@Req() req: Request) {
    const pengguna = req.pengguna;
    if (!pengguna) {
      throw new UnauthorizedException(
        "Anda belum masuk. Silakan masuk dengan Google.",
      );
    }

    return { user: await this.auth.akunSaya(pengguna.id) };
  }

  /** POST /api/auth/keluar */
  @Post("keluar")
  @HttpCode(HttpStatus.OK)
  @Publik()
  @TanpaCsrf()
  keluar(@Res({ passthrough: true }) res: Response) {
    const hapusOpsi = opsiHapusCookie();
    res.clearCookie(COOKIE_SESI, hapusOpsi);
    res.clearCookie(COOKIE_VERIFIKASI, hapusOpsi);
    return { keluar: true };
  }
}
