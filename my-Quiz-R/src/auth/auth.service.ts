import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { formatBanUntilIndonesian } from '../moderation/moderation.service';
import { SignUpDto, UpdateProfileDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private async findUserCaseInsensitive(
    value: string,
    fields: Array<'username' | 'email'> = ['username', 'email'],
  ) {
    const lower = value.toLowerCase();
    const users = await this.prisma.user.findMany();
    return (
      users.find((u) =>
        fields.some((f) => {
          const fieldVal = u[f];
          return typeof fieldVal === 'string' && fieldVal.toLowerCase() === lower;
        }),
      ) ?? null
    );
  }

  async login(identifier: string, password: string) {
    const cleanIdentifier = identifier.trim();
    const user = await this.findUserCaseInsensitive(cleanIdentifier, [
      'username',
      'email',
    ]);

    const isBcryptHash = /^\$2[aby]\$\d{2}\$/.test(user?.password || '');
    const passwordValid = user
      ? isBcryptHash
        ? await bcrypt.compare(password, user.password)
        : password === user.password
      : false;

    if (!user || !passwordValid) {
      throw new UnauthorizedException('Username atau Password salah!');
    }

    if (user.isBanned) {
      if (user.bannedUntil && new Date() >= user.bannedUntil) {
        await this.prisma.user.update({
          where: { username: user.username },
          data: {
            isBanned: false,
            banReason: null,
            bannedAt: null,
            bannedUntil: null,
          },
        });
      } else {
        const durationNote = user.bannedUntil
          ? ` hingga ${formatBanUntilIndonesian(user.bannedUntil)}`
          : ' secara permanen';
        throw new ForbiddenException(
          user.banReason
            ? `Akun Anda diblokir${durationNote}: ${user.banReason}`
            : `Akun Anda sedang diblokir${durationNote}.`,
        );
      }
    }

    if (!isBcryptHash) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await this.prisma.user.update({
        where: { username: user.username },
        data: { password: hashedPassword },
      });
    }

    const payload = {
      username: user.username,
      role: user.role,
      name: user.name,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        name: user.name,
        username: user.username,
        role: user.role,
        schoolLevel: user.schoolLevel,
        avatarUrl: user.avatarUrl ?? null,
      },
    };
  }

  async signup(signUpDto: SignUpDto) {
    if (signUpDto.role === Role.Admin) {
      throw new ForbiddenException(
        'Akun Admin Developer tidak dapat dibuat melalui registrasi publik.',
      );
    }

    const cleanUsername = signUpDto.username.trim();
    const cleanEmail = signUpDto.email?.trim() || null;

    const existingUser = await this.findUserCaseInsensitive(cleanUsername, [
      'username',
    ]);

    if (existingUser) {
      throw new BadRequestException('Username sudah digunakan!');
    }

    if (cleanEmail) {
      const existingEmail = await this.findUserCaseInsensitive(cleanEmail, [
        'email',
      ]);
      if (existingEmail) {
        throw new BadRequestException('Email sudah digunakan!');
      }
    }

    const hashedPassword = await bcrypt.hash(signUpDto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        username: cleanUsername,
        password: hashedPassword,
        name: signUpDto.name.trim(),
        email: cleanEmail,
        role: signUpDto.role,
        schoolLevel: signUpDto.schoolLevel,
        coins: 0,
      },
    });

    await this.prisma.achievement.create({
      data: {
        username: user.username,
        extraXp: 0,
        claimedChallengeIds: [],
        redeemedItems: [],
      },
    });

    return {
      message: 'Sign Up Berhasil!',
      user: {
        name: user.name,
        username: user.username,
        role: user.role,
      },
    };
  }

  private removeUploadedAvatarIfExists(avatarUrl?: string | null) {
    if (!avatarUrl || !avatarUrl.startsWith('/uploads/avatars/')) return;
    const safeName = path.basename(avatarUrl);
    const fullPath = path.join(process.cwd(), 'uploads', 'avatars', safeName);
    try {
      if (fs.existsSync(fullPath) && fs.lstatSync(fullPath).isFile()) {
        fs.unlinkSync(fullPath);
      }
    } catch {
      // Abaikan jika berkas sudah tidak ada atau terkunci
    }
  }

  private normalizeAvatarUrl(avatarUrl?: string | null): string | null {
    if (!avatarUrl) return null;
    const trimmed = avatarUrl.trim();
    if (!trimmed) return null;
    if (
      trimmed.startsWith('/avatars/') ||
      trimmed.startsWith('/uploads/avatars/')
    ) {
      return trimmed;
    }
    throw new BadRequestException('Format URL avatar tidak valid.');
  }

  async getCurrentUser(username: string) {
    return this.prisma.user.findUnique({
      where: { username },
      select: {
        name: true,
        username: true,
        role: true,
        schoolLevel: true,
        avatarUrl: true,
        coins: true,
      },
    });
  }

  async getDeveloperProfiles() {
    const developers = await this.prisma.user.findMany({
      where: { role: Role.Admin },
      select: {
        username: true,
        name: true,
        role: true,
        avatarUrl: true,
      },
      orderBy: { createdAt: 'asc' },
    });
    return { developers };
  }

  async updateAvatar(username: string, avatarUrl?: string | null) {
    const existing = await this.prisma.user.findUnique({
      where: { username },
      select: { username: true, avatarUrl: true },
    });

    if (!existing) {
      throw new NotFoundException('Akun tidak ditemukan');
    }

    const normalized = this.normalizeAvatarUrl(avatarUrl);
    if (
      existing.avatarUrl &&
      existing.avatarUrl !== normalized &&
      existing.avatarUrl.startsWith('/uploads/avatars/')
    ) {
      this.removeUploadedAvatarIfExists(existing.avatarUrl);
    }

    const updatedUser = await this.prisma.user.update({
      where: { username },
      data: { avatarUrl: normalized },
      select: {
        name: true,
        username: true,
        role: true,
        schoolLevel: true,
        avatarUrl: true,
        coins: true,
      },
    });

    return {
      message: normalized
        ? 'Foto profil berhasil diperbarui!'
        : 'Foto profil dikembalikan ke ikon default.',
      avatarUrl: updatedUser.avatarUrl,
      user: updatedUser,
    };
  }

  async updateProfile(username: string, dto: UpdateProfileDto) {
    const existing = await this.prisma.user.findUnique({
      where: { username },
      select: { username: true, avatarUrl: true },
    });

    if (!existing) {
      throw new NotFoundException('Akun tidak ditemukan');
    }

    const hasAvatarChange = dto.avatarUrl !== undefined;
    const normalizedAvatar = hasAvatarChange
      ? this.normalizeAvatarUrl(dto.avatarUrl)
      : undefined;

    if (
      hasAvatarChange &&
      existing.avatarUrl &&
      existing.avatarUrl !== normalizedAvatar &&
      existing.avatarUrl.startsWith('/uploads/avatars/')
    ) {
      this.removeUploadedAvatarIfExists(existing.avatarUrl);
    }

    const updatedUser = await this.prisma.user.update({
      where: { username },
      data: {
        name: dto.name.trim(),
        schoolLevel: dto.schoolLevel,
        ...(hasAvatarChange ? { avatarUrl: normalizedAvatar } : {}),
      },
      select: {
        name: true,
        username: true,
        role: true,
        schoolLevel: true,
        avatarUrl: true,
        coins: true,
      },
    });

    await this.prisma.$transaction([
      this.prisma.class.updateMany({
        where: { teacherUsername: username },
        data: { teacherName: updatedUser.name },
      }),
      this.prisma.quiz.updateMany({
        where: { authorUsername: username },
        data: { authorName: updatedUser.name },
      }),
      this.prisma.classSubmission.updateMany({
        where: { studentUsername: username },
        data: { studentName: updatedUser.name },
      }),
    ]);

    const access_token = this.jwtService.sign({
      username: updatedUser.username,
      role: updatedUser.role,
      name: updatedUser.name,
    });

    return {
      message: 'Identitas akun berhasil diperbarui!',
      access_token,
      user: updatedUser,
    };
  }

  async forgotPassword(identifier: string) {
    const cleanIdentifier = identifier.trim();
    const foundUser = await this.findUserCaseInsensitive(cleanIdentifier, [
      'username',
      'email',
    ]);

    if (!foundUser) {
      return {
        message: 'Jika akun ditemukan, link reset password telah dikirim',
      };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await this.prisma.passwordResetToken.deleteMany({
      where: { username: foundUser.username },
    });

    await this.prisma.passwordResetToken.create({
      data: {
        username: foundUser.username,
        token: resetToken,
        expiresAt,
      },
    });

    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    const resetUrl = `${appUrl}/Login/ResetPassword?token=${resetToken}`;

    console.log('\n=================================');
    console.log('PASSWORD RESET REQUEST');
    console.log('=================================');
    console.log(`User: ${foundUser.name} (${foundUser.username})`);
    console.log(`Reset Link: ${resetUrl}`);
    console.log(`Expires: ${expiresAt.toLocaleString()}`);
    console.log('=================================\n');

    return {
      message: 'Link reset password telah dikirim. Cek terminal/console untuk link reset.',
      resetUrl: process.env.NODE_ENV !== 'production' ? resetUrl : undefined,
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenRecord = await this.prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!tokenRecord) {
      throw new BadRequestException('Token tidak valid');
    }

    if (Date.now() > tokenRecord.expiresAt.getTime()) {
      await this.prisma.passwordResetToken.delete({
        where: { token },
      });
      throw new BadRequestException('Token sudah expired. Silakan request reset password lagi');
    }

    const user = await this.prisma.user.findUnique({
      where: { username: tokenRecord.username },
    });

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { username: user.username },
        data: { password: hashedPassword },
      }),
      this.prisma.passwordResetToken.delete({
        where: { token },
      }),
    ]);

    return {
      message: 'Password berhasil diubah! Silakan login dengan password baru',
    };
  }
}
