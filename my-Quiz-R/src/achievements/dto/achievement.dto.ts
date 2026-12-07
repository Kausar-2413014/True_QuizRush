import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class TrackEventDto {
  @IsIn(['quiz_created', 'game_joined', 'daily_claimed', 'material_read', 'visit'], {
    message: 'Tipe event tidak valid.',
  })
  event!: 'quiz_created' | 'game_joined' | 'daily_claimed' | 'material_read' | 'visit';

  @IsOptional()
  @IsString()
  refId?: string;
}

export class ClaimChallengeDto {
  @IsString()
  @IsNotEmpty({ message: 'challengeId wajib diisi.' })
  challengeId!: string;

  // Diabaikan oleh server (tetap diizinkan agar backward-compatible dengan client lama)
  @IsOptional()
  @IsNumber()
  xpReward?: number;

  @IsOptional()
  @IsNumber()
  coinReward?: number;
}

export class RedeemItemDto {
  @IsString()
  @IsNotEmpty({ message: 'itemId wajib diisi.' })
  itemId!: string;

  // Diabaikan oleh server (tetap diizinkan agar backward-compatible dengan client lama)
  @IsOptional()
  @IsString()
  itemName?: string;

  @IsOptional()
  @IsNumber()
  cost?: number;
}
