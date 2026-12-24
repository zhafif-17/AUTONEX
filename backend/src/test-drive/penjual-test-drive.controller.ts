import { Controller, Get, Req } from "@nestjs/common";
import type { Request } from "express";
import { aktorDari } from "../admin/aktor";
import { Peran } from "../auth/decorators/peran.decorator";
import { TestDriveService } from "./test-drive.service";

@Controller("penjual/test-drive")
@Peran("SELLER")
export class PenjualTestDriveController {
  constructor(private readonly testDrive: TestDriveService) {}

  /** GET /api/penjual/test-drive */
  @Get()
  async masuk(@Req() req: Request) {
    return { testDrive: await this.testDrive.masuk(aktorDari(req)) };
  }
}
