import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AchievementsService } from './achievements.service';
import {
  ClaimChallengeDto,
  RedeemItemDto,
  TrackEventDto,
} from './dto/achievement.dto';

@Controller('achievements')
@UseGuards(JwtAuthGuard)
export class AchievementsController {
  constructor(private readonly achievementsService: AchievementsService) {}

  @Get(':username')
  async getAchievements(
    @Param('username') username: string,
    @Request() req: { user: { username: string } },
  ) {
    if (req.user.username !== username) {
      throw new ForbiddenException('Anda hanya dapat mengakses pencapaian akun sendiri.');
    }
    return this.achievementsService.getAchievements(req.user.username);
  }

  @Post(':username/daily-claim')
  async claimDailyReward(
    @Param('username') username: string,
    @Request() req: { user: { username: string } },
  ) {
    if (req.user.username !== username) {
      throw new ForbiddenException('Anda hanya dapat mengklaim hadiah untuk akun sendiri.');
    }
    return this.achievementsService.claimDailyReward(req.user.username);
  }

  @Post('track')
  async trackEvent(
    @Request() req: { user: { username: string } },
    @Body() body: TrackEventDto,
  ) {
    return this.achievementsService.trackEvent(req.user.username, body.event, body.refId);
  }

  @Post('claim-challenge')
  async claimChallenge(
    @Request() req: { user: { username: string } },
    @Body() body: ClaimChallengeDto,
  ) {
    return this.achievementsService.claimChallenge(
      req.user.username,
      body.challengeId,
    );
  }

  @Post('redeem')
  async redeemItem(
    @Request() req: { user: { username: string } },
    @Body() body: RedeemItemDto,
  ) {
    return this.achievementsService.redeemItem(
      req.user.username,
      body.itemId,
    );
  }
}
