import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto, mapUserToDto, RoleMap, UpdateUser4AdminDto, UpdateUserDto, UserResponseDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { map } from 'rxjs';
import { mapProjectToDto } from 'src/projects/dto';
import { mapTaskToDto } from 'src/task/dto';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) { }

    // admin can create the user
    async createUser(dto: CreateUserDto) {

        try {
            // generate the password hash
            const hash = await bcrypt.hash(dto.password, 10);

            // declare the role
            const role = RoleMap[dto.role];

            // if role not correct throw exception
            if(!role) throw new BadRequestException("Invalid role");

            // create the user
            await this.prisma.user.create({
                data: {
                    email: dto.email,
                    name: dto.name,
                    passwordHash: hash,
                    role: role
                }
            });

        return "Created successfully"}
        catch(error){
            if (error.code = 'P2002'){

                // if user already exists throw exception
                throw new BadRequestException("User already exist")
            }
            throw error;
        }
    }

    async getallUsers() {
        // find the users
        const users = await this.prisma.user.findMany({})

        // if no users throw exception
        if (users.length ===0 ) {
            throw new Error("No user found")
        };

        // map the users to response Dto
        const usersDto = users.map(mapUserToDto);

        // return the mapped users
        return usersDto;
    }

    async getMe(userId: number) {

        // if not userId provided throw exception
        if (!userId) throw new BadRequestException("Invalid user id");

        // find the user 
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId,
            }
        })

        // if user not found throw exception
        if (!user) throw new NotFoundException("User not found");

        // map the user to response Dto
        const uesrDto = mapUserToDto(user);

        // return the mapped response
        return uesrDto;
    }

    // update the user for admin
    async updateUser(userId: number, dto: UpdateUser4AdminDto) {

        // find the user
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        // if user not found throw exception
        if (!user) throw new NotFoundException('User not found');

        // Prepare data to update
        const data: any = {};

        // if name is defined assign it to data.name
        if (dto.name !== undefined) data.name = dto.name;
        
        // if email is defined assign it to data.email
        if (dto.email !== undefined) data.email = dto.email;

        if (dto.role !== undefined) {
            const updatedRole = RoleMap[dto.role];
            if (!updatedRole) throw new Error('Invalid role provided');
            data.role = updatedRole;
        }

        // if correct update the user
        await this.prisma.user.update({
            where: { id: userId },
            data,
        });

        return "Updated successfully";
    }


    async deleteUser(userId: number) {
        try {
            const user = await this.prisma.user.delete({
                where: {
                    id: userId
                }
            });

            return "Deleted successfully"
        } 
        catch (error){
            if(error.code = 'P2025'){
                throw new NotFoundException("User not found");
            }
            throw error;
        }
    }

    async getUserById(userId: number){

        // find the user
        const user = await this.prisma.user.findUnique({
            where:{
                id: userId
            }
        });

        // if user not found throw exception
        if (!user) throw new NotFoundException("User not found");

        // map the user to response Dto
        const userDto = mapUserToDto(user);

        // return the mapped response
        return userDto;
    }

    // for user
    async updateMe(userId: number, dto: UpdateUserDto) {

        let hash;

        // find the user
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId,
            }
        })

        // if user not found throw exception
        if (!user) throw new Error("User not found");

        // generate the new password hash
        if (dto.password){
            const hash= await bcrypt.hash(dto.password, 10)
        };

        // update the user
        await this.prisma.user.updateMany({
            where: {
                id: userId
            }, 
            data: {
                email: dto.email,
                name: dto.name,
                passwordHash: hash
            }
        })

        return "Updated successfully";
    }

    async assignedTasks(userId: number){

        // find the user
        const user = await this.prisma.user.findUnique({
            where:{
                id: userId
            }, 
            include:{
                userTasks:{
                    include:{
                        task: true
                    }
                }
            }
        });

        // if not user throw exception
        if (!user) throw new NotFoundException("User not found");

        // map the tasks to response Dto
        const taskDto = user.userTasks.map(up => mapTaskToDto(up.task));

        // return the mapped response
        return taskDto;
    }
}
