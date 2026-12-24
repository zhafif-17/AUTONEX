import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import type { PenggunaSesi } from "../auth/auth.types";
import { PrismaService } from "../prisma/prisma.service";
import type { BuatRentalDto, UbahRentalDto } from "./dto/admin.dto";

@Injectable()
export class RentalService {
  private readonly logger = new Logger(RentalService.name);

  constructor(private readonly prisma: PrismaService) {}

  async daftar() {
    const rental = await this.prisma.rentalMobil.findMany({
      orderBy: { nama: "asc" },
    });
    return rental.map((item) => ({
      id: item.id,
      nama: item.nama,
      kota: item.kota,
      alamat: item.alamat,
      nomorTelepon: item.nomorTelepon,
      email: item.email,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    }));
  }

  async tambah(dto: BuatRentalDto, aktor: PenggunaSesi) {
    const rental = await this.prisma.rentalMobil.create({
      data: {
        nama: dto.nama,
        kota: dto.kota,
        alamat: dto.alamat,
        nomorTelepon: dto.nomorTelepon,
        email: dto.email ?? null,
      },
    });

    this.logger.log(
      `Admin ${aktor.email} menambah tempat rental "${rental.nama}" (id ${rental.id}).`,
    );

    return rental;
  }

  async ubah(id: number, dto: UbahRentalDto, aktor: PenggunaSesi) {
    const rental = await this.prisma.rentalMobil.findUnique({ where: { id } });
    if (!rental) throw new NotFoundException("Tempat rental tidak ditemukan.");

    const hasil = await this.prisma.rentalMobil.update({
      where: { id },
      data: {
        ...(dto.nama !== undefined ? { nama: dto.nama } : {}),
        ...(dto.kota !== undefined ? { kota: dto.kota } : {}),
        ...(dto.alamat !== undefined ? { alamat: dto.alamat } : {}),
        ...(dto.nomorTelepon !== undefined
          ? { nomorTelepon: dto.nomorTelepon }
          : {}),
        ...(dto.email !== undefined ? { email: dto.email || null } : {}),
      },
    });

    this.logger.log(
      `Admin ${aktor.email} mengubah tempat rental "${hasil.nama}" (id ${id}).`,
    );

    return hasil;
  }

  async hapus(id: number, aktor: PenggunaSesi) {
    const rental = await this.prisma.rentalMobil.findUnique({ where: { id } });
    if (!rental) throw new NotFoundException("Tempat rental tidak ditemukan.");

    await this.prisma.rentalMobil.delete({ where: { id } });
    this.logger.log(
      `Admin ${aktor.email} menghapus tempat rental "${rental.nama}" (id ${id}).`,
    );

    return { id, terhapus: true };
  }
}
