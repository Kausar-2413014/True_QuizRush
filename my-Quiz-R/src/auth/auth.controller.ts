import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as fs from 'fs';
import { diskStorage } from 'multer';
import * as path from 'path';
import { AuthService } from './auth.service';
import { ModerationService } from '../moderation/moderation.service';
import {
  ForgotPasswordDto,
  LoginDto,
  ResetPasswordDto,
  SignUpDto,
  UpdateAvatarDto,
  UpdateProfileDto,
} from './dto/auth.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

const ALLOWED_AVATAR_MIME = /^image\/(png|jpe?g|webp|gif)$/i;
const ALLOWED_AVATAR_EXT = /\.(png|jpe?g|webp|gif)$/i;

const avatarUploadOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      const dir = path.join(process.cwd(), 'uploads', 'avatars');
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '.png').toLowerCase() || '.png';
      const safeExt = ALLOWED_AVATAR_EXT.test(ext) ? ext : '.png';
      const safeName = `avatar-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}${safeExt}`;
      cb(null, safeName);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (
    _req: unknown,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (
      !ALLOWED_AVATAR_MIME.test(file.mimetype || '') &&
      !ALLOWED_AVATAR_EXT.test(file.originalname || '')
    ) {
      cb(
        new BadRequestException(
          'Hanya file gambar (PNG, JPG, JPEG, WEBP, GIF) yang diizinkan untuk foto profil.',
        ),
        false,
      );
      return;
    }
    cb(null, true);
  },
};

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly moderationService: ModerationService,
  ) {}

  @Post('login')
  async login(@Body() body: LoginDto) {
    return this.authService.login(body.identifier, body.password);
  }

  @Post('signup')
  async signup(@Body() body: SignUpDto) {
    return this.authService.signup(body);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getCurrentUser(@Request() req: { user: { username: string } }) {
    return this.authService.getCurrentUser(req.user.username);
  }

  @Get('developers')
  async getDevelopers() {
    return this.authService.getDeveloperProfiles();
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Request() req: { user: { username: string } },
    @Body() body: UpdateProfileDto,
  ) {
    return this.authService.updateProfile(req.user.username, body);
  }

  @Patch('avatar')
  @UseGuards(JwtAuthGuard)
  async updateAvatar(
    @Request() req: { user: { username: string } },
    @Body() body: UpdateAvatarDto,
  ) {
    return this.authService.updateAvatar(req.user.username, body.avatarUrl ?? null);
  }

  @Post('avatar/upload')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', avatarUploadOptions))
  async uploadAvatar(
    @Request() req: { user: { username: string } },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('File gambar foto profil wajib dipilih.');
    }
    await this.moderationService.assertCleanOrPenalize({
      username: req.user.username,
      files: [file],
    });
    return this.authService.updateAvatar(
      req.user.username,
      `/uploads/avatars/${file.filename}`,
    );
  }

  @Post('forgot-password')
  async forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.authService.forgotPassword(body.identifier);
  }

  @Post('reset-password')
  async resetPassword(@Body() body: ResetPasswordDto) {
    return this.authService.resetPassword(body.token, body.newPassword);
  }
}
