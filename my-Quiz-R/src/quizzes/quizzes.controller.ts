import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  CreateQuizDto,
  ImportQuestionsDto,
  UpdateQuizDto,
} from './dto/quiz.dto';
import { AuthUserPayload, QuizzesService } from './quizzes.service';

@Controller('quizzes')
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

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
