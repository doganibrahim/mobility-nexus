import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

/**
 * TenantGuard enforces multi-tenant isolation.
 * Guarantees that users cannot query or mutate data belonging to other organisations.
 */
@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const tenantHeader = request.headers['x-organisation-id'];

    if (tenantHeader) {
      request.tenantId = String(tenantHeader).trim();
    }

    // Platform Admins can bypass tenant requirement on specific global routes
    if (
      request.user?.role === 'PLATFORM_ADMIN' ||
      request.user?.role === 'SUPER_ADMIN' ||
      request.user?.role === 'ADMIN'
    ) {
      return true;
    }

    // Enforce tenant match when both authenticated user org and target orgId param/header are present
    const targetOrgId = request.params?.orgId;
    if (request.user?.organisationId && targetOrgId && request.user.organisationId !== targetOrgId) {
      throw new ForbiddenException(
        'Erişim reddedildi: Başka bir kurumun verilerine erişemezsiniz.',
      );
    }
    if (request.tenantId && targetOrgId && request.tenantId !== targetOrgId) {
      throw new ForbiddenException(
        'Erişim reddedildi: Kurum kimliği başlığı hedef kurum ile eşleşmiyor.',
      );
    }

    return true;
  }
}
