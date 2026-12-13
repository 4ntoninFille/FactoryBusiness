import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BusinessView } from '@/components/business/business-view';

export const metadata: Metadata = { title: 'Boutique' };

export default async function BusinessPage({ params }: PageProps<'/boutiques/[id]'>) {
  const { id } = await params;
  return (
    <Suspense>
      <BusinessView id={id} />
    </Suspense>
  );
}
