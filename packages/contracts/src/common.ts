import { z } from 'zod';

/** Montant en centimes avec sa devise ISO 4217 : jamais de flottant pour l'argent. */
export const money = z.object({
  cents: z.number().int(),
  currency: z.string().length(3),
});
export type Money = z.infer<typeof money>;

/** Les dates voyagent en ISO 8601 dans le JSON. */
export const isoDate = z.iso.datetime({ offset: true });

export const uuid = z.uuid();

export const idParams = z.object({ id: uuid });
export type IdParams = z.infer<typeof idParams>;

/** Corps d'erreur renvoyé par l'API. */
export const apiError = z.object({
  statusCode: z.number().int(),
  message: z.string(),
  issues: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
});
export type ApiError = z.infer<typeof apiError>;
