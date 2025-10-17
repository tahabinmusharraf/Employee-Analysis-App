import { Injectable, NotFoundException } from '@nestjs/common';
import {
  createCommentsDto,
  mapCommentsToDto,
  mentionOthers,
  updateCommentsDto,
} from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { NotFoundError } from 'rxjs';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async createComments(dto: createCommentsDto, userId: number) {
    // find the task
    const task = await this.prisma.task.findUnique({
      where: {
        id: dto.taskId,
      },
    });

    // if task not found throw exception
    if (!task) throw new NotFoundException('Task not found');

    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if user not found throw exception
    if (!user) throw new NotFoundException('User not found');

    // create the commments
    const comments = await this.prisma.comment.create({
      data: {
        ...dto,
        userId: user.id,
      },
    });

    return 'Created successfully';
  }

  async updateComments(commentId: number, dto: updateCommentsDto) {
    // find the task
    if (dto.taskId) {
      const task = await this.prisma.task.findUnique({
        where: {
          id: dto.taskId,
        },
      });
    }

    await this.prisma.comment.update({
      where: {
        id: commentId,
      },
      data: {
        ...dto,
      },
    });
  }

  async deleteComments(commentId: number) {
    try {
      // delete the comment
      await this.prisma.comment.delete({
        where: {
          id: commentId,
        },
      });

      return 'Deleted successfully';
    } catch (error) {
      if ((error.code = 'P2002')) {
        // if comment not found throw exception
        throw new NotFoundException('Comment not found');
      }
    }
  }

  async getComments(commentId: number) {
    // find the comment
    const comment = await this.prisma.comment.findUnique({
      where: {
        id: commentId,
      },
    });

    // if comment not found throw exception
    if (!comment) throw new NotFoundException('Comment not found');

    // map comment to response Dto
    const commentDto = mapCommentsToDto(comment);

    // return the response
    return commentDto;
  }

  async getAllComments() {
    // find all comments
    const comments = await this.prisma.comment.findMany({});

    // if comments not found throw exception
    if (comments.length === 0) {
      throw new NotFoundException('Comments not found');
    }

    // map the comments to response Dto
    const commentsDto = comments.map(mapCommentsToDto);

    return commentsDto;
  }

  async getCommentsOfATask(taskId: number) {
    // find the task
    const task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
      },
      include: {
        Comments: true,
      },
    });

    // if task not found throw exception
    if (!task) throw new NotFoundException('Task not found');

    // map the comments to response Dto
    const commentsDto = task.Comments.map(mapCommentsToDto);

    // return the response
    return commentsDto;
  }

  async mentionOthers(dto: mentionOthers) {
    const { userIds, commentId } = dto;

    // find the users
    const users = await this.prisma.user.findMany({
      where: {
        id: {
          in: userIds,
        },
      },
    });
    console.log(users);

    // if users not found throw exception
    if (users.length !== userIds.length) {
      throw new NotFoundException('Users not found');
    }

    // find the comment
    const comment = await this.prisma.comment.findUnique({
      where: {
        id: commentId,
      },
    });

    // if comment not found throw exception
    if (!comment) throw new NotFoundException('Comment not found');

    const data = userIds.map((userId) => ({
      userId,
      commentId,
    }));

    // create the mentionOthers
    await this.prisma.mentionedUsers.createMany({
      data,
      skipDuplicates: true,
    });
  }
}
