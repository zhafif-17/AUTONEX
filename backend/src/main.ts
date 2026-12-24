import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { resolve } from "node:path";
import { AppModule } from "./app.module";
import { csrfMiddleware } from "./auth/csrf.middleware";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const corsOrigin = (process.env.CORS_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  // PRD Bab 6 bagian T: header keamanan, CSP, dan kebijakan resource.
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          baseUri: ["'self'"],
          connectSrc: ["'self'", ...corsOrigin],
          fontSrc: ["'self'", "data:"],
          formAction: ["'self'"],
          frameAncestors: ["'none'"],
          imgSrc: ["'self'", "data:", "blob:"],
          objectSrc: ["'none'"],
          scriptSrc: ["'self'"],
          scriptSrcAttr: ["'none'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
        },
      },
      // Foto iklan di /uploads perlu bisa dimuat dari origin frontend.
      crossOriginResourcePolicy: { policy: "cross-origin" },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    }),
  );

  // Di balik reverse proxy (VPS), hanya percayai header X-Forwarded-* dari
  // proxy sendiri agar rate limit membaca IP klien yang benar.
  if (process.env.TRUST_PROXY === "true") {
    app.set("trust proxy", 1);
  }

  app.useBodyParser("json", { limit: "2mb" });
  app.setGlobalPrefix("api");
  app.use(cookieParser());
  app.use(csrfMiddleware);
  app.useStaticAssets(resolve(process.env.UPLOAD_DIR ?? "./uploads"), {
    prefix: "/uploads/",
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: corsOrigin,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "X-CSRF-Token"],
  });

  app.enableShutdownHooks();

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
}

void bootstrap();
