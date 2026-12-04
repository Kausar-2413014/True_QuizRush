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
import { SignUpDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(identifier: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ username: identifier }, { email: identifier }],
      },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Username atau Password salah!');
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
    const existingUser = await this.prisma.user.findUnique({
      where: { username: signUpDto.username },
    });

    if (existingUser) {
      throw new BadRequestException('Username sudah digunakan!');
    }

    if (signUpDto.email) {
      const existingEmail = await this.prisma.user.findUnique({
        where: { email: signUpDto.email },
      });
      if (existingEmail) {
        throw new BadRequestException('Email sudah digunakan!');
      }
    }

    const hashedPassword = await bcrypt.hash(signUpDto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        username: signUpDto.username,
        password: hashedPassword,
        name: signUpDto.name,
        email: signUpDto.email ?? null,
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

  async forgotPassword(identifier: string) {
    const foundUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ username: identifier }, { email: identifier }],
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
