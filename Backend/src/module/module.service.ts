import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { mapTaskToDto } from 'src/task/dto';
import { createModuleDto, mapModuleToDto, updateModuleDto } from './dto';

@Injectable()
export class ModuleService {
  constructor(private prisma: PrismaService) {}

  async createModule(userId: number, dto: createModuleDto) {
    // if userId not given throw exception
    if (!userId) throw new BadRequestException('User Id not given');

    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if user not found throw exception
    if (!user) throw new NotFoundException('User not found');

    // find the project
    const project = await this.prisma.project.findUnique({
      where: {
        id: dto.projectId,
      },
    });

    // if not project throw exception
    if (!project) throw new NotFoundException('Project not found');

    // check for start and end date of modules
    if (
      new Date(dto.startDate) < new Date(project.startDate) ||
      new Date(dto.endDate) > new Date(project.endDate)
    ) {
      throw new BadRequestException(
        "Module date must within the project's duration",
      );
    }

    // if correct create the module
    const module = await this.prisma.module.create({
      data: {
        ...dto,
        createdBy: user.id,
      },
    });

    // create the projectmodule
    await this.prisma.projectModule.create({
      data: {
        projectId: dto.projectId,
        moduleId: module.id,
      },
    });

    return 'Created successfully';
  }

  async getModule(moduleId: number) {
    // find the module
    const module = await this.prisma.module.findUnique({
      where: {
        id: moduleId,
      },
    });

    // if module not found throw exception
    if (!module) {
      throw new NotFoundException('Module not found');
    }

    // map the module to response Dto
    const moduleDto = mapModuleToDto(module);

    // return the response
    return moduleDto;
  }

  async getAllModules(userId: number) {
    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if no user found throw exception
    if (!user) throw new NotFoundException('User not found');

    if (user.role === 'TEAM_LEAD') {
      // find all the teamlead modules
      const TeamLeadModules = await this.prisma.task.findMany({
        where: {
          createdBy: userId,
        },
      });

      // if no modules found throw exception
      if (TeamLeadModules.length === 0) {
        throw new NotFoundException('No modules found');
      }

      // map the modules to response dto
      const moduleDto = TeamLeadModules.map(mapModuleToDto);

      // return the mapped response
      return moduleDto;
    }

    // get all modules
    const AdminModules = await this.prisma.module.findMany({});

    // if modules not found throw exception
    if (AdminModules.length === 0) {
      throw new NotFoundException('Modules not found');
    }

    // map the modules to response dto
    const moduleDto = AdminModules.map(mapModuleToDto);

    // return the mapped response
    return moduleDto;
  }

  async getAllTasksInAModule(moduleId: number) {
    // find the module
    const module = await this.prisma.module.findUnique({
      where: {
        id: moduleId,
      },
      include: {
        taskModule: {
          include: {
            task: true,
          },
        },
      },
    });

    // if module not found throw exception
    if (!module) throw new NotFoundException('Module not found');

    // map the task to response Dto
    const taskDto = module.taskModule.map((up) => mapTaskToDto(up.task));

    // return the response
    return taskDto;
  }

  async updateModule(moduleId: number, dto: updateModuleDto) {
    // find the module
    const module = await this.prisma.module.findUnique({
      where: {
        id: moduleId,
      },
    });

    // if module not found throw exception
    if (!module) {
      throw new NotFoundException('Module not found');
    }

    if (dto.projectId) {
      // find the project
      const project = await this.prisma.project.findUnique({
        where: {
          id: dto.projectId,
        },
      });

      // if not project throw exception
      if (!project) throw new NotFoundException('Project not found');

      // check for start and end date of modules
      if (
        dto.startDate &&
        dto.endDate &&
        (dto.startDate < project.startDate || dto.endDate > project.endDate)
      ) {
        throw new Error('Module date must be within the project date');
      }
    }

    // update the module
    await this.prisma.module.update({
      where: {
        id: moduleId,
      },
      data: {
        ...dto,
      },
    });

    return 'Updated successfully';
  }

  async deleteModule(moduleId: number) {
    try {
      // delete the related projectModule
      await this.prisma.projectModule.deleteMany({
        where: {
          moduleId,
        },
      });

      // delete the related taskModule
      await this.prisma.taskModule.deleteMany({
        where: {
          moduleId,
        },
      });

      // delete the module
      await this.prisma.module.delete({
        where: {
          id: moduleId,
        },
      });

      return 'Deleted successfully';
    } catch (error) {
      if ((error.code = 'P2002')) {
        // if module not found throw exception
        throw new NotFoundException('Module not found');
      }
    }
  }
}
