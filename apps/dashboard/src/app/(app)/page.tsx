import { LayoutGrid } from 'lucide-react';
import type { Metadata } from 'next';
import { ComingSoon } from '@/components/factory/coming-soon';

export const metadata: Metadata = { title: 'Portefeuille' };

export default function Page() {
  return (
    <ComingSoon
      icon={LayoutGrid}
      title="Portefeuille"
      description="Tes boutiques, leur chiffre d'affaires et ce qui attend ta décision."
    />
  );
}
