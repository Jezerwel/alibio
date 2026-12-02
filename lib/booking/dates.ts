// Calendar dates as ISO strings ("2026-03-12"), always in Philippine time (GLOSSARY: Night). Pure functions only.

/** an ISO calendar date, "YYYY-MM-DD" */
export type IsoDate = string & { readonly __isoDate: unique symbol };

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** the date as an IsoDate, or null when it is not a real calendar date */
export function parseIsoDate(s: string): IsoDate | null {
  if (!ISO.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s ? null : (s as IsoDate);
}

const toUtc = (d: IsoDate) => new Date(`${d}T00:00:00Z`);
const fromUtc = (d: Date) => d.toISOString().slice(0, 10) as IsoDate;

export const addDays = (d: IsoDate, n: number): IsoDate => {
  const t = toUtc(d);
  t.setUTCDate(t.getUTCDate() + n);
  return fromUtc(t);
};

export const addMonths = (d: IsoDate, n: number): IsoDate => {
  const t = toUtc(d);
  t.setUTCMonth(t.getUTCMonth() + n);
  return fromUtc(t);
};

/** whole days from a to b (b - a) */
export const daysBetween = (a: IsoDate, b: IsoDate) => Math.round((toUtc(b).getTime() - toUtc(a).getTime()) / 86_400_000);

/** today's date in the Philippines (UTC+8, no daylight saving) */
export const manilaToday = (now: Date): IsoDate => fromUtc(new Date(now.getTime() + 8 * 3_600_000));

/** an IsoDate from a local Date picked in the calendar (its own year, month and day) */
export const fromLocalDate = (d: Date): IsoDate =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` as IsoDate;

/** a local Date at midnight for an IsoDate, for the calendar */
export const toLocalDate = (d: IsoDate): Date => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day);
};

/** "Thu 12 Mar 2026" */
export const formatDate = (d: IsoDate) =>
  toUtc(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** "12 Mar" */
export const formatShort = (d: IsoDate) => toUtc(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
