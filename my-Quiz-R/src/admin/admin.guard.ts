import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{
      user?: { username?: string; role?: string };
    }>();

    if (req.user?.role !== 'Admin') {
      throw new ForbiddenException(
        'Akses ditolak. Fitur ini khusus untuk Admin Developer QuizRush.',
      );
    }

    return true;
  }
}
