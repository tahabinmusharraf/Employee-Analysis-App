import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { UserModule } from './user/user.module';
import { ProjectsModule } from './projects/projects.module';
import { ScoresModule } from './scores/scores.module';
import { AttendanceModule } from './attendance/attendance.module';
import { TaskModule } from './task/task.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ModuleModule } from './module/module.module';
import { CommentsModule } from './comments/comments.module';
import { md } from './common/middleware/middleware';
import path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    UserModule,
    ProjectsModule,
    ScoresModule,
    AttendanceModule,
    TaskModule,
    DashboardModule,
    PrismaModule,
    ModuleModule,
    CommentsModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(md)
      .exclude(
        { path: 'auth/signin', method: RequestMethod.POST },
        { path: 'user/create', method: RequestMethod.POST },
      )
      .forRoutes('*');
  }
}
