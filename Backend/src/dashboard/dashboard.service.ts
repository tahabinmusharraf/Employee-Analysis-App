import { Injectable, NotFoundException } from '@nestjs/common';
import { UserTaskStatus } from '@prisma/client';
import { count } from 'console';
import { Role, TaskStatus } from 'generated/prisma';
import { PrismaService } from 'src/prisma/prisma.service';
import { mapTaskToDto, mapUserTaskToDto } from 'src/task/dto';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async view(userId: number) {
    const requester = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!requester) throw new NotFoundException('No requester found');

    if (requester.role === 'ADMIN') {
      const [
        totalUsers,
        totalTeamLeads,
        totalEmployees,
        totalTasks,
        completedTasks,
        pendingTasks,
        reworkTasks,
        scoreAgg,
      ] = await Promise.all([
        this.prisma.user.findMany({}),
        this.prisma.user.findMany({ where: { role: Role.TEAM_LEAD } }),
        this.prisma.user.findMany({ where: { role: Role.EMPLOYEE } }),
        this.prisma.task.count({}),
        this.prisma.task.findMany({ where: { status: TaskStatus.COMPLETED } }),
        this.prisma.task.findMany({ where: { status: TaskStatus.PENDING } }),
        this.prisma.task.findMany({
          where: { status: TaskStatus.IN_PROGRESS },
        }),
        this.prisma.score.aggregate({
          _max: { totalScore: true },
          _avg: { totalScore: true },
        }),
      ]);

      return {
        Total_Users: totalUsers.length,
        Total_TeamLeads: totalTeamLeads.length,
        Total_Employees: totalEmployees.length,
        Total_Tasks: totalTasks,
        Completed_Tasks: completedTasks.length,
        Pending_Tasks: pendingTasks.length,
        Rework_Tasks: reworkTasks.length,
        Top_Score: scoreAgg._max.totalScore ?? 0,
        Average_Score: scoreAgg._avg.totalScore ?? 0,
      };
    }
    if (requester.role === 'TEAM_LEAD') {
      const [teamMembers, tasks, scoreAgg, pendingReviews] = await Promise.all([
        this.prisma.userTask.findMany({
          where: {
            user: {
              role: Role.EMPLOYEE,
            },
            task: {
              createdBy: userId,
            },
          },
          distinct: ['userId'],
        }),
        this.prisma.task.findMany({
          where: {
            createdBy: userId,
          },
        }),
        this.prisma.score.aggregate({
          where: {
            task: {
              createdBy: userId,
            },
          },
          _max: { totalScore: true },
          _avg: { totalScore: true },
        }),
        this.prisma.userTask.findMany({
          where: {
            status: UserTaskStatus.PENDING,
            task: {
              createdBy: userId,
            },
          },
          include: {
            user: true,
            task: true,
          },
        }),
      ]);
      return {
        Total_Employees: teamMembers.length,
        Total_Tasks: tasks.length,
        Completed_Tasks: tasks.filter((t) => t.status === TaskStatus.COMPLETED)
          .length,
        Pending_Tasks: tasks.filter((t) => t.status === TaskStatus.PENDING)
          .length,
        Pending_Reviews: pendingReviews.map(mapUserTaskToDto).length,
        Top_Score: scoreAgg._max.totalScore ?? 0,
        Average_Score: scoreAgg._max.totalScore ?? 0,
      };
    }

    // find all the tasks, scosre and pending reviews of the user
    const [tasks, scoreAgg, pendingReviews] = await Promise.all([
      this.prisma.task.findMany({
        where: {
          userTasks: {
            some: {
              userId: userId,
            },
          },
        },
      }),
      this.prisma.score.aggregate({
        where: {
          userId: userId,
        },
        _max: { totalScore: true },
        _avg: { totalScore: true },
      }),
      this.prisma.userTask.findMany({
        where: {
          userId: userId,
          status: UserTaskStatus.PENDING,
        },
        include: {
          user: true,
          task: true,
        },
      }),
    ]);

    return {
      Total_Tasks: tasks.length,
      Pending_Tasks: tasks.filter((t) => t.status === TaskStatus.PENDING)
        .length,
      Top_Score: scoreAgg._max.totalScore ?? 0,
      Average_Score: scoreAgg._avg.totalScore ?? 0,
      Pending_Reviews: pendingReviews.map(mapUserTaskToDto).length,
    };
  }
}
