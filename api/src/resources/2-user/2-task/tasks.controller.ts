import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { parseActorHeaders } from '../../../common/actor.util.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { QueryTaskDto } from './dto/query-task.dto.js';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { TasksService } from './tasks.service.js';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(@Query() query: QueryTaskDto) {
    return this.tasksService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tasksService.findOne(id);
  }

  @Post()
  create(
    @Body() dto: CreateTaskDto,
    @Headers('x-user-id') userIdHeader?: string,
    @Headers('x-user-role') userRoleHeader?: string,
  ) {
    const actor = parseActorHeaders(userIdHeader, userRoleHeader);
    return this.tasksService.create(dto, actor);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaskDto,
    @Headers('x-user-id') userIdHeader?: string,
    @Headers('x-user-role') userRoleHeader?: string,
  ) {
    const actor = parseActorHeaders(userIdHeader, userRoleHeader);
    return this.tasksService.update(id, dto, actor);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaskStatusDto,
    @Headers('x-user-id') userIdHeader?: string,
    @Headers('x-user-role') userRoleHeader?: string,
  ) {
    const actor = parseActorHeaders(userIdHeader, userRoleHeader);
    return this.tasksService.updateStatus(id, dto, actor);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Headers('x-user-id') userIdHeader?: string,
    @Headers('x-user-role') userRoleHeader?: string,
  ): Promise<void> {
    const actor = parseActorHeaders(userIdHeader, userRoleHeader);
    await this.tasksService.remove(id, actor);
  }
}
