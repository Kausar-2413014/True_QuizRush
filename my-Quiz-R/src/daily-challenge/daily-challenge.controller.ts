import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DailyChallengeService } from './daily-challenge.service';
import { SubmitDailyChallengeDto } from './dto/daily-challenge.dto';

@Controller('daily-challenge')
@UseGuards(JwtAuthGuard)
export class DailyChallengeController {
  constructor(private readonly dailyChallengeService: DailyChallengeService) {}

  @Get('today')
  getToday(@Req() req: { user: { username: string } }) {
    return this.dailyChallengeService.getTodayChallenge(req.user.username);
  }

  @Post('submit')
  submit(
    @Req() req: { user: { username: string } },
    @Body() dto: SubmitDailyChallengeDto,
  ) {
    return this.dailyChallengeService.submitTodayChallenge(
      req.user.username,
      dto,
    );
  }
}
