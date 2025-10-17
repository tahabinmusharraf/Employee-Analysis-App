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
import { CommentsService } from './comments.service';
import { createCommentsDto, mentionOthers, updateCommentsDto } from './dto';
import { GetCurrentUserId, Roles } from 'src/common/decorators';
import {} from 'src/common/guards';
import { Role } from 'generated/prisma';

@Controller('comments')
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Post('create')
  createComments(
    @Body() dto: createCommentsDto,
    @GetCurrentUserId() userId: number,
  ) {
    return this.commentsService.createComments(dto, userId);
  }

  @Patch('update/:commentId')
  updateComments(
    @Param('commentId', ParseIntPipe) commentId: number,
    @Body() dto: updateCommentsDto,
  ) {
    return this.commentsService.updateComments(commentId, dto);
  }

  @Delete('delete/:commentId')
  deleteComments(@Param('commentId', ParseIntPipe) commentId: number) {
    return this.commentsService.deleteComments(commentId);
  }

  @Roles(Role.ADMIN)
  @Get('get/:commentId')
  getComments(@Param('commentId', ParseIntPipe) commentId: number) {
    return this.commentsService.getComments(commentId);
  }

  @Roles(Role.ADMIN)
  @Get('getall')
  getAllComments() {
    return this.commentsService.getAllComments();
  }

  @Roles(Role.ADMIN)
  @Get('task/:taskId')
  getCommentsOfATask(@Param('taskId', ParseIntPipe) taskId: number) {
    return this.commentsService.getCommentsOfATask(taskId);
  }

  @Post('mention')
  mentionOthers(@Body() dto: mentionOthers) {
    return this.commentsService.mentionOthers(dto);
  }
}
