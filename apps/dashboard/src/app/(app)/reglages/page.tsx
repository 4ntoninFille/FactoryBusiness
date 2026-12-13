import { KeyRound } from 'lucide-react';
import type { Metadata } from 'next';
import { ComingSoon } from '@/components/factory/coming-soon';

export const metadata: Metadata = { title: 'Fournisseurs et clés' };

export default function Page() {
  return (
    <ComingSoon
      icon={KeyRound}
      title="Fournisseurs et clés"
      description="Choix des fournisseurs (IA, paiement, fabrication…) et clés API chiffrées du workspace."
    />
  );
}
