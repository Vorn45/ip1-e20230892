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
} from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import { parseActorHeaders } from '../../../common/actor.util.js';
import { CommentsService } from './comments.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';

class DeleteCommentDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  authorId?: number;
}

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('tasks/:id/comments')
  findByTask(@Param('id', ParseIntPipe) taskId: number) {
    return this.commentsService.findByTask(taskId);
  }

  @Post('tasks/:id/comments')
  create(
    @Param('id', ParseIntPipe) taskId: number,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.create(taskId, dto);
  }

  @Patch('comments/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCommentDto,
    @Headers('x-user-id') userIdHeader?: string,
    @Headers('x-user-role') userRoleHeader?: string,
  ) {
    const actor = parseActorHeaders(userIdHeader, userRoleHeader);
    return this.commentsService.update(id, dto, actor);
  }

  @Delete('comments/:id')
  @HttpCode(204)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto?: DeleteCommentDto,
    @Headers('x-user-id') userIdHeader?: string,
    @Headers('x-user-role') userRoleHeader?: string,
  ): Promise<void> {
    const actor = parseActorHeaders(userIdHeader, userRoleHeader);
    await this.commentsService.remove(id, dto?.authorId, actor);
  }
}
