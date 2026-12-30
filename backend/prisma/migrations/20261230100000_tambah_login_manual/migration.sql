-- AlterTable: dukung akun manual (email atau nomor telepon) dan akun Google.
ALTER TABLE `User`
    MODIFY `email` VARCHAR(255) NULL,
    MODIFY `googleSub` VARCHAR(255) NULL,
    ADD COLUMN `kataSandiHash` VARCHAR(100) NULL;

CREATE INDEX `User_nomorTelepon_idx` ON `User`(`nomorTelepon`);
