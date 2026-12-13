/** Outils de dates sans dépendance : les bornes de jour suivent le fuseau du workspace. */

const DAY_MS = 86_400_000;

/** Décalage (ms) du fuseau `timeZone` par rapport à UTC à l'instant `at`. */
export function tzOffsetMs(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** Minuit (dans `timeZone`) du jour qui contient `at`, en instant UTC. */
export function startOfDay(at: Date, timeZone: string): Date {
  const offset = tzOffsetMs(at, timeZone);
  const local = at.getTime() + offset;
  const localMidnight = local - (((local % DAY_MS) + DAY_MS) % DAY_MS);
  // Recalcule le décalage à minuit (changement d'heure possible dans la journée).
  const guess = new Date(localMidnight - offset);
  return new Date(localMidnight - tzOffsetMs(guess, timeZone));
}

export function addDays(at: Date, days: number): Date {
  return new Date(at.getTime() + days * DAY_MS);
}

/** Lundi 00:00 (dans `timeZone`) de la semaine qui contient `at`. */
export function startOfWeek(at: Date, timeZone: string): Date {
  const day = startOfDay(at, timeZone);
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(day);
  const index = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(weekday);
  return startOfDay(addDays(day, -index), timeZone);
}

/** Index du jour (0 = `from`) auquel appartient `at`, en jours entiers du fuseau. */
export function dayIndex(from: Date, at: Date, timeZone: string): number {
  return Math.round(
    (startOfDay(at, timeZone).getTime() - startOfDay(from, timeZone).getTime()) / DAY_MS,
  );
}
