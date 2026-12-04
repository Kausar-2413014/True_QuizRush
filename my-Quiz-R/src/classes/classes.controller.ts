import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import * as fs from 'fs';
import { diskStorage } from 'multer';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ClassAuthUser, ClassesService } from './classes.service';
import {
  CreateClassDto,
  GradeSubmissionDto,
  JoinClassDto,
  PrivateCommentDto,
  SubmitQuizUlanganDto,
  UpdateClassContentDto,
} from './dto/class.dto';

const classUploadStorage = diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(process.cwd(), 'uploads', 'class');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const safeName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 6)}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    cb(null, safeName);
  },
});

@Controller('classes')
@UseGuards(JwtAuthGuard)
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Get()
  async findAll(@Request() req: { user: ClassAuthUser }) {
    return this.classesService.findAllForUser(req.user.username);
  }

  @Post()
  async createClass(
    @Body() dto: CreateClassDto,
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.createClass(dto, req.user);
  }

  @Post('join')
  async joinClass(
    @Body() dto: JoinClassDto,
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.joinClass(dto.code, req.user);
  }

  @Get(':id')
  async getClassDetail(@Param('id') id: string) {
    return this.classesService.getClassDetail(id);
  }

  @Post(':id/contents')
  @UseInterceptors(
    FilesInterceptor('files', 10, { storage: classUploadStorage }),
  )
  async createContent(
    @Param('id') id: string,
    @Body() body: Record<string, any>,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.classesService.createContent(id, body, files || []);
  }

  @Patch(':id/contents/:contentId')
  async updateContent(
    @Param('id') id: string,
    @Param('contentId') contentId: string,
    @Body() dto: UpdateClassContentDto,
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.updateContent(id, contentId, dto, req.user);
  }

  @Delete(':id/contents/:contentId')
  async deleteContent(
    @Param('id') id: string,
    @Param('contentId') contentId: string,
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.deleteContent(id, contentId, req.user);
  }

  @Post(':id/contents/:contentId/submit')
  @UseInterceptors(
    FilesInterceptor('files', 10, { storage: classUploadStorage }),
  )
  async submitAssignment(
    @Param('id') id: string,
    @Param('contentId') contentId: string,
    @Body() body: Record<string, any>,
    @UploadedFiles() files: Express.Multer.File[],
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.submitAssignment(
      id,
      contentId,
      body,
      files || [],
      req.user,
    );
  }

  @Post(':id/contents/:contentId/unsubmit')
  async unsubmitAssignment(
    @Param('id') id: string,
    @Param('contentId') contentId: string,
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.unsubmitAssignment(id, contentId, req.user);
  }

  @Post(':id/contents/:contentId/submit-quiz')
  async submitQuizUlangan(
    @Param('id') id: string,
    @Param('contentId') contentId: string,
    @Body() dto: SubmitQuizUlanganDto,
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.submitQuizUlangan(id, contentId, dto, req.user);
  }

  @Patch(':id/contents/:contentId/grade')
  async gradeSubmission(
    @Param('id') id: string,
    @Param('contentId') contentId: string,
    @Body() dto: GradeSubmissionDto,
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.gradeSubmission(id, contentId, dto, req.user);
  }

  @Post(':id/contents/:contentId/private-comment')
  async addPrivateComment(
    @Param('id') id: string,
    @Param('contentId') contentId: string,
    @Body() dto: PrivateCommentDto,
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.addPrivateComment(id, contentId, dto, req.user);
  }
}
