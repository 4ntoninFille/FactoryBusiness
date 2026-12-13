import { Bell } from 'lucide-react';
import type { Metadata } from 'next';
import { ComingSoon } from '@/components/factory/coming-soon';

export const metadata: Metadata = { title: 'Notifications' };

export default function Page() {
  return (
    <ComingSoon
      icon={Bell}
      title="Notifications"
      description="Tout ce que l'agent veut te signaler, au même endroit."
    />
  );
}
