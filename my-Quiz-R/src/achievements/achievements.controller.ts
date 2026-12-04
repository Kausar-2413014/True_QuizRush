import { Body, Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AchievementsService } from './achievements.service';

@Controller('achievements')
@UseGuards(JwtAuthGuard)
export class AchievementsController {
  constructor(private readonly achievementsService: AchievementsService) {}

  @Get(':username')
  async getAchievements(@Param('username') username: string) {
    return this.achievementsService.getAchievements(username);
  }

  @Post(':username/daily-claim')
  async claimDailyReward(@Param('username') username: string) {
    return this.achievementsService.claimDailyReward(username);
  }

  @Post('track')
  async trackEvent(
    @Request() req: { user: { username: string } },
    @Body()
    body: {
      event: 'quiz_created' | 'game_joined' | 'daily_claimed' | 'material_read' | 'visit';
      refId?: string;
    },
  ) {
    return this.achievementsService.trackEvent(req.user.username, body.event, body.refId);
  }

  @Post('claim-challenge')
  async claimChallenge(
    @Request() req: { user: { username: string } },
    @Body() body: { challengeId: string; xpReward?: number; coinReward?: number },
  ) {
    return this.achievementsService.claimChallenge(
      req.user.username,
      body.challengeId,
      body.xpReward,
      body.coinReward,
    );
  }

  @Post('redeem')
  async redeemItem(
    @Request() req: { user: { username: string } },
    @Body() body: { itemId: string; itemName: string; cost: number },
  ) {
    return this.achievementsService.redeemItem(
      req.user.username,
      body.itemId,
      body.itemName,
      body.cost,
    );
  }
}
