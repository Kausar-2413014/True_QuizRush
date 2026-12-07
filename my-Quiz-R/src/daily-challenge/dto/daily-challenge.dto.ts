import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class DailyAnswerItemDto {
  @IsString()
  @IsNotEmpty()
  questionId!: string;

  @IsInt()
  @Min(0)
  @Max(3)
  selectedIndex!: number;
}

export class SubmitDailyChallengeDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'Minimal 1 jawaban harus dikirim.' })
  @ValidateNested({ each: true })
  @Type(() => DailyAnswerItemDto)
  answers!: DailyAnswerItemDto[];
}
