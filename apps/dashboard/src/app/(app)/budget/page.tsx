import { Wallet } from 'lucide-react';
import type { Metadata } from 'next';
import { ComingSoon } from '@/components/factory/coming-soon';

export const metadata: Metadata = { title: 'Budget et dépenses' };

export default function Page() {
  return (
    <ComingSoon
      icon={Wallet}
      title="Budget et dépenses"
      description="Plafonds par boutique et par jour, et les dépenses à valider au-delà du seuil."
    />
  );
}
