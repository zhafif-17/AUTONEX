import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { PenjualTestDriveController } from "./penjual-test-drive.controller";
import { TestDriveController } from "./test-drive.controller";
import { TestDriveService } from "./test-drive.service";

@Module({
  imports: [PrismaModule],
  controllers: [TestDriveController, PenjualTestDriveController],
  providers: [TestDriveService],
  exports: [TestDriveService],
})
export class TestDriveModule {}
