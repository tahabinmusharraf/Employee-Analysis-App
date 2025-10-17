import { Injectable, NotFoundException } from '@nestjs/common';
import { AttendanceStatusMap, createAttendanceDto, mapAttendanceToDto, updateAttendanceDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AttendanceService {
    constructor(private prisma: PrismaService) { }

    async createAttendance(dto: createAttendanceDto, userId: number) {

        // find the user
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId
            }
        });

        // if not user throw exception
        if (!user) throw new NotFoundException("User not found");

        // declare the status
        const Status = AttendanceStatusMap[dto.status];

        // if status is invalid throw exception
        if (!Status) throw new Error("Invalid status");

        console.log("Status: ",Status);
        // calculate the score
        const Score = await calculateAttendanceScore(Status);
        
        // create the attendance
        const attendance = await this.prisma.attendance.create({
            data: {
                ...dto,
                status: Status,
                score: Score
            }
        });

        return "Created Successfully";
    }

    async updateAttendance(attendanceId: number, dto: updateAttendanceDto) {

        try {
            let Status, Score;

            // if status is defined assign it to Status
            if (dto.status) {
                // map the status
                Status = AttendanceStatusMap[dto.status];
                
                // calculate the score
                Score = await calculateAttendanceScore(Status);

            }

            // update the attendance
            return await this.prisma.attendance.update({
                where: {
                    id: attendanceId
                },
                data: {
                    ...dto,
                    status: Status,
                    score: Score
                }
            })
        }
        catch (error) {
            if (error.code = 'P2002') {

                // if attendance not found throw exception
                throw new NotFoundException("Attendance not found");
            }
        }
    }

    async getAttendance(attendanceId: number) {

        // find the attendance
        const Attendance = await this.prisma.attendance.findUnique({
            where: {
                id: attendanceId
            }
        });

        // if attendance not found throw exception
        if (!Attendance) throw new NotFoundException("Attendance not found");

        // map the attendance to response Dto
        const AttendanceDto = mapAttendanceToDto(Attendance);

        // return the response
        return AttendanceDto;
    }

    async getAllAttendance() {

        // find all attendance
        const Attendances = await this.prisma.attendance.findMany({});

        // if not attendances throw exception
        if (Attendances.length === 0) {
            throw new NotFoundException("Attendance not found");
        };

        // map attendances to response Dto
        const AttendancesDto = Attendances.map(mapAttendanceToDto); 

        // return the response
        return AttendancesDto;
    }

    async getEmployeeAttendance(userId: number) {   

        // find the user
        const user = await this.prisma.user.findMany({
            where: {
                id: userId
            }
        });

        // if user not found throw exception
        if (!user) throw new NotFoundException("User not found");

        //  map the attendance to response Dto
        const employeeAttendance = user.map(mapAttendanceToDto);

        // return the response
        return employeeAttendance;
    }

    async deleteAll(){
        
        await this.prisma.attendance.deleteMany({});
    }
}

// function to calculate attendance score
async function calculateAttendanceScore(status): Promise<number> {

    // score according to status
    switch (status){
        case 'PRESENT':
            return 10;
        case 'OVERTIME':
            return 5;
        case 'ABSENT':
            return -10;
        default:
            return 0;
    }
}    
