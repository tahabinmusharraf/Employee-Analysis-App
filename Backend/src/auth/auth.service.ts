import { ForbiddenException, Injectable } from '@nestjs/common';
import { AuthDto } from './dto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { tokens } from './types';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  async signin(dto: AuthDto): Promise<tokens> {
    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        email: dto.email,
      },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        role: true,
      },
    });

    // if user not found throw exception
    if (!user) throw new ForbiddenException('Credentials incorrect');
    if (!user.role) throw new ForbiddenException('User has no role');

    // compare the passwords
    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    // if password incorrect throw exception
    if (!passwordMatches) throw new ForbiddenException('Password incorrect');

    // if correct generate the tokens
    const tokens = await this.getTokens(user.id, user.email, user.role);

    // update the refresh token hash
    await this.updateRtHash(user.id, tokens.refresh_token);

    // return the tokens
    return tokens;
  }

  async logout(userId: number) {
    // update the refresh token to null
    await this.prisma.user.updateMany({
      where: {
        id: userId,
        hashedRt: {
          not: null,
        },
      },
      data: {
        hashedRt: null,
      },
    });
  }

  async refreshToken(userId: number, rt: string) {
    // find the user
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // if user not found throw exception
    if (!user) throw new ForbiddenException('Credentials incorrect');

    // if user has no rtHash throw exception
    if (!user.hashedRt) throw new Error('No refresh token stored');

    // compare the refresh token hash of the user
    const rtMatches = await bcrypt.compare(rt, user.hashedRt);

    // if refresh token not matches throw exception
    if (!rtMatches) throw new ForbiddenException('Invalid refresh token');

    // if correct generate the tokens
    const tokens = await this.getTokens(user.id, user.email, user.role);

    // update the refresh token hash
    await this.updateRtHash(user.id, tokens.refresh_token);

    // return the tokens
    return tokens;
  }

  // generates the refresh token hash and then update it in the database
  async updateRtHash(userId: number, rt) {
    const hash = await this.hashData(rt);
    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        hashedRt: hash,
      },
    });
  }

  // generates the hash of given data
  hashData(data: string) {
    return bcrypt.hash(data, 10);
  }

  // Getting both access tokens (at) and refresh tokens (rt)
  async getTokens(userId: number, email: string, role: Role): Promise<tokens> {
    const [at, rt] = await Promise.all([
      this.jwt.signAsync(
        {
          sub: userId,
          email,
          role,
        },
        {
          secret: 'JWT_ACCESS_SECRET',
          expiresIn: '15m',
        },
      ),
      this.jwt.signAsync(
        {
          sub: userId,
          email,
        },
        {
          secret: 'JWT_REFRESH_SECRET',
          expiresIn: '7d',
        },
      ),
    ]);

    return {
      access_token: at,
      refresh_token: rt,
    };
  }
}
