'use client';

import type { ReactNode } from 'react';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from './app-sidebar';
import { CommandPaletteProvider } from './command-palette';
import { PageHeaderProvider } from './page-header';
import { Topbar } from './topbar';

/** Coque commune : sidebar, barre du haut, palette ⌘K. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <PageHeaderProvider>
      <CommandPaletteProvider>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset className="min-w-0">
            <Topbar />
            <div className="flex-1 px-4 py-7 md:px-10">{children}</div>
          </SidebarInset>
        </SidebarProvider>
      </CommandPaletteProvider>
    </PageHeaderProvider>
  );
}
