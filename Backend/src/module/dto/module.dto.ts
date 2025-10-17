import { Type } from "class-transformer";
import { IsDate, IsDateString, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class createModuleDto{

    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    description: string

    @Type(() => Date)
    @IsDate()
    @IsNotEmpty()
    startDate: Date

    @Type(() => Date)    
    @IsDate()
    @IsNotEmpty()
    endDate: Date

    @IsInt()
    @IsNotEmpty()
    projectId: number
}

export class updateModuleDto{

    @IsString()
    @IsOptional()
    title?: string;

    @IsString()
    @IsOptional()
    description?: string

    @Type(() => Date)
    @IsDate()
    @IsOptional()
    startDate?: Date

    @Type(() => Date)
    @IsDate()
    @IsOptional()
    endDate?: Date

    @IsInt()
    @IsOptional()
    projectId?: number
}

export class moduleResponseDto{
    
    id: number

    title: String

    description: String

    startDate: Date

    endDate: Date

    createdBy: number

    projectId: number
}

export const mapModuleToDto = (module): moduleResponseDto =>{
    return{
        id: module.id,
        title: module.title,
        description: module.description,
        startDate: module.startDate,
        endDate: module.endDate,
        createdBy: module.createdBy,
        projectId: module.projectId
    }
}