/** Après connexion, retour à la page demandée : chemin interne uniquement (pas de redirection ouverte). */
export function safeNext(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
    ? value
    : '/';
}
