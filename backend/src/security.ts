import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma.service';
import { Role } from '@prisma/client';
import { featureForPath, featureRoles } from './features';

export const Public = () => SetMetadata('public', true);
export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
export type Actor = { id: string; role: Role; employeeId: string | null; clientId: string | null; organizationId: string | null };
export function organizationScope(actor:Actor){if(actor.role===Role.ADMIN)return {};if(!actor.organizationId)throw new ForbiddenException('Organization account required');return {organizationId:actor.organizationId};}
export function assertOrganization(actor:Actor, organizationId:string|null|undefined){if(actor.role!==Role.ADMIN&&(!actor.organizationId||actor.organizationId!==organizationId))throw new ForbiddenException('Organization access denied');}
export function createOrganizationId(actor:Actor,requested?:string|null){const id=actor.role===Role.ADMIN?requested:actor.organizationId;if(!id)throw new ForbiddenException('Organization selection required');return id;}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private reflector: Reflector, private jwt: JwtService, private db: PrismaService) {}
  async canActivate(context: ExecutionContext) {
    if (this.reflector.getAllAndOverride<boolean>('public', [context.getHandler(), context.getClass()])) return true;
    const req = context.switchToHttp().getRequest();
    const token = req.cookies?.access_token || req.headers.authorization?.replace(/^Bearer /i, '');
    if (!token) throw new UnauthorizedException();
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; sid: string }>(token);
      const session = await this.db.authSession.findUnique({ where: { id: payload.sid }, include: { user: true } });
      if (!session || session.revokedAt || session.expiresAt < new Date() || !session.user.active || session.userId !== payload.sub) throw new Error('Session expired');
      const timeout = Number(process.env.INACTIVITY_MINUTES || 60) * 60_000;
      if (Date.now() - session.lastActiveAt.getTime() > timeout) throw new Error('Inactive session');
      await this.db.authSession.update({ where: { id: session.id }, data: { lastActiveAt: new Date() } });
      req.actor = { id: session.user.id, role: session.user.role, employeeId: session.user.employeeId, clientId: session.user.clientId, organizationId: session.user.organizationId } satisfies Actor;
      req.sessionId = session.id;
      return true;
    } catch { throw new UnauthorizedException('Session expired or invalid'); }
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector, private db: PrismaService) {}
  async canActivate(context: ExecutionContext) {
    const allowed = this.reflector.getAllAndOverride<Role[]>('roles', [context.getHandler(), context.getClass()]);
    const req=context.switchToHttp().getRequest();
    if(req.originalUrl?.startsWith('/api/v1/auth/'))return true;
    const actor=req.actor as Actor|undefined;
    if (!actor || allowed && !allowed.includes(actor.role)) throw new ForbiddenException();
    const feature=featureForPath(req.originalUrl||'');
    if(feature && actor.role!==Role.ADMIN){
      if(!featureRoles[feature]?.includes(actor.role))throw new ForbiddenException();
      const override=await this.db.featurePermission.findUnique({where:{role_feature:{role:actor.role,feature}}});
      if(override && !override.enabled)throw new ForbiddenException();
    }
    return true;
  }
}

export function assertEmployeeScope(actor: Actor, employeeId: string) {
  if (actor.role === Role.EMPLOYEE && actor.employeeId !== employeeId) throw new ForbiddenException();
}
export function assertUploadedKey(actor: Actor, key: string) {
  if (!key?.startsWith(`${actor.organizationId||'platform'}/${actor.id}/`) || !/^[a-z0-9-]+\/[a-z0-9-]+\/[a-f0-9-]{36}$/.test(key)) {
    throw new ForbiddenException('File must be uploaded by this account');
  }
}
