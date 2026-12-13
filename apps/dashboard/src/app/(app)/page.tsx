import type { Metadata } from 'next';
import { PortfolioView } from '@/components/portfolio/portfolio-view';

export const metadata: Metadata = { title: 'Portefeuille' };

export default function PortfolioPage() {
  return <PortfolioView />;
}
