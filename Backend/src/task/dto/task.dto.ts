import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  isArray,
  IsArray,
  IsDate,
  IsDateString,
  isInt,
  IsInt,
  isNotEmpty,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { TaskStatus, UserTaskStatus } from '@prisma/client';

export class createTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsInt()
  @IsNotEmpty()
  moduleId: number;

  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  assignedTo: number[];

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2)
  status: number;

  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  startDate: Date;

  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  endDate: Date;
}

export class updateTaskDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  @IsOptional()
  moduleId?: number;

  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @IsOptional()
  assignedTo?: number[];

  @IsString()
  @IsOptional()
  status?: string;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  startDate?: Date;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  endDate?: Date;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  completedAt?: Date;

  @IsInt()
  @IsOptional()
  score?: number;
}

export class addHelper {
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  userIds: number[];
}

export class sumbitTaskDto {
  @IsInt()
  @IsNotEmpty()
  taskId: number;

  @IsString()
  @IsNotEmpty()
  gitCommitId: string;
}

export class reviewTaskDto {
  @IsInt()
  @IsNotEmpty()
  taskId: number;

  @IsInt()
  @IsNotEmpty()
  userId: number;

  @IsString()
  @IsOptional()
  remarks?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2)
  @IsNotEmpty()
  status: number;
}

export class UserTaskResponseDto {
  taskId: number;

  userId: number;

  status: string;

  remarks: string;

  gitCommitId: string;
}

export class TaskResponseDto {
  id: number;

  title: string;

  description: string;

  moduleId: number;

  createdBy: number;

  assignedTo: number[];

  status: string;

  score: number;
}

export const mapUserTaskToDto = (userTask): UserTaskResponseDto => {
  return {
    taskId: userTask.taskId,
    userId: userTask.userId,
    status: userTask.status,
    remarks: userTask.remarks,
    gitCommitId: userTask.gitCommitId,
  };
};
export const mapTaskToDto = (task): TaskResponseDto => {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    moduleId: task.moduleId,
    createdBy: task.createdBy,
    assignedTo: task.userTasks?.map((ut) => ut.userId) || [],
    status: task.status,
    score: task.score,
  };
};

export const TaskStatusMap: Record<number, TaskStatus> = {
  0: TaskStatus.COMPLETED,
  1: TaskStatus.IN_PROGRESS,
  2: TaskStatus.PENDING,
};

export const UserTaskStatusMap: Record<number, UserTaskStatus> = {
  0: UserTaskStatus.PENDING,
  1: UserTaskStatus.APPROVED,
  2: UserTaskStatus.PENDING_REWORK,
};
