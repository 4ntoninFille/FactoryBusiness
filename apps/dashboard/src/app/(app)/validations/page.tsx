import { GitPullRequest } from 'lucide-react';
import type { Metadata } from 'next';
import { ComingSoon } from '@/components/factory/coming-soon';

export const metadata: Metadata = { title: 'Validations' };

export default function Page() {
  return (
    <ComingSoon
      icon={GitPullRequest}
      title="Validations"
      description="Les évolutions des sites à relire avant mise en ligne : le merge vaut feu vert."
    />
  );
}
