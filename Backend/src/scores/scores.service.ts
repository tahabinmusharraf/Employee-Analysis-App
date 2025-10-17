import { Injectable, NotFoundException } from '@nestjs/common';
import { createScoresDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import e from 'express';

@Injectable()
export class ScoresService {
  constructor(private prisma: PrismaService) {}

  async calculateScore(dto: createScoresDto) {
    // destructure the dto
    const { taskId, userId, dateRange } = dto;

    // find the task
    const task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
      },
    });

    // if task not found throw exception
    if (!task) throw new NotFoundException('User not found');

    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        mentionedUsers: true,
      },
    });

    // if user not found throw exception
    if (!user) throw new NotFoundException('User not found');

    // split the year and month from the entered date
    const [year, month] = dateRange.split('-').map(Number);

    // extract the start date
    const startDate = new Date(Date.UTC(year, month - 1, 1));

    // extract the end date
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59));

    // declare every score
    let finalScore = 0,
      taskScore = 0,
      attendanceScore = 0,
      helpingOthersScore = 0;

    // find the tasks
    const tasks = await this.prisma.userTask.findMany({
      where: {
        userId,
        taskId,
        task: {
          id: taskId,
          status: 'COMPLETED',
          completedAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      },
      include: {
        task: true,
      },
    });

    // if tasks not found throw exception
    if (tasks.length === 0) {
      throw new NotFoundException('Tasks not found');
    }

    // get all the tasks
    const totalTask = tasks.map((t) => t.task);

    // get all the scores tasks of the user
    const scores = totalTask.map((tT) => tT.score);

    // add all the scores of user's tasks
    for (const i of scores) {
      if (i) taskScore += i;
    }

    // find the attendance
    const attendance = await this.prisma.attendance.findMany({
      where: {
        employeeId: userId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // if attendance not found throw exception
    if (attendance.length === 0) {
      throw new NotFoundException('Attendance not found');
    }

    // get all the attendance score of the user
    const score = attendance.map((a) => a.score);

    // add all the scores of user's attendance
    for (const i of score) {
      if (i) attendanceScore += i;
    }

    // find the mentions
    const mentions = await this.prisma.mentionedUsers.count({
      where: {
        userId: userId,
        comment: {
          task: {
            status: 'COMPLETED',
            completedAt: {
              gte: startDate,
              lte: endDate,
            },
          },
        },
      },
    });

    // add 2 points for each mention
    helpingOthersScore = mentions * 2;

    // calculate the final score
    finalScore =
      0.5 * taskScore + 0.3 * attendanceScore + 0.2 * helpingOthersScore;

    await this.prisma.score.create({
      data: {
        ...dto,
        taskScore: taskScore,
        attendanceScore: attendanceScore,
        helpScore: helpingOthersScore,
        totalScore: finalScore,
      },
    });

    // return the final score
    return {
      Task_Score: taskScore,
      Attendance_Score: attendanceScore,
      HelpingOthers_Score: helpingOthersScore,
      Final_Score: finalScore,
    };
  }
}
