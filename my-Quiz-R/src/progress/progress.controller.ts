import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RecordProgressDto } from './dto/progress.dto';
import { ProgressService } from './progress.service';

@Controller('progress')
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post()
  async recordProgress(
    @Request() req: { user: { username: string } },
    @Body() dto: RecordProgressDto,
  ) {
    return this.progressService.recordProgress(req.user.username, dto);
  }

  @Get(':username')
  async getProgressHistory(
    @Param('username') username: string,
    @Query('level') level?: string,
  ) {
    return this.progressService.getProgressHistory(username, level);
  }
}
