import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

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
      },
    });

    if (!user) {
      throw new UnauthorizedException('Sesi tidak valid atau akun telah dihapus.');
    }

    if (user.isBanned) {
      throw new ForbiddenException(
        user.banReason
          ? `Akun Anda diblokir (Banned): ${user.banReason}`
          : 'Akun Anda sedang diblokir (Banned) oleh Admin Developer.',
      );
    }

    return {
      username: user.username,
      role: user.role,
      name: user.name,
    };
  }
}
