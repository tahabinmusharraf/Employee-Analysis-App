import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ModuleService } from './module.service';
import { createModuleDto, updateModuleDto } from './dto';
import { GetCurrentUserId, Roles } from 'src/common/decorators';
import { Role } from 'generated/prisma';
import { RoleGuard } from 'src/common/guards';

@Controller('module')
export class ModuleController {
  constructor(private moduleService: ModuleService) {}

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Post('create')
  createModule(
    @GetCurrentUserId() userId: number,
    @Body() dto: createModuleDto,
  ) {
    return this.moduleService.createModule(userId, dto);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('get/:moduleId')
  getModule(@Param('moduleId', ParseIntPipe) moduleId: number) {
    return this.moduleService.getModule(moduleId);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('getall')
  getAllModules(@GetCurrentUserId() userId: number) {
    return this.moduleService.getAllModules(userId);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('task/:moduleId')
  getAllTaskInAModule(@Param('moduleId', ParseIntPipe) moduleId: number) {
    return this.moduleService.getAllTasksInAModule(moduleId);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Patch('update/:moduleId')
  updateModule(
    @Param('moduleId', ParseIntPipe) moduleId: number,
    @Body() dto: updateModuleDto,
  ) {
    return this.moduleService.updateModule(moduleId, dto);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Delete('delete/:moduleId')
  deleteModule(@Param('moduleId', ParseIntPipe) moduleId: number) {
    return this.moduleService.deleteModule(moduleId);
  }
}
