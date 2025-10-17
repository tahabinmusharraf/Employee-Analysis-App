import { IsInt, IsNotEmpty } from 'class-validator';

export class createScoresDto {
  @IsInt()
  @IsNotEmpty()
  taskId: number;

  @IsInt()
  @IsNotEmpty()
  userId: number;

  @IsNotEmpty()
  dateRange: string;
}
