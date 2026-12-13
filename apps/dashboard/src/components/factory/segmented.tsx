'use client';

import {
  Tabs,
  TabsHighlight,
  TabsHighlightItem,
  TabsList,
  TabsTab,
} from '@/components/animate-ui/primitives/base/tabs';
import { cn } from '@/lib/utils';

/** Sélecteur à pastille blanche qui glisse (Animate UI Tabs sur Base UI). */
export function Segmented<T extends string>({
  value,
  onValueChange,
  options,
  size = 'md',
  label,
}: {
  value: T;
  onValueChange: (value: T) => void;
  options: { value: T; label: string }[];
  size?: 'sm' | 'md';
  label: string;
}) {
  return (
    <Tabs value={value} onValueChange={(v) => onValueChange(v as T)}>
      <TabsHighlight className="absolute inset-0 z-0 rounded-full bg-background shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
        <TabsList aria-label={label} className="inline-flex rounded-full bg-muted p-[3px]">
          {options.map((option) => (
            <TabsHighlightItem key={option.value} value={option.value}>
              <TabsTab
                value={option.value}
                className={cn(
                  'relative z-10 rounded-full font-medium text-[#525252] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40 data-[selected]:text-foreground',
                  size === 'md' ? 'px-3.5 py-1.5 text-[13px]' : 'px-3 py-[5px] text-xs',
                )}
              >
                {option.label}
              </TabsTab>
            </TabsHighlightItem>
          ))}
        </TabsList>
      </TabsHighlight>
    </Tabs>
  );
}
