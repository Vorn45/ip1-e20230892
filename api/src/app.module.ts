import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './resources/1-account/2-profile/users.module.js';
import { HomeModule } from './resources/2-user/1-home/home.module.js';
import { TasksModule } from './resources/2-user/2-task/tasks.module.js';
import { ProjectsModule } from './resources/2-user/4-project/projects.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    HomeModule,
    ProjectsModule,
    TasksModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
