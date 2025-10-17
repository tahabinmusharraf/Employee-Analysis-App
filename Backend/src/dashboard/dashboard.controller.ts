import { Controller, Post, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { RoleGuard } from 'src/common/guards';
import { GetCurrentUserId, Roles } from 'src/common/decorators';
import { Role } from 'generated/prisma';

@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @UseGuards(RoleGuard)
  @Post('view')
  view(@GetCurrentUserId() userId: number) {
    return this.dashboardService.view(userId);
  }
}
