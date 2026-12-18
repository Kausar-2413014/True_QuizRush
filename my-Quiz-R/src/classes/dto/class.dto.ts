import { SchoolLevel } from '@prisma/client';
import {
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
} from 'class-validator';

export class CreateClassDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama kelas wajib diisi.' })
  name!: string;

  @IsString()
  @IsNotEmpty({ message: 'Mata pelajaran wajib diisi.' })
  subject!: string;

  @IsOptional()
  @IsEnum(SchoolLevel)
  schoolLevel?: SchoolLevel;

  @IsOptional()
  @IsIn(['cyan', 'purple', 'emerald', 'amber'])
  bannerTheme?: 'cyan' | 'purple' | 'emerald' | 'amber';
}

export class JoinClassDto {
  @IsString()
  @IsNotEmpty({ message: 'Kode kelas wajib diisi.' })
  code!: string;
}

export class UpdateClassContentDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  dueTime?: string;

  @IsOptional()
  @IsBoolean()
  allowLateSubmission?: boolean;

  @IsOptional()
  @IsString()
  linkUrl?: string;

  @IsOptional()
  @IsString()
  linkedQuizCode?: string;

  @IsOptional()
  @IsBoolean()
  publishGradeImmediately?: boolean;

  @IsOptional()
  @IsBoolean()
  isGradePublished?: boolean;

  @IsOptional()
  @IsArray()
  attachments?: Array<{
    name: string;
    url: string;
    type: string;
    size?: number;
    isRisky?: boolean;
    warningMessage?: string;
  }>;
}

export class GradeSubmissionDto {
  @IsString()
  @IsNotEmpty({ message: 'studentUsername wajib diisi.' })
  studentUsername!: string;

  @IsIn(['accepted', 'returned'], {
    message: 'Status harus accepted atau returned.',
  })
  status!: 'accepted' | 'returned';

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  grade?: number;

  @IsOptional()
  @IsString()
  feedback?: string;

  @IsOptional()
  @IsString()
  gradeComment?: string;
}

export class SubmitQuizUlanganDto {
  @IsOptional()
  @IsString()
  quizCode?: string;

  @IsOptional()
  @IsString()
  quizTitle?: string;

  @IsInt()
  @Min(0)
  @Max(100)
  grade!: number;

  @IsInt()
  @Min(0)
  correctCount!: number;

  @IsInt()
  @Min(0)
  totalQuestions!: number;

  @IsOptional()
  @IsObject()
  essayAnswers?: Record<string, string>;
}

export class PrivateCommentDto {
  @IsString()
  @IsNotEmpty()
  studentUsername!: string;

  @IsString()
  @IsNotEmpty()
  message!: string;
}

export class AddClassCommentDto {
  @IsString()
  @IsNotEmpty({ message: 'Komentar tidak boleh kosong.' })
  message!: string;
}
