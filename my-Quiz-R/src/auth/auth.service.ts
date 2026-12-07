import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { SignUpDto, UpdateProfileDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(identifier: string, password: string) {
    const cleanIdentifier = identifier.trim();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { username: { equals: cleanIdentifier, mode: 'insensitive' } },
          { email: { equals: cleanIdentifier, mode: 'insensitive' } },
        ],
      },
    });

    const isBcryptHash = /^\$2[aby]\$\d{2}\$/.test(user?.password || '');
    const passwordValid = user
      ? isBcryptHash
        ? await bcrypt.compare(password, user.password)
        : password === user.password
      : false;

    if (!user || !passwordValid) {
      throw new UnauthorizedException('Username atau Password salah!');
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
      },
    };
  }

  async signup(signUpDto: SignUpDto) {
    const cleanUsername = signUpDto.username.trim();
    const cleanEmail = signUpDto.email?.trim() || null;

    const existingUser = await this.prisma.user.findFirst({
      where: { username: { equals: cleanUsername, mode: 'insensitive' } },
    });

    if (existingUser) {
      throw new BadRequestException('Username sudah digunakan!');
    }

    if (cleanEmail) {
      const existingEmail = await this.prisma.user.findFirst({
        where: { email: { equals: cleanEmail, mode: 'insensitive' } },
      });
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

  async getCurrentUser(username: string) {
    return this.prisma.user.findUnique({
      where: { username },
      select: {
        name: true,
        username: true,
        role: true,
        schoolLevel: true,
        coins: true,
      },
    });
  }

  async updateProfile(username: string, dto: UpdateProfileDto) {
    const existing = await this.prisma.user.findUnique({
      where: { username },
      select: { username: true },
    });

    if (!existing) {
      throw new NotFoundException('Akun tidak ditemukan');
    }

    const updatedUser = await this.prisma.user.update({
      where: { username },
      data: {
        name: dto.name.trim(),
        schoolLevel: dto.schoolLevel,
      },
      select: {
        name: true,
        username: true,
        role: true,
        schoolLevel: true,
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
    const foundUser = await this.prisma.user.findFirst({
      where: {
        OR: [
          { username: { equals: cleanIdentifier, mode: 'insensitive' } },
          { email: { equals: cleanIdentifier, mode: 'insensitive' } },
        ],
      },
    });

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
