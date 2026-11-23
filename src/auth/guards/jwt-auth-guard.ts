import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const authHeader: string | undefined = req.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException({ message: 'Пользователь не авторизован' });
    }

    const [scheme, token] = authHeader.split(' ');
    if (!/^Bearer$/i.test(scheme ?? '') || !token) {
      throw new UnauthorizedException({ message: 'Пользователь не авторизован' });
    }

    try {
      req.user = this.jwtService.verify(token);
    } catch (e) {
      // полезно для отладки: истёк токен или подпись не та
      console.warn('[JwtAuthGuard] verify failed:', (e as Error).message);
      throw new UnauthorizedException({ message: 'Пользователь не авторизован' });
    }

    return true;
  }
}