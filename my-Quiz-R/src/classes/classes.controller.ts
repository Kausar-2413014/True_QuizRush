import {
  BadRequestException,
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
  AddClassCommentDto,
  CreateClassDto,
  GradeSubmissionDto,
  JoinClassDto,
  PrivateCommentDto,
  SubmitQuizUlanganDto,
  UpdateClassContentDto,
} from './dto/class.dto';

const BLOCKED_UPLOAD_EXTENSIONS =
  /\.(exe|bat|cmd|com|msi|dll|ps1|sh|vbs|vbe|scr|pif|html|htm|php|jsp|asp|aspx)$/i;

const classUploadStorage = diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(process.cwd(), 'uploads', 'class');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const baseName = path.basename(file.originalname || 'file');
    const safeName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 6)}-${baseName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    cb(null, safeName);
  },
});

const classUploadOptions = {
  storage: classUploadStorage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB per file
    files: 10,
  },
  fileFilter: (
    _req: unknown,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (BLOCKED_UPLOAD_EXTENSIONS.test(file.originalname || '')) {
      cb(
        new BadRequestException(
          `Tipe file "${path.basename(file.originalname)}" tidak diizinkan demi keamanan.`,
        ),
        false,
      );
      return;
    }
    cb(null, true);
  },
};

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
  async getClassDetail(
    @Param('id') id: string,
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.getClassDetail(id, req.user);
  }

  @Post(':id/contents')
  @UseInterceptors(FilesInterceptor('files', 10, classUploadOptions))
  async createContent(
    @Param('id') id: string,
    @Body() body: Record<string, any>,
    @UploadedFiles() files: Express.Multer.File[],
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.createContent(id, body, files || [], req.user);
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
  @UseInterceptors(FilesInterceptor('files', 10, classUploadOptions))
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

  @Post(':id/contents/:contentId/comments')
  async addClassComment(
    @Param('id') id: string,
    @Param('contentId') contentId: string,
    @Body() dto: AddClassCommentDto,
    @Request() req: { user: ClassAuthUser },
  ) {
    return this.classesService.addClassComment(id, contentId, dto, req.user);
  }
}
