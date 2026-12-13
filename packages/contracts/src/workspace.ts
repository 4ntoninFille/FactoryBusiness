import { z } from 'zod';

export const me = z.object({
  user: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    image: z.string().nullable(),
  }),
  workspace: z.object({ id: z.string(), name: z.string(), slug: z.string() }),
  role: z.string(),
});
export type Me = z.infer<typeof me>;

/** Compteurs de la sidebar et de la barre du haut. */
export const workspaceSummary = z.object({
  openSiteChanges: z.number().int(),
  ordersNeedingAttention: z.number().int(),
  pendingExpenses: z.number().int(),
  unreadNotifications: z.number().int(),
});
export type WorkspaceSummary = z.infer<typeof workspaceSummary>;

/** Méthodes de connexion activées sur cette instance (affichage de l'écran de connexion). */
export const authProviders = z.object({
  emailPassword: z.boolean(),
  github: z.boolean(),
});
export type AuthProviders = z.infer<typeof authProviders>;
