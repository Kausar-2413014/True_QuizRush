import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
import { formatBanUntilIndonesian } from '../moderation/moderation.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        process.env.JWT_SECRET ||
        'your-super-secret-jwt-key-change-in-production',
    });
  }

  async validate(payload: { username: string; role: string; name: string }) {
    const user = await this.prisma.user.findUnique({
      where: { username: payload.username },
      select: {
        username: true,
        role: true,
        name: true,
        isBanned: true,
        banReason: true,
        bannedUntil: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Sesi tidak valid atau akun telah dihapus.');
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

    return {
      username: user.username,
      role: user.role,
      name: user.name,
    };
  }
}
