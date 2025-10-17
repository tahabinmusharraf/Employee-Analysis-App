import { ArrayNotEmpty, IsArray, IsDateString, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class createProjectDto {
    @IsString()
    @IsNotEmpty()
    title: string

    @IsString()
    @IsNotEmpty()
    description: string

    @IsDateString()
    @IsNotEmpty()
    startDate: Date

    @IsDateString()
    @IsNotEmpty()
    endDate: Date

}

export class updateProjectDto {

    @IsString()
    @IsOptional()
    title?: string

    @IsString()
    @IsOptional()
    description?: string

    @IsDateString()
    @IsOptional()
    startDate?: Date

    @IsDateString()
    @IsOptional()
    endDate?: Date
}

export class assignProjectsDto {

    @IsArray()
    @ArrayNotEmpty()
    @IsInt({ each: true })
    userIds: number[]

    @IsArray()
    @ArrayNotEmpty()
    @IsInt({ each: true })
    projectIds: number[]
}

export class projectResponseDto {

    id: number;

    title: string;

    startDate: Date;

    endDate: Date;

    description: string;

    createdBy: number;
}

export const mapProjectToDto = (project): projectResponseDto => {
    return {
        id: project.id,
        title: project.title,
        description: project.description,
        startDate: project.startDate,
        endDate: project.endDate,
        createdBy: project.createdBy
    }
}