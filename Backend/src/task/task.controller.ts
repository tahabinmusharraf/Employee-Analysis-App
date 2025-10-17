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
import {
  addHelper,
  createTaskDto,
  reviewTaskDto,
  sumbitTaskDto,
  updateTaskDto,
} from './dto';
import { GetCurrentUserId, Roles } from 'src/common/decorators';
import { TaskService } from './task.service';
import { RoleGuard } from 'src/common/guards';
import { Role } from '@prisma/client';

@Controller('task')
export class TaskController {
  constructor(private taskService: TaskService) {}

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Post('create')
  createTask(@GetCurrentUserId() userId: number, @Body() dto: createTaskDto) {
    return this.taskService.createTask(userId, dto);
  }

  @Roles(Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('get/:taskId')
  getTask(
    @Param('taskId', ParseIntPipe) taskId: number,
    @GetCurrentUserId() userId: number,
  ) {
    return this.taskService.getTask(taskId, userId);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('getall')
  getAllTask(@GetCurrentUserId() userId: number) {
    return this.taskService.getAllTask(userId);
  }

  @Roles(Role.ADMIN, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('users/:taskId')
  getUsersOfATask(
    @Param('taskId', ParseIntPipe) taskId: number,
    @GetCurrentUserId() userId: number,
  ) {
    return this.taskService.getUsersOfATask(taskId, userId);
  }

  @Roles(Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Delete('delete/:taskId')
  deleteTask(
    @Param('taskId', ParseIntPipe) taskId: number,
    @GetCurrentUserId() userId: number,
  ) {
    return this.taskService.deleteTask(taskId, userId);
  }

  @Roles(Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Patch('update/:taskId')
  updateTask(
    @Param('taskId', ParseIntPipe) taskId: number,
    @GetCurrentUserId() userId: number,
    @Body() dto: updateTaskDto,
  ) {
    return this.taskService.updateTask(taskId, userId, dto);
  }

  @Roles(Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Post('addhelper/:taskId')
  addHelper(
    @Param('taskId', ParseIntPipe) taskId: number,
    @GetCurrentUserId() userId: number,
    @Body() dto: addHelper,
  ) {
    return this.taskService.addHelper(taskId, userId, dto);
  }

  @Roles(Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Delete('deletehelper/:taskId')
  deleteHelper(
    @Param('taskId', ParseIntPipe) taskId: number,
    @GetCurrentUserId() userId: number,
  ) {
    return this.taskService.deleteHelper(taskId, userId);
  }

  @Roles(Role.EMPLOYEE, Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('score/:taskId')
  taskScore(
    @Param('taskId', ParseIntPipe) taskId: number,
    @GetCurrentUserId() userId: number,
  ) {
    return this.taskService.taskScore(taskId, userId);
  }

  @Roles(Role.EMPLOYEE)
  @UseGuards(RoleGuard)
  @Post('submittask')
  submitTask(@Body() dto: sumbitTaskDto, @GetCurrentUserId() userId: number) {
    return this.taskService.submitTask(dto, userId);
  }

  @Roles(Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Post('reviewTask')
  reviewTask(@Body() dto: reviewTaskDto, @GetCurrentUserId() userId: number) {
    return this.taskService.reviewTask(dto, userId);
  }

  @Roles(Role.TEAM_LEAD)
  @UseGuards(RoleGuard)
  @Get('getallreviewtask/:taskId')
  getAllReviewTask(
    @Param('taskId', ParseIntPipe) taskId: number,
    @GetCurrentUserId() userId: number,
  ) {
    return this.taskService.getAllReviewTask(taskId, userId);
  }
}
