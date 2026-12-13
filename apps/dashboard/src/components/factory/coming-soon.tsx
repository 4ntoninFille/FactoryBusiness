import type { LucideIcon } from 'lucide-react';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { IconTile } from './icon-tile';

/** Écran prévu mais pas encore construit : on le dit franchement, sans fausse donnée. */
export function ComingSoon({
  icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <Empty className="min-h-[420px] rounded-[14px] border border-dashed border-[#d4d4d4]">
      <EmptyHeader>
        <EmptyMedia>
          <IconTile icon={icon} size="lg" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
