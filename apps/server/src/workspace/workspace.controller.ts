import type { AuthProviders, Me, WorkspaceSummary } from '@factory/contracts';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import type { Env } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CurrentWorkspace, type WorkspaceContext } from './workspace.context.js';
import { WorkspaceGuard } from './workspace.guard.js';

@Controller()
export class WorkspaceController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** Méthodes de connexion proposées par cette instance (public). */
  @Get('meta/auth-providers')
  @AllowAnonymous()
  authProviders(): AuthProviders {
    return {
      emailPassword: true,
      github: Boolean(this.config.get('GITHUB_CLIENT_ID', { infer: true })),
    };
  }

  @Get('me')
  @UseGuards(WorkspaceGuard)
  async me(@CurrentWorkspace() ws: WorkspaceContext): Promise<Me> {
    const [user, workspace] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({ where: { id: ws.userId } }),
      this.prisma.workspace.findUniqueOrThrow({ where: { id: ws.workspaceId } }),
    ]);
    return {
      user: { id: user.id, name: user.name, email: user.email, image: user.image },
      workspace: { id: workspace.id, name: workspace.name, slug: workspace.slug },
      role: ws.role,
    };
  }

  @Get('workspace/summary')
  @UseGuards(WorkspaceGuard)
  async summary(@CurrentWorkspace() { workspaceId }: WorkspaceContext): Promise<WorkspaceSummary> {
    const [openSiteChanges, ordersNeedingAttention, pendingExpenses, unreadNotifications] =
      await Promise.all([
        this.prisma.siteChange.count({ where: { workspaceId, status: 'OPEN' } }),
        this.prisma.order.count({ where: { workspaceId, status: 'NEEDS_ATTENTION' } }),
        this.prisma.expense.count({ where: { workspaceId, status: 'PENDING_APPROVAL' } }),
        this.prisma.notification.count({ where: { workspaceId, readAt: null } }),
      ]);
    return { openSiteChanges, ordersNeedingAttention, pendingExpenses, unreadNotifications };
  }
}
