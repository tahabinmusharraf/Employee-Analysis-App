import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { RtStrategy } from './strategy';

@Module({
  imports: [JwtModule.register({})],
  providers: [AuthService, RtStrategy],
  controllers: [AuthController],
})
export class AuthModule {}
