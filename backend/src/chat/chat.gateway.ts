import { HttpException, Logger } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import type { Namespace, Server, Socket } from "socket.io";
import { COOKIE_SESI } from "../auth/cookie";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import { ChatService } from "./chat.service";

const ROOM = (percakapanId: string) => `percakapan:${percakapanId}`;
const ROOM_PENGGUNA = (userId: string) => `pengguna:${userId}`;
const JENDELA_RATE_MS = 10_000;
const MAKS_PESAN_PER_JENDELA = 20;

function originDiizinkan(): string[] {
  return (process.env.CORS_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function bacaCookie(header: string | undefined, nama: string) {
  if (!header) return undefined;
  for (const bagian of header.split(";")) {
    const potongan = bagian.trim();
    const posisi = potongan.indexOf("=");
    if (posisi === -1) continue;
    if (potongan.slice(0, posisi) !== nama) continue;
    return decodeURIComponent(potongan.slice(posisi + 1));
  }
  return undefined;
}

function pesanGalat(error: unknown): string {
  if (error instanceof HttpException) {
    const respons = error.getResponse();
    if (typeof respons === "string") return respons;
    if (respons && typeof respons === "object" && "message" in respons) {
      const isi = (respons as { message?: unknown }).message;
      if (typeof isi === "string") return isi;
      if (Array.isArray(isi) && typeof isi[0] === "string") return isi[0];
    }
  }
  return "Pesan gagal dikirim.";
}

function idPercakapan(body: unknown): string | null {
  if (typeof body === "string") return body;
  if (body && typeof body === "object" && "percakapanId" in body) {
    const nilai = (body as { percakapanId?: unknown }).percakapanId;
    if (typeof nilai === "string") return nilai;
  }
  return null;
}

/**
 * Namespace `/chat`. Autentikasi memakai cookie sesi yang sama dengan REST,
 * sehingga tidak ada token tambahan yang perlu disimpan frontend.
 */
@WebSocketGateway({
  namespace: "/chat",
  cors: {
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin) {
        callback(null, process.env.NODE_ENV !== "production");
        return;
      }
      callback(null, originDiizinkan().includes(origin));
    },
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayInit, OnGatewayConnection {
  private readonly log = new Logger(ChatGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
    private readonly chat: ChatService,
  ) {}

  afterInit(server: Namespace): void {
    server.use((socket, next) => {
      void this.autentikasiHandshake(socket)
        .then((galat) => {
          if (galat) next(new Error(galat));
          else next();
        })
        .catch(() => next(new Error("Autentikasi gagal.")));
    });
  }

  handleConnection(socket: Socket): void {
    const pengguna = socket.data.pengguna as PenggunaSesi | undefined;
    if (pengguna) {
      void socket.join(ROOM_PENGGUNA(pengguna.id));
      this.log.log(`Socket terhubung: ${pengguna.email}.`);
    }
  }

  private async autentikasiHandshake(socket: Socket): Promise<string | null> {
    const origin = socket.handshake.headers.origin;
    if (!origin && process.env.NODE_ENV === "production") {
      return "Origin tidak diizinkan.";
    }

    if (origin && !originDiizinkan().includes(origin)) {
      return "Origin tidak diizinkan.";
    }

    const pengguna = await this.penggunaDari(socket);
    if (!pengguna) {
      return "Anda belum masuk. Silakan masuk dengan Google.";
    }

    socket.data.pengguna = pengguna;
    return null;
  }

  @SubscribeMessage("gabung")
  async gabung(
    @ConnectedSocket() socket: Socket,
    @MessageBody() body: unknown,
  ) {
    const pengguna = socket.data.pengguna as PenggunaSesi | undefined;
    if (!pengguna) {
      return { ok: false, pesan: "Anda belum masuk." };
    }

    const percakapanId = idPercakapan(body);
    if (!percakapanId) {
      return { ok: false, pesan: "Percakapan tidak ditemukan." };
    }

    if (!(await this.chat.anggota(percakapanId, pengguna.id))) {
      return { ok: false, pesan: "Percakapan tidak ditemukan." };
    }

    await socket.join(ROOM(percakapanId));
    return { ok: true, percakapanId };
  }

  @SubscribeMessage("pesan:kirim")
  async kirim(@ConnectedSocket() socket: Socket, @MessageBody() body: unknown) {
    const pengguna = socket.data.pengguna as PenggunaSesi | undefined;
    if (!pengguna) {
      return { ok: false, pesan: "Anda belum masuk." };
    }

    if (!this.izinkanKirim(socket)) {
      return { ok: false, pesan: "Terlalu banyak pesan. Tunggu sebentar." };
    }

    const percakapanId = idPercakapan(body);
    if (!percakapanId) {
      return { ok: false, pesan: "Percakapan tidak ditemukan." };
    }

    const isi =
      body && typeof body === "object" && "isi" in body
        ? (body as { isi?: unknown }).isi
        : undefined;

    try {
      const pesan = await this.chat.kirimPesan(pengguna.id, percakapanId, isi);
      this.server.to(ROOM(percakapanId)).emit("pesan:baru", pesan);
      const lawanId = await this.chat.lawanId(percakapanId, pengguna.id);
      if (lawanId) {
        this.server
          .to(ROOM_PENGGUNA(lawanId))
          .except(ROOM(percakapanId))
          .emit("pesan:baru", pesan);
      }
      return { ok: true, pesan };
    } catch (error) {
      return { ok: false, pesan: pesanGalat(error) };
    }
  }

  private async penggunaDari(socket: Socket): Promise<PenggunaSesi | null> {
    const token = bacaCookie(socket.handshake.headers.cookie, COOKIE_SESI);
    if (!token) return null;

    let sub: string | undefined;
    try {
      const muatan = await this.jwt.verifyAsync<{ sub?: string }>(token);
      sub = muatan.sub;
    } catch {
      return null;
    }

    if (!sub) return null;

    const user = await this.prisma.user.findUnique({
      where: { id: sub },
      select: {
        id: true,
        email: true,
        nomorTelepon: true,
        nama: true,
        role: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive || user.role === "ADMIN") return null;

    return {
      id: user.id,
      email: user.email ?? user.nomorTelepon ?? "",
      nama: user.nama,
      role: user.role,
    };
  }

  private izinkanKirim(socket: Socket): boolean {
    const sekarang = Date.now();
    const riwayat = (
      (socket.data.riwayatKirim as number[] | undefined) ?? []
    ).filter((waktu) => sekarang - waktu < JENDELA_RATE_MS);

    if (riwayat.length >= MAKS_PESAN_PER_JENDELA) {
      socket.data.riwayatKirim = riwayat;
      return false;
    }

    riwayat.push(sekarang);
    socket.data.riwayatKirim = riwayat;
    return true;
  }
}
