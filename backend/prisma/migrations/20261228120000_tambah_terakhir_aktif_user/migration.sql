-- AlterTable
ALTER TABLE `User` ADD COLUMN `terakhirAktifAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- Backfill existing users with last updated timestamp
UPDATE `User` SET `terakhirAktifAt` = `updatedAt`;
