import type { ReactNode } from 'react';
import { Logo } from '@/components/factory/logo';
import { AuthAside } from './auth-aside';

export function AuthScreen({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-svh">
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="flex w-full max-w-[380px] flex-col gap-5">
          <Logo size={44} />
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.02em]">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>
      <AuthAside />
    </div>
  );
}
