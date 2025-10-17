import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateUserDto, UpdateUser4AdminDto, UpdateUserDto } from './dto';
import { UserService } from './user.service';
import { GetCurrentUserId } from 'src/common/decorators';
import { RoleGuard } from 'src/common/guards';
import { Roles } from 'src/common/decorators';
import { Role } from '@prisma/client';

@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  // @Roles(Role.ADMIN)
  // @UseGuards(RoleGuard)
  @Post('create')
  createUser(@Body() dto: CreateUserDto) {
    return this.userService.createUser(dto);
  }

  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  @Get('get/:userId')
  getUserById(@Param('userId', ParseIntPipe) userId: number) {
    return this.userService.getUserById(userId);
  }

  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  @Get('getall')
  getallUsers() {
    return this.userService.getallUsers();
  }

  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  @Patch('update/:userId')
  updateUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() dto: UpdateUser4AdminDto,
  ) {
    return this.userService.updateUser(userId, dto);
  }

  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  @Delete('delete/:userId')
  deleteUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.userService.deleteUser(userId);
  }

  @UseGuards(RoleGuard)
  @Get('getme')
  getMe(@GetCurrentUserId() userId: number) {
    console.log('USERID: ', userId);
    return this.userService.getMe(userId);
  }

  @UseGuards(RoleGuard)
  @Patch('updateme')
  updateMe(@GetCurrentUserId() userId: number, @Body() dto: UpdateUserDto) {
    return this.userService.updateMe(userId, dto);
  }

  @UseGuards(RoleGuard)
  @Get('tasks')
  assignedTasks(@GetCurrentUserId() userId: number) {
    return this.userService.assignedTasks(userId);
  }
}
