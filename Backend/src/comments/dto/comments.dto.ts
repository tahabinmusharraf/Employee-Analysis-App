import { ArrayNotContains, ArrayNotEmpty, IsArray, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class createCommentsDto{
    
    @IsInt()
    @IsNotEmpty()
    taskId: number;
    
    @IsString()
    @IsNotEmpty()
    text: string;
}

export class updateCommentsDto{

    @IsInt()
    @IsOptional()
    taskId?: number;

    @IsString()
    @IsOptional()
    text?: string;
}

export class mentionOthers{

    @IsArray()
    @ArrayNotEmpty()
    @IsInt({ each: true })
    userIds: number[];

    @IsInt()
    @IsNotEmpty()
    commentId: number
} 

export class CommentsResponseDto{

    id: number

    taskId: number;

    userId: number;

    text: string
}

export const mapCommentsToDto = (comments) : CommentsResponseDto => {
    return {
        id: comments.id,
        taskId: comments.taskId,
        userId: comments.userId,
        text: comments.text
    }
}