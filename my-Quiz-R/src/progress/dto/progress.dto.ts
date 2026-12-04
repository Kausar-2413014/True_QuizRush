import { QuizMode, SchoolLevel } from '@prisma/client';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class RecordProgressDto {
  @IsOptional()
  @IsString()
  quizId?: string;

  @IsString()
  @IsNotEmpty({ message: 'gameCode wajib diisi.' })
  gameCode!: string;

  @IsString()
  @IsNotEmpty({ message: 'quizTitle wajib diisi.' })
  quizTitle!: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsEnum(SchoolLevel)
  quizSchoolLevel?: SchoolLevel;

  @IsOptional()
  @IsEnum(QuizMode)
  mode?: QuizMode;

  @IsInt()
  @Min(0)
  correctCount!: number;

  @IsInt()
  @Min(1)
  totalQuestions!: number;

  @IsInt()
  @Min(0)
  score!: number;

  @IsInt()
  @Min(0)
  earnedPoints!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  durationSeconds?: number;

  @IsOptional()
  @IsString()
  classId?: string;

  @IsOptional()
  @IsString()
  contentId?: string;
}
