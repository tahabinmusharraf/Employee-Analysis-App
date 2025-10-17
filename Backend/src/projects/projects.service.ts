import { BadRequestException, Body, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { assignProjectsDto, createProjectDto, mapProjectToDto, projectResponseDto, updateProjectDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { mapUserToDto, UserResponseDto } from 'src/user/dto';
import { mapModuleToDto } from 'src/module/dto';
import { mapTaskToDto } from 'src/task/dto';

@Injectable()
export class ProjectsService {
    constructor(private prisma: PrismaService) { }

    async createProjects(userId: number, dto: createProjectDto) {

        // if userId not given throw exception
        if (!userId) throw new BadRequestException("User Id not given")

        // find the user
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId
            }
        });

        // if user not found throw exception
        if (!user) throw new NotFoundException("User not found");

        // create the project
        const projects = await this.prisma.project.create({
            data: {
                ...dto,
                createdBy: user.id
            }
        });

        // return the project
        return "Created successfully";
    }

    async getProject(projectId: number) {

        // find the project
        const project = await this.prisma.project.findUnique({
            where: {
                id: projectId
            }
        });

        // if project not found throw exception
        if (!project) throw new NotFoundException("Project not found");

        // map the project to response Dto
        const projectDto = mapProjectToDto(project);

        // return the mapped response
        return projectDto;
    }

    async getAllProjects() {

        // get all project
        const projects = await this.prisma.project.findMany({});

        // if projects not found throw exception
        if (projects.length === 0) {
            throw new NotFoundException("Project not found")
        };

        // map the projects to response Dto
        const projectsDto = projects.map(mapProjectToDto);

        // return the mapped projects
        return projectsDto;
    }


    async updateProject(projectId, dto: updateProjectDto) {

        // find the project
        const project = await this.prisma.project.findUnique({
            where: {
                id: projectId
            }
        });

        // if project not found throw exception
        if (!project) throw new NotFoundException("Project not found");

        // return the updated project
        await this.prisma.project.update({
            where: {
                id: projectId
            },
            data: {
                ...dto
            }
        })

        return "Updated successfully";
    }

    async deleteProject(projectId: number) {

        try {
            // delete the project of given ID
            const project = await this.prisma.project.delete({
                where: {
                    id: projectId
                }
            });

            return "Deleted successfully"
        }
        catch (error) {
            if (error.code = 'P2025') {
                // if project not found throw exception
                throw new NotFoundException("Project not found");
            }
            throw error;
        }
    }

    async usersInProject(projectId: number, userId: number) {

        // find the user of given userId
        const user = await this.prisma.user.findUnique({
            where:{
                id: userId
            }
        });

        // if user not found throw exception 
        if (!user) throw new NotFoundException("User not found");

        // find the project
        const project = await this.prisma.project.findUnique({
            where:{
                id: projectId
            }
        });

        // if project not found throw exception
        if (!project) throw new NotFoundException("Project not found");

        // find the users
        const users = await this.prisma.userTask.findMany({
            where: {
                task: {
                    taskModule: {
                        some: {
                            module: {
                                projectModule: {
                                    some: {
                                        projectId: projectId,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            include: {
                user: true,
            },
            // do not repeat the users
            distinct: ['userId'],
        });

        // if role is TEAM_LEAD and createdBy is not equal to TEAM_LEAD id throw exception
        if (user.role === "TEAM_LEAD" && user.id !== project.createdBy){
            throw new BadRequestException("You are not allowed to view this project");
        };

        // map the user to response Dto
        const usersDto = users.map(up => mapUserToDto(up.user));

        // find the info of creator
        const creator = await this.prisma.user.findUnique({
            where:{
                id: project.createdBy
            }
        });
        
        // if creator not found throw exception
        if (!creator) throw new NotFoundException("Team lead not found");
        
        // map the creator to response Dto
        const teamLeadDto = mapUserToDto(creator);
        
        // add the user mapped response
        const response: any ={
            usersDto
        }

        // if user role is admin add the details of creator to response
        if (user.role === "ADMIN") {
            response.teamlead = teamLeadDto;
        }
        
        // return the response
        return response;   
    }

    async getAllModulesInAProject(userId: number, projectId: number) {

        // find the user
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId
            }
        });

        // if user not found throw exception
        if (!user) {
            throw new NotFoundException("User not found")
        };

        // find the project
        const project = await this.prisma.project.findUnique({
            where: {
                id: projectId
            },
            include: {
                projectModule: {
                    include: {
                        module: true
                    }
                }
            }
        });

        // if project not found throw exception
        if (!project) throw new NotFoundException("Project not found");

        // if role is TEAM_LEAD and createdBy is not equal to TEAM_LEAD id throw exception
        if (user.role === "TEAM_LEAD" && project.createdBy !== userId) {
            throw new ForbiddenException("You are not allowed to view this project")
        };

        // map the modules to response Dto
        const moduleDto = project.projectModule.map(up => mapModuleToDto(up.module));

        // find the info of the creator 
        const creator = await this.prisma.user.findUnique({
            where: {
                id: project.createdBy
            }
        });

        // if creator not found throw exception
        if (!creator) throw new NotFoundException("Creator of the project not found");

        // map the creator to response Dto
        const teamLeadDto = mapUserToDto(creator);

        const response: any = {
            moduleDto
        }

        // if user role is admin add the details of creator to response
        if (user.role === "ADMIN") {
            response.teamLeadDto = teamLeadDto
        }

        // return the mapped response
        return response;
    }

    async getAllTasks(projectId: number, userId: number){

        // find the user of given userId
        const user = await this.prisma.user.findUnique({
            where:{
                id: userId
            }
        });

        // if user not found throw exception 
        if (!user) throw new NotFoundException("User not found");

        // find the project
        const project = await this.prisma.project.findUnique({
            where:{
                id: projectId
            }
        });

        // if project not found throw exception
        if (!project) throw new NotFoundException("Project not found");

        // find the tasks
        const tasks = await this.prisma.task.findMany({
            where: {
                taskModule: {
                    some: {
                        module: {
                            projectModule: {
                                some: {
                                    projectId: projectId,
                                },
                            },
                        },
                    },
                },
            },
            include:{
                userTasks: true
            }
        });

        // if role is TEAM_LEAD and createdBy is not equal to TEAM_LEAD id throw exception
        if (user.role === "TEAM_LEAD" && user.id !== project.createdBy){
            throw new BadRequestException("You cannot view this project");
        };

        // map the tasks to response Dto
        const tasksDto = tasks.map(mapTaskToDto);
       
        // find the creator
        const creator = await this.prisma.user.findUnique({
            where:{
                id: project.createdBy
            }
        });

        // if creator not found throw exception
        if (!creator) throw new NotFoundException("Creator not found"); 
       
        // map the creator to response Dto
        const teamLeadDto = mapUserToDto(creator); 
        
        // add the task mapped response
        const response: any = {
            tasksDto
        }

        // if user role is admin add the details of creator to response
        if (user.role === "ADMIN"){
            response.teamLeadDto = teamLeadDto;
        };

        // return the response
        return response;
    }
}
