import { Body, Controller, Post, Req } from "@nestjs/common";
import type { Request } from "express";
import { aktorDari } from "../admin/aktor";
import { Peran } from "../auth/decorators/peran.decorator";
import { BuatTestDriveDto } from "./dto/test-drive.dto";
import { TestDriveService } from "./test-drive.service";

@Controller("test-drive")
@Peran("BUYER")
export class TestDriveController {
  constructor(private readonly testDrive: TestDriveService) {}

  /** POST /api/test-drive */
  @Post()
  async buat(@Body() dto: BuatTestDriveDto, @Req() req: Request) {
    return this.testDrive.buat(aktorDari(req), dto);
  }
}
