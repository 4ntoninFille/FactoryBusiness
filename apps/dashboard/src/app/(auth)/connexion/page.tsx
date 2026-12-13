import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthScreen } from '../auth-layout';
import { SignInForm } from './sign-in-form';

export const metadata: Metadata = { title: 'Connexion' };

export default function SignInPage() {
  return (
    <AuthScreen title="Content de te revoir" subtitle="Connecte-toi pour piloter tes boutiques.">
      <Suspense>
        <SignInForm />
      </Suspense>
    </AuthScreen>
  );
}
