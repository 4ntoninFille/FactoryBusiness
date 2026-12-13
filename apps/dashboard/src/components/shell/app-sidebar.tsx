'use client';

import { ChevronsUpDown, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/factory/logo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { authClient } from '@/lib/auth-client';
import { activeNav, NAV } from '@/lib/nav';
import { useMe, useWorkspaceSummary } from '@/lib/queries';

const ROLE_LABELS: Record<string, string> = {
  owner: 'opérateur',
  admin: 'admin',
  member: 'membre',
};

export function AppSidebar() {
  const pathname = usePathname();
  const active = activeNav(pathname);
  const summary = useWorkspaceSummary();
  const me = useMe();
  const router = useRouter();

  const signOut = async () => {
    await authClient.signOut();
    router.replace('/connexion');
  };

  return (
    <Sidebar collapsible="offcanvas" className="border-r border-sidebar-border">
      <SidebarHeader className="px-5 pt-[18px] pb-2">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-base font-bold tracking-[-0.01em] text-foreground no-underline"
        >
          <Logo size={26} />
          Atelier
        </Link>
      </SidebarHeader>
      <SidebarContent className="gap-0 px-1.5">
        {NAV.map((group) => (
          <SidebarGroup key={group.label} className="py-1">
            <SidebarGroupLabel className="h-7 px-2.5 text-xs font-normal text-muted-foreground">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
              {group.items.map((item) => {
                const count = summary.data && item.badge ? item.badge(summary.data) : 0;
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={active?.id === item.id}
                      render={<Link href={item.href} />}
                      className="h-9 gap-2.5 rounded-[10px] px-2.5 text-sm text-foreground [&_svg]:size-[18px]"
                    >
                      <item.icon strokeWidth={1.75} aria-hidden />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                    {count > 0 && (
                      <SidebarMenuBadge className="top-2! right-2 h-5 rounded-full border border-input bg-background px-2 font-mono text-xs font-normal">
                        {count}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="p-3">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-full items-center gap-2.5 rounded-xl border border-sidebar-border bg-background p-2.5 text-left outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50">
            <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {(me.data?.user.name ?? '·').charAt(0).toUpperCase()}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13px] font-semibold">
                {me.data?.workspace.name ?? 'Workspace'}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {me.data
                  ? `${me.data.user.name} · ${ROLE_LABELS[me.data.role] ?? me.data.role}`
                  : ' '}
              </span>
            </span>
            <ChevronsUpDown
              className="size-4 text-muted-foreground"
              strokeWidth={1.75}
              aria-hidden
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-(--anchor-width) min-w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="truncate">{me.data?.user.email}</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut}>
              <LogOut strokeWidth={1.75} />
              Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
