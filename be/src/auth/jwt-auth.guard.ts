import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import type { AuthenticatedRequest, JwtPayload } from './auth.types';

/**
 * Guard untuk memverifikasi JWT pada header `Authorization: Bearer <token>`.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Token otentikasi tidak ditemukan (gunakan Authorization: Bearer <token>)',
      );
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Token otentikasi kosong');
    }

    const secret = process.env.JWT_SECRET ?? 'the-shore-dev-secret';

    try {
      const decoded = jwt.verify(token, secret);
      if (typeof decoded === 'string' || typeof decoded.sub !== 'number') {
        throw new UnauthorizedException('Payload token tidak valid');
      }

      request.user = decoded as unknown as JwtPayload;
      return true;
    } catch {
      throw new UnauthorizedException('Token tidak valid atau sudah kedaluwarsa');
    }
  }
}
