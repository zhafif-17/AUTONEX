import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  PayloadTooLargeException,
} from "@nestjs/common";
import type { Response } from "express";
import { MulterError } from "multer";

/**
 * Menerjemahkan galat multer menjadi pesan Indonesia yang ramah pengguna.
 * Nest mengubah LIMIT_FILE_SIZE menjadi PayloadTooLargeException sebelum
 * filter ini sempat melihat MulterError, jadi keduanya ditangkap.
 */
@Catch(MulterError, PayloadTooLargeException)
export class MulterExceptionFilter implements ExceptionFilter<
  MulterError | PayloadTooLargeException
> {
  catch(
    error: MulterError | PayloadTooLargeException,
    host: ArgumentsHost,
  ): void {
    const response = host.switchToHttp().getResponse<Response>();

    const pesan =
      error instanceof PayloadTooLargeException ||
      (error instanceof MulterError && error.code === "LIMIT_FILE_SIZE")
        ? "Ukuran foto maksimal 5 MB."
        : error instanceof MulterError &&
            (error.code === "LIMIT_UNEXPECTED_FILE" ||
              error.code === "LIMIT_FILE_COUNT")
          ? "Maksimal 8 foto per iklan."
          : "Berkas foto tidak valid.";

    response.status(HttpStatus.BAD_REQUEST).json({
      statusCode: HttpStatus.BAD_REQUEST,
      message: pesan,
      error: "Bad Request",
    });
  }
}
