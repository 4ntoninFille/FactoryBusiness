'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { authClient } from '@/lib/auth-client';

const MIN_PASSWORD = 10;

/** Inscription : le serveur crée le workspace du compte et ouvre la session dessus. */
export function SignUpForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get('password'));
    if (password.length < MIN_PASSWORD) {
      setError(`Le mot de passe doit faire au moins ${MIN_PASSWORD} caractères.`);
      return;
    }
    setPending(true);
    setError(null);
    const { error: failure } = await authClient.signUp.email({
      name: String(data.get('name')).trim(),
      email: String(data.get('email')).trim(),
      password,
    });
    if (failure) {
      setPending(false);
      setError(
        failure.code === 'USER_ALREADY_EXISTS' ||
          failure.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL'
          ? 'Un compte existe déjà avec cet e-mail.'
          : (failure.message ?? 'Inscription impossible, réessaie.'),
      );
      return;
    }
    router.replace('/');
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup className="gap-5">
        <Field>
          <FieldLabel htmlFor="name" className="text-[13px] font-medium">
            Prénom
          </FieldLabel>
          <Input id="name" name="name" autoComplete="given-name" required className="h-[42px]" />
        </Field>
        <Field>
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
            autoComplete="new-password"
            minLength={MIN_PASSWORD}
            required
            className="h-[42px]"
          />
          {error ? (
            <FieldError>{error}</FieldError>
          ) : (
            <FieldDescription>Au moins {MIN_PASSWORD} caractères.</FieldDescription>
          )}
        </Field>
        <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>
          {pending && <Spinner />}
          {pending ? 'Création…' : 'Créer mon workspace'}
        </Button>
        <p className="text-center text-[13px] text-muted-foreground">
          Déjà un compte ?{' '}
          <Link href="/connexion" className="font-medium underline-offset-4 hover:underline">
            Se connecter
          </Link>
        </p>
      </FieldGroup>
    </form>
  );
}
