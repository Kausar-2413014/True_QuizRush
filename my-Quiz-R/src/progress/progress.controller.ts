import {
  Body,
  Controller,
  ForbiddenException,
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

  @Get('leaderboard/:quizIdOrCode')
  async getQuizLatihanLeaderboard(
    @Param('quizIdOrCode') quizIdOrCode: string,
    @Request() req: { user: { username: string } },
  ) {
    return this.progressService.getQuizLatihanLeaderboard(
      quizIdOrCode,
      req.user.username,
    );
  }

  @Get(':username')
  async getProgressHistory(
    @Param('username') username: string,
    @Request() req: { user: { username: string } },
    @Query('level') level?: string,
  ) {
    if (req.user.username !== username) {
      throw new ForbiddenException('Anda hanya dapat mengakses progres akun sendiri.');
    }
    return this.progressService.getProgressHistory(req.user.username, level);
  }
}
