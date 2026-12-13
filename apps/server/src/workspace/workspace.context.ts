import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

/** Workspace actif de la requête, vérifié par `WorkspaceGuard`. */
export interface WorkspaceContext {
  workspaceId: string;
  timezone: string;
  userId: string;
  role: string;
}

export const WORKSPACE_KEY = 'factoryWorkspace';

/**
 * Injecte le workspace courant dans un handler. Toute requête métier passe par là :
 * c'est ce qui garantit le `workspace_id` sur chaque lecture et écriture.
 */
export const CurrentWorkspace = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): WorkspaceContext => {
    const request = ctx.switchToHttp().getRequest<Record<string, unknown>>();
    const workspace = request[WORKSPACE_KEY] as WorkspaceContext | undefined;
    if (!workspace) throw new Error('WorkspaceGuard manquant sur ce handler');
    return workspace;
  },
);
