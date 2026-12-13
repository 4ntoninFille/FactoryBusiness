import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { WORKSPACE_KEY, type WorkspaceContext } from './workspace.context.js';

interface AuthedRequest {
  session?: {
    user: { id: string };
    session: { activeOrganizationId?: string | null; activeWorkspaceId?: string | null };
  } | null;
  [WORKSPACE_KEY]?: WorkspaceContext;
}

/**
 * Résout le workspace actif de la session et vérifie que l'utilisateur en est membre.
 * Le garde global de Better Auth a déjà authentifié la requête.
 */
@Injectable()
export class WorkspaceGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const request = ctx.switchToHttp().getRequest<AuthedRequest>();
    const session = request.session;
    if (!session) throw new UnauthorizedException();

    const activeId =
      session.session.activeOrganizationId ?? session.session.activeWorkspaceId ?? null;
    const membership = await this.prisma.membership.findFirst({
      where: { userId: session.user.id, ...(activeId ? { workspaceId: activeId } : {}) },
      orderBy: { createdAt: 'asc' },
      include: { workspace: { select: { id: true, timezone: true } } },
    });
    if (!membership) throw new ForbiddenException('Aucun workspace actif');

    request[WORKSPACE_KEY] = {
      workspaceId: membership.workspace.id,
      timezone: membership.workspace.timezone,
      userId: session.user.id,
      role: membership.role,
    };
    return true;
  }
}
