-- CreateTable
CREATE TABLE `Newsletter` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Newsletter_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PengajuanJualMobil` (
    `id` VARCHAR(191) NOT NULL,
    `merek` VARCHAR(80) NOT NULL,
    `model` VARCHAR(120) NOT NULL,
    `tahun` VARCHAR(10) NOT NULL,
    `tipe` VARCHAR(120) NOT NULL,
    `mesin` VARCHAR(120) NOT NULL,
    `transmisi` VARCHAR(60) NOT NULL,
    `jarakTempuh` VARCHAR(40) NOT NULL,
    `nomorTelepon` VARCHAR(20) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `PengajuanJualMobil_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PengajuanTukarTambah` (
    `id` VARCHAR(191) NOT NULL,
    `merek` VARCHAR(80) NOT NULL,
    `model` VARCHAR(120) NOT NULL,
    `tahun` VARCHAR(10) NOT NULL,
    `tipe` VARCHAR(120) NOT NULL,
    `mesin` VARCHAR(120) NOT NULL,
    `transmisi` VARCHAR(60) NOT NULL,
    `jarakTempuh` VARCHAR(40) NOT NULL,
    `nama` VARCHAR(100) NOT NULL,
    `nomorTelepon` VARCHAR(20) NOT NULL,
    `mobilSlug` VARCHAR(160) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `PengajuanTukarTambah_mobilSlug_idx`(`mobilSlug`),
    INDEX `PengajuanTukarTambah_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
