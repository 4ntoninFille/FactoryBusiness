import { MessageCircle } from 'lucide-react';
import type { Metadata } from 'next';
import { ComingSoon } from '@/components/factory/coming-soon';

export const metadata: Metadata = { title: 'Lancer une idée' };

export default function Page() {
  return (
    <ComingSoon
      icon={MessageCircle}
      title="Lancer une idée"
      description="Tu décriras une idée de boutique ; l'agent la construit, du site au premier visuel."
    />
  );
}
