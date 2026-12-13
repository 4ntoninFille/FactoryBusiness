import type { Money } from '@factory/contracts';

const LOCALE = 'fr-FR';

/** "7 210 €" sans centimes pour les gros montants, "14,60 €" sinon. */
export function formatMoney(money: Money, options: { signed?: boolean; cents?: boolean } = {}) {
  const value = money.cents / 100;
  const showCents = options.cents ?? Math.abs(value) < 100;
  const formatted = new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: money.currency,
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
    signDisplay: options.signed ? 'exceptZero' : 'auto',
  }).format(value);
  return formatted.replace('-', '−');
}

export function formatPct(value: number, options: { signed?: boolean } = {}) {
  return new Intl.NumberFormat(LOCALE, {
    maximumFractionDigits: 1,
    signDisplay: options.signed ? 'exceptZero' : 'auto',
  })
    .format(value)
    .replace('-', '−')
    .concat(' %');
}

export function formatDate(
  iso: string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' },
) {
  return new Intl.DateTimeFormat(LOCALE, options).format(new Date(iso));
}

/** "16:05" aujourd'hui, "hier", sinon "12 déc." */
export function formatShortWhen(iso: string, now = new Date()) {
  const date = new Date(iso);
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((day(now) - day(date)) / 86_400_000);
  if (diff === 0)
    return new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit' }).format(date);
  if (diff === 1) return 'hier';
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' }).format(date);
}

export const NUMBER_FLOW_LOCALE = LOCALE;
