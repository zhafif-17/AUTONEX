-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `nama` VARCHAR(100) NOT NULL,
    `nomorTelepon` VARCHAR(15) NULL,
    `googleSub` VARCHAR(255) NOT NULL,
    `role` ENUM('BUYER', 'SELLER', 'ADMIN') NOT NULL DEFAULT 'BUYER',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    UNIQUE INDEX `User_googleSub_key`(`googleSub`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProfilPenjual` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `namaToko` VARCHAR(100) NOT NULL,
    `kota` VARCHAR(100) NOT NULL,
    `nomorTelepon` VARCHAR(15) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ProfilPenjual_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Merk` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(60) NOT NULL,
    `slug` VARCHAR(80) NOT NULL,

    UNIQUE INDEX `Merk_nama_key`(`nama`),
    UNIQUE INDEX `Merk_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RentalMobil` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(100) NOT NULL,
    `kota` VARCHAR(100) NOT NULL,
    `alamat` VARCHAR(255) NOT NULL,
    `nomorTelepon` VARCHAR(15) NOT NULL,
    `email` VARCHAR(255) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Mobil` (
    `id` VARCHAR(191) NOT NULL,
    `penjualId` VARCHAR(191) NOT NULL,
    `merkId` INTEGER NOT NULL,
    `slug` VARCHAR(160) NOT NULL,
    `model` VARCHAR(100) NOT NULL,
    `tahun` INTEGER NOT NULL,
    `transmisi` ENUM('MANUAL', 'MATIC') NOT NULL,
    `harga` DECIMAL(15, 0) NOT NULL,
    `kilometer` INTEGER NOT NULL,
    `kota` VARCHAR(100) NOT NULL,
    `deskripsi` TEXT NOT NULL,
    `status` ENUM('AKTIF', 'NONAKTIF', 'TERJUAL') NOT NULL DEFAULT 'AKTIF',
    `jumlahDilihat` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Mobil_slug_key`(`slug`),
    INDEX `Mobil_merkId_tahun_transmisi_status_idx`(`merkId`, `tahun`, `transmisi`, `status`),
    INDEX `Mobil_penjualId_idx`(`penjualId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FotoMobil` (
    `id` VARCHAR(191) NOT NULL,
    `mobilId` VARCHAR(191) NOT NULL,
    `url` VARCHAR(255) NOT NULL,
    `urutan` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `FotoMobil_mobilId_urutan_idx`(`mobilId`, `urutan`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InspeksiMobil` (
    `id` VARCHAR(191) NOT NULL,
    `mobilId` VARCHAR(191) NOT NULL,
    `kondisiMesin` VARCHAR(500) NOT NULL,
    `kondisiBodi` VARCHAR(500) NOT NULL,
    `kondisiInterior` VARCHAR(500) NOT NULL,
    `kondisiKakiKaki` VARCHAR(500) NOT NULL,
    `pernahKecelakaan` BOOLEAN NOT NULL DEFAULT false,
    `nomorSertifikat` VARCHAR(100) NULL,
    `tanggalInspeksi` DATE NOT NULL,
    `catatan` VARCHAR(500) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `InspeksiMobil_mobilId_key`(`mobilId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Wishlist` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `mobilId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Wishlist_userId_mobilId_key`(`userId`, `mobilId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Penawaran` (
    `id` VARCHAR(191) NOT NULL,
    `mobilId` VARCHAR(191) NOT NULL,
    `pembeliId` VARCHAR(191) NOT NULL,
    `nominal` DECIMAL(15, 0) NOT NULL,
    `status` ENUM('PENDING', 'DITERIMA', 'DITOLAK') NOT NULL DEFAULT 'PENDING',
    `ditanggapiAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Penawaran_mobilId_status_idx`(`mobilId`, `status`),
    INDEX `Penawaran_pembeliId_idx`(`pembeliId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Percakapan` (
    `id` VARCHAR(191) NOT NULL,
    `mobilId` VARCHAR(191) NOT NULL,
    `pembeliId` VARCHAR(191) NOT NULL,
    `penjualId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Percakapan_mobilId_pembeliId_key`(`mobilId`, `pembeliId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Pesan` (
    `id` VARCHAR(191) NOT NULL,
    `percakapanId` VARCHAR(191) NOT NULL,
    `pengirimId` VARCHAR(191) NOT NULL,
    `isi` VARCHAR(1000) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Pesan_percakapanId_createdAt_idx`(`percakapanId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PermintaanTestDrive` (
    `id` VARCHAR(191) NOT NULL,
    `mobilId` VARCHAR(191) NOT NULL,
    `pembeliId` VARCHAR(191) NOT NULL,
    `nama` VARCHAR(100) NOT NULL,
    `nomorTelepon` VARCHAR(15) NOT NULL,
    `tanggal` DATE NOT NULL,
    `jam` VARCHAR(5) NOT NULL,
    `catatan` VARCHAR(500) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `PermintaanTestDrive_mobilId_idx`(`mobilId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Ulasan` (
    `id` VARCHAR(191) NOT NULL,
    `penawaranId` VARCHAR(191) NOT NULL,
    `mobilId` VARCHAR(191) NOT NULL,
    `pembeliId` VARCHAR(191) NOT NULL,
    `rating` INTEGER NOT NULL,
    `komentar` VARCHAR(500) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Ulasan_penawaranId_key`(`penawaranId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `KodeVerifikasi` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `kodeHash` VARCHAR(100) NOT NULL,
    `kedaluwarsaAt` DATETIME(3) NOT NULL,
    `percobaan` INTEGER NOT NULL DEFAULT 0,
    `digunakanAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `KodeVerifikasi_userId_createdAt_idx`(`userId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ProfilPenjual` ADD CONSTRAINT `ProfilPenjual_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Mobil` ADD CONSTRAINT `Mobil_penjualId_fkey` FOREIGN KEY (`penjualId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Mobil` ADD CONSTRAINT `Mobil_merkId_fkey` FOREIGN KEY (`merkId`) REFERENCES `Merk`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FotoMobil` ADD CONSTRAINT `FotoMobil_mobilId_fkey` FOREIGN KEY (`mobilId`) REFERENCES `Mobil`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InspeksiMobil` ADD CONSTRAINT `InspeksiMobil_mobilId_fkey` FOREIGN KEY (`mobilId`) REFERENCES `Mobil`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Wishlist` ADD CONSTRAINT `Wishlist_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Wishlist` ADD CONSTRAINT `Wishlist_mobilId_fkey` FOREIGN KEY (`mobilId`) REFERENCES `Mobil`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Penawaran` ADD CONSTRAINT `Penawaran_mobilId_fkey` FOREIGN KEY (`mobilId`) REFERENCES `Mobil`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Penawaran` ADD CONSTRAINT `Penawaran_pembeliId_fkey` FOREIGN KEY (`pembeliId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Percakapan` ADD CONSTRAINT `Percakapan_mobilId_fkey` FOREIGN KEY (`mobilId`) REFERENCES `Mobil`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Percakapan` ADD CONSTRAINT `Percakapan_pembeliId_fkey` FOREIGN KEY (`pembeliId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Percakapan` ADD CONSTRAINT `Percakapan_penjualId_fkey` FOREIGN KEY (`penjualId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Pesan` ADD CONSTRAINT `Pesan_percakapanId_fkey` FOREIGN KEY (`percakapanId`) REFERENCES `Percakapan`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Pesan` ADD CONSTRAINT `Pesan_pengirimId_fkey` FOREIGN KEY (`pengirimId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PermintaanTestDrive` ADD CONSTRAINT `PermintaanTestDrive_mobilId_fkey` FOREIGN KEY (`mobilId`) REFERENCES `Mobil`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PermintaanTestDrive` ADD CONSTRAINT `PermintaanTestDrive_pembeliId_fkey` FOREIGN KEY (`pembeliId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Ulasan` ADD CONSTRAINT `Ulasan_penawaranId_fkey` FOREIGN KEY (`penawaranId`) REFERENCES `Penawaran`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Ulasan` ADD CONSTRAINT `Ulasan_mobilId_fkey` FOREIGN KEY (`mobilId`) REFERENCES `Mobil`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Ulasan` ADD CONSTRAINT `Ulasan_pembeliId_fkey` FOREIGN KEY (`pembeliId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KodeVerifikasi` ADD CONSTRAINT `KodeVerifikasi_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
