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
import { AttendanceService } from './attendance.service';
import { createAttendanceDto, updateAttendanceDto } from './dto';
import { GetCurrentUserId, Roles } from 'src/common/decorators';
import { RoleGuard } from 'src/common/guards';
import { Role } from '@prisma/client';

@Controller('attendance')
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  @Post('create')
  createAttendance(
    @Body() dto: createAttendanceDto,
    @GetCurrentUserId() userId: number,
  ) {
    return this.attendanceService.createAttendance(dto, userId);
  }

  @Patch('update/:attendanceId')
  updateAttendance(
    @Param('attendanceId', ParseIntPipe) attendanceId: number,
    @Body() dto: updateAttendanceDto,
  ) {
    return this.attendanceService.updateAttendance(attendanceId, dto);
  }

  @Get('get/:attendanceId')
  getAttendance(@Param('attendanceId', ParseIntPipe) attendanceId: number) {
    return this.attendanceService.getAttendance(attendanceId);
  }

  @Get('getall')
  getAllAttendance() {
    return this.attendanceService.getAllAttendance();
  }

  @Post('employee/:userId')
  getEmployeeAttendance(@Param('userId', ParseIntPipe) userId) {
    return this.attendanceService.getEmployeeAttendance(userId);
  }

  @Delete('deleteAll')
  deleteAll() {
    return this.attendanceService.deleteAll();
  }
}
