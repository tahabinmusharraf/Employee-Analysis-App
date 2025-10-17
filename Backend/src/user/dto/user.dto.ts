import { Role } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

// create user for admin
export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2)
  role: number;

  @IsString()
  @IsNotEmpty()
  password: string;
}

// update user for admin
export class UpdateUser4AdminDto {
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2)
  @IsOptional()
  role?: number;
}

// update user for the user
export class UpdateUserDto {
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  password?: string;
}

export class UserResponseDto {
  id: number;

  name: string;

  email: string;

  role: string;
}

export const mapUserToDto = (user): UserResponseDto => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

export const RoleMap: Record<number, Role> = {
  0: Role.ADMIN,
  1: Role.TEAM_LEAD,
  2: Role.EMPLOYEE,
};
