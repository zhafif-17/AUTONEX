import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Req,
  UploadedFiles,
  UseFilters,
  UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import type { Request } from "express";
import { diskStorage } from "multer";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { aktorDari } from "../../admin/aktor";
import { Peran } from "../../auth/decorators/peran.decorator";
import {
  BuatMobilDto,
  StatusMobilDto,
  UbahMobilDto,
  UrutanFotoDto,
} from "./dto/mobil.dto";
import { SimpanInspeksiDto } from "./dto/inspeksi.dto";
import { MulterExceptionFilter } from "./multer-exception.filter";
import { PenjualMobilService } from "./penjual-mobil.service";

const UKURAN_MAKS_FOTO = 5 * 1024 * 1024;
const MIME_FOTO: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function folderUploadMobil(): string {
  const folder = resolve(process.env.UPLOAD_DIR ?? "./uploads", "mobil");
  mkdirSync(folder, { recursive: true });
  return folder;
}

@Controller("penjual/mobil")
@Peran("SELLER")
export class PenjualMobilController {
  constructor(private readonly mobil: PenjualMobilService) {}

  /** GET /api/penjual/mobil */
  @Get()
  async daftar(@Req() req: Request) {
    return { mobil: await this.mobil.daftar(aktorDari(req)) };
  }

  /** GET /api/penjual/mobil/:id */
  @Get(":id")
  async detail(@Param("id") id: string, @Req() req: Request) {
    return { mobil: await this.mobil.detail(aktorDari(req), id) };
  }

  /** GET /api/penjual/mobil/:id/statistik */
  @Get(":id/statistik")
  async statistik(@Param("id") id: string, @Req() req: Request) {
    return { statistik: await this.mobil.statistik(aktorDari(req), id) };
  }

  /** POST /api/penjual/mobil */
  @Post()
  async buat(@Body() dto: BuatMobilDto, @Req() req: Request) {
    return { mobil: await this.mobil.buat(aktorDari(req), dto) };
  }

  /** PATCH /api/penjual/mobil/:id */
  @Patch(":id")
  async ubah(
    @Param("id") id: string,
    @Body() dto: UbahMobilDto,
    @Req() req: Request,
  ) {
    return { mobil: await this.mobil.ubah(aktorDari(req), id, dto) };
  }

  /** PATCH /api/penjual/mobil/:id/status */
  @Patch(":id/status")
  async ubahStatus(
    @Param("id") id: string,
    @Body() dto: StatusMobilDto,
    @Req() req: Request,
  ) {
    return { mobil: await this.mobil.ubahStatus(aktorDari(req), id, dto) };
  }

  /** DELETE /api/penjual/mobil/:id */
  @Delete(":id")
  async hapus(@Param("id") id: string, @Req() req: Request) {
    return this.mobil.hapus(aktorDari(req), id);
  }

  /** GET /api/penjual/mobil/:id/inspeksi */
  @Get(":id/inspeksi")
  async inspeksi(@Param("id") id: string, @Req() req: Request) {
    return { inspeksi: await this.mobil.ambilInspeksi(aktorDari(req), id) };
  }

  /** PUT /api/penjual/mobil/:id/inspeksi */
  @Put(":id/inspeksi")
  async simpanInspeksi(
    @Param("id") id: string,
    @Body() dto: SimpanInspeksiDto,
    @Req() req: Request,
  ) {
    return {
      inspeksi: await this.mobil.simpanInspeksi(aktorDari(req), id, dto),
    };
  }

  /** POST /api/penjual/mobil/:id/foto */
  @Post(":id/foto")
  @UseFilters(MulterExceptionFilter)
  @UseInterceptors(
    FilesInterceptor("foto", 8, {
      storage: diskStorage({
        destination: (_req, _file, cb) => cb(null, folderUploadMobil()),
        filename: (_req, file, cb) => {
          const ekstensi = MIME_FOTO[file.mimetype];
          if (!ekstensi) {
            return cb(
              new BadRequestException("Format foto harus JPG, PNG, atau WEBP."),
              "",
            );
          }
          cb(null, `${randomUUID()}${ekstensi}`);
        },
      }),
      limits: { fileSize: UKURAN_MAKS_FOTO, files: 8 },
      fileFilter: (_req, file, cb) => {
        if (!MIME_FOTO[file.mimetype]) {
          return cb(
            new BadRequestException("Format foto harus JPG, PNG, atau WEBP."),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async unggahFoto(
    @Param("id") id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body("urutan") urutanRaw: string | undefined,
    @Req() req: Request,
  ) {
    let urutan: number | undefined;
    if (urutanRaw !== undefined && urutanRaw !== "") {
      const parsed = Number(urutanRaw);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 8) {
        throw new BadRequestException("Urutan foto harus angka 1 sampai 8.");
      }
      urutan = parsed;
    }

    return {
      foto: await this.mobil.unggahFoto(aktorDari(req), id, files, urutan),
    };
  }

  /** PATCH /api/penjual/mobil/:id/foto/:fotoId */
  @Patch(":id/foto/:fotoId")
  async aturUrutan(
    @Param("id") id: string,
    @Param("fotoId") fotoId: string,
    @Body() dto: UrutanFotoDto,
    @Req() req: Request,
  ) {
    return {
      foto: await this.mobil.aturUrutanFoto(
        aktorDari(req),
        id,
        fotoId,
        dto.urutan,
      ),
    };
  }

  /** DELETE /api/penjual/mobil/:id/foto/:fotoId */
  @Delete(":id/foto/:fotoId")
  async hapusFoto(
    @Param("id") id: string,
    @Param("fotoId") fotoId: string,
    @Req() req: Request,
  ) {
    return {
      foto: await this.mobil.hapusFoto(aktorDari(req), id, fotoId),
    };
  }
}
