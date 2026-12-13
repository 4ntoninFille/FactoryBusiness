'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

interface Header {
  section: string;
  heading: string;
}

const Ctx = createContext<{ header: Header | null; setHeader: (h: Header | null) => void } | null>(
  null,
);

export function PageHeaderProvider({ children }: { children: ReactNode }) {
  const [header, setHeader] = useState<Header | null>(null);
  return <Ctx.Provider value={{ header, setHeader }}>{children}</Ctx.Provider>;
}

export const usePageHeaderValue = () => useContext(Ctx)?.header ?? null;

/** Fil d'Ariane de la barre du haut ("Portefeuille / minimoi3d.com"). */
export function usePageHeader(section: string, heading: string | undefined) {
  const ctx = useContext(Ctx);
  const setHeader = ctx?.setHeader;
  useEffect(() => {
    if (!setHeader || !heading) return;
    setHeader({ section, heading });
    return () => setHeader(null);
  }, [setHeader, section, heading]);
}
