'use client';

import { useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/components/ui/command';
import { BusinessIllustration } from '@/components/factory/illustration';
import { NAV_ITEMS } from '@/lib/nav';
import { usePortfolio } from '@/lib/queries';

const Ctx = createContext<{ open: () => void } | null>(null);
export const useCommandPalette = () => useContext(Ctx);

/** Palette ⌘K : aller à un écran ou à une boutique. Raccourcis "G puis lettre". */
export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const portfolio = usePortfolio();
  const pendingG = useRef<number | null>(null);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      router.push(href);
    },
    [router],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest('input, textarea, select, [contenteditable="true"]');
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.toLowerCase() === 'g') {
        pendingG.current = window.setTimeout(() => (pendingG.current = null), 800);
        return;
      }
      if (pendingG.current !== null) {
        window.clearTimeout(pendingG.current);
        pendingG.current = null;
        const item = NAV_ITEMS.find((i) => i.shortcut === `G ${event.key.toUpperCase()}`);
        if (item) go(item.href);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  return (
    <Ctx.Provider value={{ open: () => setOpen(true) }}>
      {children}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Palette de commandes"
        description="Aller à un écran ou à une boutique"
      >
        <Command>
          <CommandInput placeholder="Rechercher un écran, une boutique…" />
          <CommandList>
            <CommandEmpty>Rien ne correspond.</CommandEmpty>
            {portfolio.data && portfolio.data.businesses.length > 0 && (
              <CommandGroup heading="Boutiques">
                {portfolio.data.businesses.map((b) => (
                  <CommandItem
                    key={b.id}
                    value={`${b.name} ${b.tagline ?? ''}`}
                    onSelect={() => go(`/boutiques/${b.id}`)}
                  >
                    <BusinessIllustration svg={b.illustrationSvg} name={b.name} size={24} />
                    <span>{b.name}</span>
                    {b.tagline && <span className="text-muted-foreground">{b.tagline}</span>}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            <CommandGroup heading="Aller à">
              {NAV_ITEMS.map((item) => (
                <CommandItem key={item.id} value={item.label} onSelect={() => go(item.href)}>
                  <item.icon strokeWidth={1.75} />
                  <span>{item.label}</span>
                  {item.shortcut && (
                    <CommandShortcut className="font-mono">{item.shortcut}</CommandShortcut>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </Ctx.Provider>
  );
}
