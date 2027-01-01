import {
  KeywordMatchMode,
  QuizMode,
  QuizVisibility,
  Role,
  SchoolLevel,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class QuizQuestionDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsIn(['PG', 'Esai'], { message: 'Tipe soal harus PG atau Esai' })
  type!: 'PG' | 'Esai';

  @IsString()
  @IsNotEmpty({ message: 'Pertanyaan (prompt) tidak boleh kosong' })
  prompt!: string;

  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  options?: string[];

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(3)
  correctOptionIndex?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  referenceKeywords?: string[];

  @IsOptional()
  @IsEnum(KeywordMatchMode)
  keywordMatchMode?: KeywordMatchMode;

  @IsOptional()
  @IsString()
  essaySampleAnswer?: string;

  @IsInt()
  @Min(5)
  timeLimitSeconds!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  basePoints?: number;

  @IsOptional()
  @IsString()
  miniGameId?: string;
}

export class CreateQuizDto {
  @IsString()
  @IsNotEmpty({ message: 'Judul quiz harus diisi' })
  title!: string;

  @IsString()
  @IsNotEmpty({ message: 'Mata pelajaran harus diisi' })
  subject!: string;

  @IsEnum(SchoolLevel, {
    message: 'Jenjang harus SD, SMP, SMA, PERGURUAN_TINGGI, atau PUBLIC',
  })
  schoolLevel!: SchoolLevel;

  @IsEnum(QuizMode, { message: 'Mode quiz harus Latihan atau Ulangan' })
  mode!: QuizMode;

  @IsOptional()
  @IsEnum(QuizVisibility, {
    message: 'Visibilitas quiz harus PUBLIC atau PRIVATE',
  })
  visibility?: QuizVisibility;

  @IsOptional()
  @IsString()
  banner?: string | null;

  @IsOptional()
  @IsString()
  authorUsername?: string;

  @IsOptional()
  @IsString()
  authorName?: string;

  @IsOptional()
  @IsEnum(Role)
  authorRole?: Role;

  @IsOptional()
  @IsObject()
  latihanSettings?: Record<string, any>;

  @IsOptional()
  @IsObject()
  ulanganSettings?: Record<string, any>;

  @IsArray()
  @ArrayMinSize(1, { message: 'Minimal harus ada 1 soal.' })
  @ValidateNested({ each: true })
  @Type(() => QuizQuestionDto)
  questions!: QuizQuestionDto[];
}

export class UpdateQuizDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  title?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  subject?: string;

  @IsOptional()
  @IsEnum(SchoolLevel)
  schoolLevel?: SchoolLevel;

  @IsOptional()
  @IsEnum(QuizMode)
  mode?: QuizMode;

  @IsOptional()
  @IsEnum(QuizVisibility)
  visibility?: QuizVisibility;

  @IsOptional()
  @IsString()
  banner?: string | null;

  @IsOptional()
  @IsObject()
  latihanSettings?: Record<string, any>;

  @IsOptional()
  @IsObject()
  ulanganSettings?: Record<string, any>;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1, { message: 'Minimal harus ada 1 soal.' })
  @ValidateNested({ each: true })
  @Type(() => QuizQuestionDto)
  questions?: QuizQuestionDto[];
}

export class ImportQuestionsDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'Minimal harus ada 1 soal untuk diimpor.' })
  @ValidateNested({ each: true })
  @Type(() => QuizQuestionDto)
  questions!: QuizQuestionDto[];

  @IsOptional()
  @IsBoolean()
  replace?: boolean;
}
