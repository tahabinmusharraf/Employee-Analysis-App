import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  addHelper,
  createTaskDto,
  mapTaskToDto,
  mapUserTaskToDto,
  reviewTaskDto,
  sumbitTaskDto,
  TaskStatusMap,
  updateTaskDto,
  UserTaskStatusMap,
} from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { userInfo } from 'os';
import { TaskStatus } from 'generated/prisma';

@Injectable()
export class TaskService {
  constructor(private prisma: PrismaService) {}

  async createTask(userId: number, dto: createTaskDto) {
    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if user not found throw exception
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // find the module
    const module = await this.prisma.module.findUnique({
      where: {
        id: dto.moduleId,
      },
    });

    // if project not found throw exception
    if (!module) {
      throw new NotFoundException('Project not found');
    }

    // check for start and end date
    if (
      new Date(dto.startDate) < new Date(module.startDate) ||
      new Date(dto.endDate) > new Date(module.endDate)
    ) {
      throw new BadRequestException(
        "Task date must be within the module's date",
      );
    }

    // declare the status
    const Status = TaskStatusMap[dto.status];

    // if status is invalid throw exception
    if (!Status) throw new BadRequestException('Invalid status');

    // create the task
    const Task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        moduleId: dto.moduleId,
        status: Status,
        startDate: dto.startDate,
        endDate: dto.endDate,
        createdBy: user.id,
      },
    });

    // create the relation
    await this.prisma.taskModule.create({
      data: {
        moduleId: dto.moduleId,
        taskId: Task.id,
      },
    });

    if (dto.assignedTo?.length) {
      await this.prisma.userTask.createMany({
        data: dto.assignedTo.map((userId) => ({
          userId,
          taskId: Task.id,
        })),
      });
    }

    return 'Created successfully';
  }

  async getTask(taskId: number, userId: number) {
    // find the task
    const Task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
      },
      include: {
        userTasks: true,
      },
    });

    // if task not found throw exception
    if (!Task) throw new NotFoundException('Task not found');
    console.log('task.createdBy:', Task.createdBy, 'userId:', userId);

    if (Task.createdBy !== userId) {
      throw new ForbiddenException('You are not allowed to view this task');
    }

    // find the helpers of the given taskId
    const Helpers = await this.prisma.taskHelper.findMany({
      where: {
        taskId,
        task: {
          createdBy: userId,
        },
      },
      select: {
        userId: true,
      },
    });

    // get the helpers id's
    const helperIds = Helpers.map((h) => h.userId);

    // map the task to response Dto
    const taskDto = mapTaskToDto(Task);

    // return the mapped response
    return taskDto;
  }

  async getAllTask(userId: number) {
    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if user not found throw exception
    if (!user) throw new NotFoundException('User not found');

    // find all the tasks
    const Tasks = await this.prisma.task.findMany({
      where: {
        createdBy: userId,
      },
    });

    // map the tasks to response dto
    const tasksDto = Tasks.map(mapTaskToDto);

    // return the mapped tasks
    return tasksDto;
  }

  async getUsersOfATask(taskId: number, userId: number) {
    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if user not found throw exception
    if (!user) throw new NotFoundException('User not found');

    // find the task
    const Task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
      },
      include: {
        userTasks: {
          include: {
            user: true,
          },
        },
      },
    });

    // if task not found throw exception
    if (!Task) {
      throw new NotFoundException('Task not found');
    }

    // if role is TEAM_LEAD and createdBy is not equal to TEAM_LEAD id throw exception
    if (user.role === 'TEAM_LEAD' && user.id !== Task.createdBy) {
      throw new ForbiddenException('You are not allowed to view this task');
    }

    // map the user to response Dto
    const usersDto = Task.userTasks.map((up) => ({
      id: up.user.id,
      name: up.user.email,
      email: up.user.email,
      role: up.user.role,
    }));

    // return the response
    return usersDto;
  }

  async deleteTask(taskId: number, userId: number) {
    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if user not found throw exception
    if (!user) throw new NotFoundException('User not found');

    // find the task
    const task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
      },
    });

    // if not task throw exception
    if (!task) throw new NotFoundException('Task not found');

    if (task.createdBy !== userId) {
      throw new ForbiddenException(
        'You cannot delete a task you did not create',
      );
    }

    // delete the userTask of given taskId
    await this.prisma.userTask.deleteMany({
      where: {
        taskId,
      },
    });

    // delete the task of given taskId
    await this.prisma.task.delete({
      where: {
        id: taskId,
        createdBy: userId,
      },
    });

    return 'Deleted successfully';
  }

  async updateTask(taskId: number, userId: number, dto: updateTaskDto) {
    // find the task
    const task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
      },
    });

    // if task not found throw exception
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if not user throw exception
    if (!user) throw new NotFoundException('User not found');

    if (task.createdBy !== userId) {
      throw new ForbiddenException('You cannot update task you did not create');
    }

    if (dto.moduleId) {
      // find the module
      const module = await this.prisma.module.findUnique({
        where: {
          id: dto.moduleId,
          createdBy: userId,
        },
      });
      // if module not found throw exception
      if (!module) throw new NotFoundException('Module not found');

      // check for start and end date
      if (
        dto.startDate &&
        dto.endDate &&
        (dto.startDate < module.startDate || dto.endDate > module.endDate)
      ) {
        throw new BadRequestException(
          "Task date must be within the module's date",
        );
      }
    }

    if (
      dto.completedAt &&
      dto.startDate &&
      dto.endDate &&
      (dto.completedAt < dto.startDate || dto.completedAt > dto.endDate)
    ) {
      throw new BadRequestException(
        "Completion date must br within the task's date",
      );
    }

    // delete previous assigned task
    await this.prisma.userTask.deleteMany({
      where: {
        taskId,
        task: {
          createdBy: userId,
        },
      },
    });

    // find the helpers
    const Helpers = await this.prisma.taskHelper.findMany({
      where: {
        taskId,
        task: {
          createdBy: userId,
        },
      },
      select: {
        userId: true,
      },
    });

    // get the helpers id's
    const helperIds = Helpers.map((h) => h.userId);

    let Status: TaskStatus | undefined = undefined;

    // if status is defined assign it to Status
    if (dto.status !== undefined) {
      // map the status
      Status = dto.status as TaskStatus;
    }

    // the final update data
    const updatedData = {
      ...dto,
      status: Status,
    };

    // if status is completed then calculate the score
    if (Status === 'COMPLETED' && dto.completedAt) {
      const safestStartDate = dto.startDate ?? task.startDate;
      const safestEndDate = dto.endDate ?? task.endDate;
      const safestCompletedAt = dto.completedAt ?? task.completedAt;
      const safestStatus = Status ?? task.status;

      updatedData['score'] = await this.calculateTaskScore({
        helpers: helperIds,
        startDate: safestStartDate,
        endDate: safestEndDate,
        completedAt: safestCompletedAt,
        status: safestStatus,
      });
    }

    // update the score
    await this.prisma.task.update({
      where: {
        id: taskId,
        createdBy: userId,
      },
      data: {
        ...updatedData,
      },
    });

    // assigned users to task
    if (dto.assignedTo?.length) {
      await this.prisma.userTask.createMany({
        data: dto.assignedTo.map((userId) => ({
          userId,
          taskId: task.id,
        })),
      });
    }

    return 'Updated successfully';
  }

  async addHelper(taskId: number, userId: number, dto: addHelper) {
    const { userIds } = dto;

    // if no user Id is givem
    if (userIds.length === 0) {
      throw new BadRequestException('User Ids not provided');
    }

    // find the task
    const task = await this.prisma.task.findUnique({
      where: {
        id: userId,
      },
    });

    // if no task found throw exception
    if (!task) throw new NotFoundException('Task not found');

    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if no user found throw exception
    if (!user) throw new NotFoundException('User not found');

    if (task.createdBy !== userId) {
      throw new ForbiddenException('You are not allowed to view this task');
    }

    // map the taskId to userIds
    const data = userIds.map((userId) => ({
      taskId,
      userId,
    }));

    // add the helpers
    await this.prisma.taskHelper.createMany({
      data,
    });
  }

  async deleteHelper(taskId: number, userId: number) {
    // find the task
    const task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
      },
    });

    // if not task throw exception
    if (!task) throw new NotFoundException('Task not found');

    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if not user throw exception
    if (!user) throw new NotFoundException('User not found');

    if (task.createdBy !== userId) {
      throw new ForbiddenException('You are not allowed to view this task');
    }

    // delete helpers of the given taskId
    const taskHelper = await this.prisma.taskHelper.deleteMany({
      where: {
        taskId: taskId,
        task: {
          createdBy: userId,
        },
      },
    });

    // if no helpers found throw exception
    if (taskHelper.count === 0)
      throw new NotFoundException('No helpers found for this task');

    return 'Task helper deleted';
  }

  async taskScore(taskId: number, userId: number) {
    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if no user found throw exception
    if (!user) throw new NotFoundException('User not found');

    // find the task
    const task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
        createdBy: userId,
      },
    });

    // if no task found throw exception
    if (!task) throw new NotFoundException('No score found');

    if (task.createdBy !== userId) {
      throw new ForbiddenException('You are not allowed to view this task');
    }
    // if no score found throw exception
    if (task.score === null)
      throw new NotFoundException('No score found for this task');

    return { taskId, score: task.score };
  }

  async submitTask(dto: sumbitTaskDto, userId: number) {
    const { taskId, gitCommitId } = dto;

    // find the userTask
    const userTask = await this.prisma.userTask.findUnique({
      where: {
        userId_taskId: { userId, taskId },
      },
    });

    // if userTask not found throw exception
    if (!userTask) throw new NotFoundException('UserTask not found');

    // update the usertask
    await this.prisma.userTask.update({
      where: {
        userId_taskId: { userId, taskId },
      },
      data: {
        gitCommitId: gitCommitId,
        status: 'PENDING',
      },
    });

    return 'Task sumbitted';
  }

  async reviewTask(dto: reviewTaskDto, reviewerId: number) {
    // destructure the dto
    const { taskId, userId, remarks, status } = dto;

    // find the task
    const task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
        createdBy: reviewerId,
      },
    });

    // if task not found throw exception
    if (!task) throw new NotFoundException('Task not found');

    // if reviewer.id is not equal to task.createdBy throw exception
    if (reviewerId !== task.createdBy) {
      throw new BadRequestException('You are not allowed to review this task');
    }

    // find the userTask
    const userTask = await this.prisma.userTask.findUnique({
      where: {
        userId_taskId: { userId, taskId },
      },
    });

    // if userTask not found throw exception
    if (!userTask || !userTask.gitCommitId) {
      throw new NotFoundException('Usertask not found');
    }

    // declare the status
    const Status = UserTaskStatusMap[status];

    // update the userTask
    return await this.prisma.userTask.update({
      where: {
        userId_taskId: { userId, taskId },
      },
      data: {
        status: Status,
        remarks: remarks,
      },
    });
  }

  async getAllReviewTask(taskId: number, reviewerId: number) {
    // find the task
    const task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
        createdBy: reviewerId,
      },
    });

    // if task not found throw exception
    if (!task) throw new NotFoundException('Task not found');

    // if reviewer.id is not equal to task.createdBy throw exception
    if (reviewerId !== task.createdBy) {
      throw new BadRequestException('You are not allowed to review this task');
    }

    // find the userTask
    const userTask = await this.prisma.userTask.findMany({
      where: {
        taskId: taskId,
      },
    });

    // if userTask not found throw exception
    if (userTask.length === 0) {
      throw new NotFoundException('UserTask not found');
    }

    // map userTask to response dto
    const response = userTask.map(mapUserTaskToDto);

    // return the response
    return response;
  }

  calculateTaskScore(task: {
    helpers?: number[];
    startDate: Date;
    endDate: Date;
    completedAt: Date;
    status: string;
  }): number {
    let score = 0;

    const { helpers, startDate, endDate, completedAt, status } = task;

    // if task not completed return score 0
    if (status !== 'COMPLETED') {
      return 0;
    }

    const hasHelpers = helpers && helpers.length > 0;
    const timeTaken =
      (completedAt.getTime() - startDate.getTime()) / (1000 * 60 * 60);
    const isDelayed = completedAt > endDate;
    const isWithin24hours = timeTaken <= 24;

    // if helpers score is 5, otherwise score is 10
    score += hasHelpers ? 5 : 10;

    // delayed task
    if (isDelayed) score -= 5;

    // on-time completion
    if (!isDelayed) score += 10;

    // bonus for fast completion
    if (isWithin24hours) score += 2;

    return score;
  }
}
