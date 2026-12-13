import { ShoppingBag } from 'lucide-react';
import type { Metadata } from 'next';
import { ComingSoon } from '@/components/factory/coming-soon';

export const metadata: Metadata = { title: 'Commandes' };

export default function Page() {
  return (
    <ComingSoon
      icon={ShoppingBag}
      title="Commandes"
      description="Les commandes de toutes tes boutiques, et celles qui ont besoin de toi."
    />
  );
}
