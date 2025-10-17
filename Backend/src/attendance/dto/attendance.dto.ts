import { AttendanceStatus } from "@prisma/client";
import { Type } from "class-transformer";
import { IsDateString, isDateString, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from "class-validator";

export class createAttendanceDto{

    @IsInt()
    @IsNotEmpty()
    employeeId: number

    @IsDateString()
    @IsNotEmpty()
    date: Date

    @IsDateString()
    @IsNotEmpty()
    checkIn: Date

    @IsDateString()
    @IsNotEmpty()
    checkOut: Date

    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(3)
    @IsNotEmpty()
    status: number;
}

export class updateAttendanceDto{

    @IsInt()
    @IsOptional()
    employeeId?: number

    @IsDateString()
    @IsOptional()
    date?: Date

    @IsDateString()
    @IsOptional()
    checkIn?: Date

    @IsDateString()
    @IsOptional()   
    checkOut?: Date

    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(3)
    @IsOptional()    
    status?: number;

}


export class AttendanceResponseDto{

    id: number;

    employeeId: number;

    date: Date;

    checkIn: Date;

    checkOut: Date;

    status: string;
    
    score: number
}


export const mapAttendanceToDto = (Attendance) : AttendanceResponseDto => {
    return{
        id: Attendance.id,
        employeeId: Attendance.employeeId,
        date: Attendance.date,
        checkIn: Attendance.checkIn,
        checkOut: Attendance.checkOut,
        status: Attendance.status,
        score: Attendance.score
    }
}

export const AttendanceStatusMap : Record<number, AttendanceStatus> = {
    0 : AttendanceStatus.ABSENT,
    1 : AttendanceStatus.LATE,
    2 : AttendanceStatus.OVERTIME,
    3 : AttendanceStatus.PRESENT
}