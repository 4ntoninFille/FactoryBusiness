'use client';

import { Bell, Pause, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { activeNav, NAV } from '@/lib/nav';
import { useWorkspaceSummary } from '@/lib/queries';
import { useCommandPalette } from './command-palette';
import { usePageHeaderValue } from './page-header';

export function Topbar() {
  const pathname = usePathname();
  const header = usePageHeaderValue();
  const palette = useCommandPalette();
  const summary = useWorkspaceSummary();
  const nav = activeNav(pathname);
  const group = NAV.find((g) => g.items.some((i) => i.id === nav?.id));
  const section = header?.section ?? group?.label ?? '';
  const heading = header?.heading ?? nav?.label ?? '';
  const unread = summary.data?.unreadNotifications ?? 0;

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-4 md:px-8">
      <SidebarTrigger className="md:hidden" />
      <nav aria-label="Fil d'Ariane" className="flex min-w-0 flex-1 items-center gap-2 text-sm">
        <span className="text-muted-foreground">{section}</span>
        <span className="text-[#d4d4d4]" aria-hidden>
          /
        </span>
        <span className="truncate font-semibold">{heading}</span>
      </nav>
      <button
        type="button"
        onClick={palette?.open}
        className="hidden h-9 w-60 items-center gap-2 rounded-full border border-input px-3 text-[13px] text-muted-foreground transition-colors hover:bg-accent sm:flex"
      >
        <Search className="size-4" strokeWidth={1.75} aria-hidden />
        Rechercher
        <Kbd className="ml-auto font-mono">⌘K</Kbd>
      </button>
      <Link
        href="/notifications"
        aria-label={unread > 0 ? `Notifications, ${unread} non lues` : 'Notifications'}
        className="relative flex size-9 items-center justify-center rounded-full border border-input text-foreground transition-colors hover:bg-accent"
      >
        <Bell className="size-[18px]" strokeWidth={1.75} aria-hidden />
        {unread > 0 && (
          <span className="absolute top-[7px] right-2 size-[9px] rounded-full border-2 border-background bg-illu-coral" />
        )}
      </Link>
      <Tooltip>
        <TooltipTrigger render={<span tabIndex={0} className="rounded-full" />}>
          <Button variant="danger" size="sm" disabled className="pointer-events-none">
            <Pause strokeWidth={1.75} />
            <span className="hidden lg:inline">Tout mettre en pause</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Arrêt d&apos;urgence : arrive avec le kill switch (pub et sites coupés d&apos;un coup).
        </TooltipContent>
      </Tooltip>
    </header>
  );
}
