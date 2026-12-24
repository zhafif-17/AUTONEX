-- CreateTable
CREATE TABLE `Artikel` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(160) NOT NULL,
    `judul` VARCHAR(160) NOT NULL,
    `ringkasan` VARCHAR(300) NOT NULL,
    `kategori` VARCHAR(60) NOT NULL,
    `gambar` MEDIUMTEXT NOT NULL,
    `gambarAlt` VARCHAR(160) NOT NULL,
    `cta` VARCHAR(60) NOT NULL,
    `ctaHref` VARCHAR(160) NOT NULL,
    `readTime` VARCHAR(40) NOT NULL,
    `sections` JSON NOT NULL,
    `tanggal` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Artikel_slug_key`(`slug`),
    INDEX `Artikel_tanggal_idx`(`tanggal`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
