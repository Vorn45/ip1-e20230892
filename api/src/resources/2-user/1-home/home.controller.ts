import { Controller, Get, Query } from '@nestjs/common';
import { QueryHomeSummaryDto } from './dto/query-home-summary.dto.js';
import { HomeService } from './home.service.js';

@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Get('summary')
  getSummary(@Query() query: QueryHomeSummaryDto) {
    return this.homeService.getSummary(query);
  }
}
