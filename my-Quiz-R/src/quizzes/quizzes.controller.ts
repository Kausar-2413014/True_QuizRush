import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as fs from 'fs';
import { diskStorage } from 'multer';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ModerationService } from '../moderation/moderation.service';
import {
  CreateQuizDto,
  ImportQuestionsDto,
  UpdateQuizDto,
} from './dto/quiz.dto';
import { AuthUserPayload, QuizzesService } from './quizzes.service';

const ALLOWED_QUESTION_IMAGE_MIME = /^image\/(png|jpe?g|webp|gif)$/i;
const ALLOWED_QUESTION_IMAGE_EXT = /\.(png|jpe?g|webp|gif)$/i;
const ALLOWED_BANNER_IMAGE_MIME = /^image\/(png|jpe?g|webp)$/i;
const ALLOWED_BANNER_IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

const bannerImageUploadOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      const dir = path.join(process.cwd(), 'uploads', 'quiz-banners');
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext =
        path.extname(file.originalname || '.png').toLowerCase() || '.png';
      const safeExt = ALLOWED_BANNER_IMAGE_EXT.test(ext) ? ext : '.png';
      const safeName = `qban-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}${safeExt}`;
      cb(null, safeName);
    },
  }),
  limits: {
    fileSize: 3 * 1024 * 1024, // 3 MB per gambar banner quiz
  },
  fileFilter: (
    _req: unknown,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (
      !ALLOWED_BANNER_IMAGE_MIME.test(file.mimetype || '') &&
      !ALLOWED_BANNER_IMAGE_EXT.test(file.originalname || '')
    ) {
      cb(
        new BadRequestException(
          'Hanya file gambar PNG, JPG, JPEG, atau WEBP yang diizinkan untuk banner quiz.',
        ),
        false,
      );
      return;
    }
    cb(null, true);
  },
};

const questionImageUploadOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      const dir = path.join(process.cwd(), 'uploads', 'quiz-questions');
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext =
        path.extname(file.originalname || '.png').toLowerCase() || '.png';
      const safeExt = ALLOWED_QUESTION_IMAGE_EXT.test(ext) ? ext : '.png';
      const safeName = `qimg-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}${safeExt}`;
      cb(null, safeName);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per gambar soal
  },
  fileFilter: (
    _req: unknown,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (
      !ALLOWED_QUESTION_IMAGE_MIME.test(file.mimetype || '') &&
      !ALLOWED_QUESTION_IMAGE_EXT.test(file.originalname || '')
    ) {
      cb(
        new BadRequestException(
          'Hanya file gambar (PNG, JPG, JPEG, WEBP, GIF) yang diizinkan untuk gambar soal.',
        ),
        false,
      );
      return;
    }
    cb(null, true);
  },
};

@Controller('quizzes')
export class QuizzesController {
  constructor(
    private readonly quizzesService: QuizzesService,
    private readonly moderationService: ModerationService,
  ) {}

  @Get()
  async findAll(
    @Query('code') code?: string,
    @Query('author') author?: string,
    @Query('schoolLevel') schoolLevel?: string,
    @Query('mode') mode?: string,
    @Query('search') search?: string,
  ) {
    if (code?.trim()) {
      return this.quizzesService.findByCode(code);
    }
    return this.quizzesService.findAll({
      author,
      schoolLevel,
      mode,
      search,
    });
  }

  @Get('code/:code')
  async findByCode(@Param('code') code: string) {
    return this.quizzesService.findByCode(code);
  }

  @Get(':id/export')
  async exportQuiz(@Param('id') id: string) {
    return this.quizzesService.exportQuiz(id);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.quizzesService.findById(id);
  }

  @Post('banner/upload')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', bannerImageUploadOptions))
  async uploadBannerImage(
    @Request() req: { user: AuthUserPayload },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('File gambar banner wajib dipilih.');
    }

    await this.moderationService.assertCleanOrPenalize({
      username: req.user.username,
      files: [file],
    });

    return {
      bannerUrl: `/uploads/quiz-banners/${file.filename}`,
      fileName: file.originalname,
      size: file.size,
    };
  }

  @Post('question-image/upload')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', questionImageUploadOptions))
  async uploadQuestionImage(
    @Request() req: { user: AuthUserPayload },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('File gambar soal wajib dipilih.');
    }

    await this.moderationService.assertCleanOrPenalize({
      username: req.user.username,
      files: [file],
    });

    return {
      imageUrl: `/uploads/quiz-questions/${file.filename}`,
      fileName: file.originalname,
      size: file.size,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Body() createQuizDto: CreateQuizDto,
    @Request() req: { user: AuthUserPayload },
  ) {
    return this.quizzesService.create(createQuizDto, req.user);
  }

  @Post(':id/import')
  @UseGuards(JwtAuthGuard)
  async importQuestions(
    @Param('id') id: string,
    @Body() dto: ImportQuestionsDto,
    @Request() req: { user: AuthUserPayload },
  ) {
    return this.quizzesService.importQuestions(id, dto, req.user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updateQuizDto: UpdateQuizDto,
    @Request() req: { user: AuthUserPayload },
  ) {
    return this.quizzesService.update(id, updateQuizDto, req.user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(
    @Param('id') id: string,
    @Request() req: { user: AuthUserPayload },
  ) {
    return this.quizzesService.delete(id, req.user);
  }
}
