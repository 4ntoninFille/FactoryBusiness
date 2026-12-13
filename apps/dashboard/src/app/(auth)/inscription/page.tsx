import type { Metadata } from 'next';
import { AuthScreen } from '../auth-layout';
import { SignUpForm } from './sign-up-form';

export const metadata: Metadata = { title: 'Créer un workspace' };

export default function SignUpPage() {
  return (
    <AuthScreen
      title="Crée ton workspace"
      subtitle="Un compte, un workspace : tes boutiques, tes fournisseurs, tes clés."
    >
      <SignUpForm />
    </AuthScreen>
  );
}
