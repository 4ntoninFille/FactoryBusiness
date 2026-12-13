import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Logo } from '@/components/factory/logo';
import { SignInForm } from './sign-in-form';

export const metadata: Metadata = { title: 'Connexion' };

export default function SignInPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="flex w-full max-w-[380px] flex-col gap-5">
        <Logo size={44} />
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em]">Content de te revoir</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Connecte-toi pour piloter tes boutiques.
          </p>
        </div>
        <Suspense>
          <SignInForm />
        </Suspense>
      </div>
    </main>
  );
}
