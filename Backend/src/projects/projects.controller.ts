import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { createProjectDto, updateProjectDto } from './dto';
import { ProjectsService } from './projects.service';
import { RoleGuard } from 'src/common/guards';
import { GetCurrentUserId, Roles } from 'src/common/decorators';
import { Role } from '@prisma/client';

@Controller('projects')
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Post('create')
  createProjects(
    @Body() dto: createProjectDto,
    @GetCurrentUserId() userId: number,
  ) {
    return this.projectsService.createProjects(userId, dto);
  }

  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  @Get('get/:projectId')
  getProject(@Param('projectId', ParseIntPipe) projectId: number) {
    return this.projectsService.getProject(projectId);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('getall')
  getAllProjects() {
    return this.projectsService.getAllProjects();
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Patch('update/:projectId')
  UpdateProject(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Body() dto: updateProjectDto,
  ) {
    return this.projectsService.updateProject(projectId, dto);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Delete('delete/:projectId')
  deleteProject(@Param('projectId', ParseIntPipe) projectId: number) {
    return this.projectsService.deleteProject(projectId);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('users/:projectId')
  usersInAProject(
    @Param('projectId', ParseIntPipe) projectId: number,
    @GetCurrentUserId() userId: number,
  ) {
    return this.projectsService.usersInProject(projectId, userId);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('modules/:projectId')
  getAllModulesInAProject(
    @Param('projectId', ParseIntPipe) projectId: number,
    @GetCurrentUserId() userId: number,
  ) {
    return this.projectsService.getAllModulesInAProject(userId, projectId);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('tasks/:projectId')
  getAllTasks(
    @Param('projectId', ParseIntPipe) projectId: number,
    @GetCurrentUserId() userId: number,
  ) {
    return this.projectsService.getAllTasks(projectId, userId);
  }
}
