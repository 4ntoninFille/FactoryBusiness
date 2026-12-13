'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { authClient } from '@/lib/auth-client';

/** Après connexion, retour à la page demandée (chemin interne uniquement). */
export function safeNext(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/';
}

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    const { error: failure } = await authClient.signIn.email({
      email: String(data.get('email')),
      password: String(data.get('password')),
    });
    if (failure) {
      setPending(false);
      setError(
        failure.status === 401 || failure.code === 'INVALID_EMAIL_OR_PASSWORD'
          ? 'E-mail ou mot de passe incorrect.'
          : (failure.message ?? 'Connexion impossible, réessaie.'),
      );
      return;
    }
    router.replace(safeNext(params.get('suite')));
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup className="gap-5">
        <Field data-invalid={Boolean(error)}>
          <FieldLabel htmlFor="email" className="text-[13px] font-medium">
            E-mail
          </FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="toi@exemple.fr"
            required
            className="h-[42px]"
          />
        </Field>
        <Field data-invalid={Boolean(error)}>
          <FieldLabel htmlFor="password" className="text-[13px] font-medium">
            Mot de passe
          </FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-[42px]"
          />
          {error && <FieldError>{error}</FieldError>}
        </Field>
        <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>
          {pending && <Spinner />}
          {pending ? 'Connexion…' : 'Se connecter'}
        </Button>
      </FieldGroup>
    </form>
  );
}
