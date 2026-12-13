const svg = (body: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 80">${body}</svg>`)}`;

/** Exemples de boutiques, purement décoratifs : aucune donnée n'est montrée avant connexion. */
const EXAMPLES = [
  {
    label: 'Cartes postales',
    src: svg(
      '<rect x="14" y="14" width="70" height="48" rx="6" fill="#FFFFFF" stroke="#E5E5E5"/><rect x="62" y="20" width="14" height="16" rx="2" fill="#FF8A65"/><circle cx="84" cy="58" r="15" fill="#FF8A65"/>',
    ),
  },
  {
    label: 'Figurines 3D',
    src: svg(
      '<path d="M55 10l26 15v30L55 70 29 55V25Z" fill="#DCE4FF"/><path d="M55 10l26 15-26 15-26-15Z" fill="#7C9CFF"/>',
    ),
  },
  {
    label: 'Lampes design',
    src: svg(
      '<circle cx="55" cy="34" r="26" fill="#FFE7AE"/><path d="M40 28h30l-6 24H46Z" fill="#FFC24B"/>',
    ),
  },
  {
    label: 'Posters de quartier',
    src: svg(
      '<rect x="30" y="8" width="50" height="64" rx="4" fill="#FFFFFF" stroke="#E5E5E5"/><path d="M36 54l12-16 9 10 6-6 11 12Z" fill="#4CC79A"/>',
    ),
  },
];

export function AuthAside() {
  return (
    <aside className="hidden w-[640px] shrink-0 flex-col justify-center gap-7 border-l border-border bg-sidebar p-16 lg:flex">
      <div className="grid grid-cols-2 gap-4" aria-hidden>
        {EXAMPLES.map((ex) => (
          <div
            key={ex.label}
            className="flex flex-col gap-2.5 rounded-2xl bg-background p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          >
            <div className="flex h-[110px] items-center justify-center rounded-[10px] bg-tile">
              <img src={ex.src} alt="" width={90} height={66} />
            </div>
            <span className="text-[13px] font-semibold">{ex.label}</span>
          </div>
        ))}
      </div>
      <div>
        <p className="text-[22px] font-bold tracking-[-0.02em]">
          Une idée, une boutique, un associé IA.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#525252]">
          L&apos;agent crée et fait tourner tes boutiques. Toi, tu valides ce qui compte.
        </p>
      </div>
    </aside>
  );
}
