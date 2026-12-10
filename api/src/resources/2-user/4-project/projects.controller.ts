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
import { CreateProjectDto } from './dto/create-project.dto.js';
import { QueryProjectDto } from './dto/query-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { ProjectsService } from './projects.service.js';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  findAll(@Query() query: QueryProjectDto) {
    return this.projectsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.projectsService.findOne(id);
  }

  @Post()
  create(
    @Body() dto: CreateProjectDto,
    @Headers('x-user-id') userIdHeader?: string,
    @Headers('x-user-role') userRoleHeader?: string,
  ) {
    const actor = parseActorHeaders(userIdHeader, userRoleHeader);
    return this.projectsService.create(dto, actor);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProjectDto,
    @Headers('x-user-id') userIdHeader?: string,
    @Headers('x-user-role') userRoleHeader?: string,
  ) {
    const actor = parseActorHeaders(userIdHeader, userRoleHeader);
    return this.projectsService.update(id, dto, actor);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Headers('x-user-id') userIdHeader?: string,
    @Headers('x-user-role') userRoleHeader?: string,
  ): Promise<void> {
    const actor = parseActorHeaders(userIdHeader, userRoleHeader);
    await this.projectsService.remove(id, actor);
  }
}
