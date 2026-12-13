import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@mobility-nexus/types';
import * as crypto from 'crypto';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const { user } = request;

    // Allow trusted server-to-server calls authenticated via configured ADMIN_SECRET_KEY
    const configuredSecret = (
      process.env.ADMIN_SECRET_KEY ||
      process.env.JWT_SECRET ||
      ''
    ).trim();
    const adminKeyHeader = request.headers?.['x-admin-key'];
    if (configuredSecret.length >= 16 && adminKeyHeader) {
      const a = Buffer.from(String(adminKeyHeader).trim(), 'utf8');
      const b = Buffer.from(configuredSecret, 'utf8');
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        return true;
      }
    }

    if (!user) {
      if (process.env.NODE_ENV === 'production') {
        throw new UnauthorizedException(
          'Yetkilendirme gerekiyor: Bu işlem için geçerli oturum gereklidir.',
        );
      }
      return true;
    }

    const hasRole = requiredRoles.some((role) => user.role === role);
    if (!hasRole) {
      throw new ForbiddenException(
        `Erişim reddedildi: Bu işlem için yetkili rol gerekiyor (${requiredRoles.join(', ')})`,
      );
    }

    return true;
  }
}
