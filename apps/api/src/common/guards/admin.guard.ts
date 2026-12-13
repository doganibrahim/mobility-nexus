import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const adminKeyHeader = request.headers['x-admin-key'];
    const user = request.user;

    const configuredSecret = (
      this.config.get<string>('ADMIN_SECRET_KEY') ||
      this.config.get<string>('JWT_SECRET') ||
      ''
    ).trim();

    const configuredEmails = (
      this.config.get<string>('ADMIN_EMAILS') ||
      'info@erasmusmobility.com'
    )
      .toLowerCase()
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean);

    // 1. Check secret key header (constant-time, requires explicitly configured secret >= 16 chars)
    if (configuredSecret.length >= 16 && adminKeyHeader) {
      const provided = String(adminKeyHeader).trim();
      const a = Buffer.from(provided, 'utf8');
      const b = Buffer.from(configuredSecret, 'utf8');
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        return true;
      }
    }

    // 2. Check user role if authenticated via JWT or session
    if (user && (user.role === 'SUPER_ADMIN' || user.role === 'PLATFORM_ADMIN' || user.role === 'ADMIN')) {
      return true;
    }

    // 3. Check verified admin email from authenticated user token only (never from raw headers)
    if (user?.email && configuredEmails.includes(String(user.email).toLowerCase().trim())) {
      return true;
    }

    throw new ForbiddenException(
      'Erişim reddedildi: Bu işlem için platform yöneticisi (Admin) yetkisi gereklidir.',
    );
  }
}
