import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AchievementsModule } from './achievements/achievements.module';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { ClassesModule } from './classes/classes.module';
import { DailyChallengeModule } from './daily-challenge/daily-challenge.module';
import { ModerationModule } from './moderation/moderation.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProgressModule } from './progress/progress.module';
import { QuizzesModule } from './quizzes/quizzes.module';
import { ShopModule } from './shop/shop.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    PrismaModule,
    ModerationModule,
    AuthModule,
    AdminModule,
    QuizzesModule,
    ClassesModule,
    AchievementsModule,
    ShopModule,
    ProgressModule,
    DailyChallengeModule,
  ],
  controllers: [AppController, UsersController],
  providers: [UsersService],
})
export class AppModule {}
