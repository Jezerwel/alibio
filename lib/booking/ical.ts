// Reading the Airbnb and Booking.com calendar exports, and writing the Direct channel's own (docs/adr/0003).
// Pure: text in, values out. Only the parts of RFC 5545 these feeds use: VEVENT with DTSTART, DTEND, UID and SUMMARY.
import { addDays, manilaToday, parseIsoDate, type IsoDate } from './dates';

export type CalendarEvent = { uid: string; checkIn: IsoDate; checkOut: IsoDate; summary: string };

/** RFC 5545 folds long lines: a line that starts with a space or a tab continues the one before */
const unfold = (text: string) => text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);

const unescape = (v: string) => v.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1');

/** a DTSTART or DTEND value as a date: "20260312" is that date; a date-time is the date it falls on in Manila */
function dateOf(value: string): IsoDate | null {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(value.trim());
  if (!m) return null;
  const [, y, mo, d, h, mi, s, z] = m;
  if (h === undefined) return parseIsoDate(`${y}-${mo}-${d}`);
  // a time with Z is UTC; a floating time is read as Manila time already
  if (z) return manilaToday(new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +s)));
  return parseIsoDate(`${y}-${mo}-${d}`);
}

/** the events of an iCal feed; events without a usable start are skipped, a missing end means one night */
export function parseIcal(text: string): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  let cur: Partial<Record<'uid' | 'start' | 'end' | 'summary', string>> | null = null;
  for (const line of unfold(text)) {
    if (line === 'BEGIN:VEVENT') { cur = {}; continue; }
    if (line === 'END:VEVENT') {
      const checkIn = cur?.start ? dateOf(cur.start) : null;
      if (cur && checkIn) {
        const end = cur.end ? dateOf(cur.end) : null;
        const checkOut = end && end > checkIn ? end : addDays(checkIn, 1);
        events.push({ uid: cur.uid ?? `${checkIn}-${checkOut}`, checkIn, checkOut, summary: unescape(cur.summary ?? '') });
      }
      cur = null;
      continue;
    }
    if (!cur) continue;
    const colon = line.indexOf(':');
    if (colon < 0) continue;
    const name = line.slice(0, colon).split(';')[0].toUpperCase();
    const value = line.slice(colon + 1);
    if (name === 'UID') cur.uid = value.trim();
    else if (name === 'DTSTART') cur.start = value;
    else if (name === 'DTEND') cur.end = value;
    else if (name === 'SUMMARY') cur.summary = value;
  }
  return events;
}

const compact = (d: IsoDate) => d.replaceAll('-', '');
const escape = (v: string) => v.replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n');

/** RFC 5545 lines are at most 75 octets; longer ones fold onto lines that start with a space */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) { out.push(rest.slice(0, 74)); rest = ` ${rest.slice(74)}`; }
  out.push(rest);
  return out.join('\r\n');
}

/** a feed of whole-day events, for Airbnb and Booking.com to import */
export function emitIcal(name: string, events: readonly CalendarEvent[], now: Date): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Amihan Group of Properties//Direct channel//EN', 'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH', `X-WR-CALNAME:${escape(name)}`,
    ...events.flatMap((e) => [
      'BEGIN:VEVENT', `UID:${e.uid}`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.checkIn)}`, `DTEND;VALUE=DATE:${compact(e.checkOut)}`,
      `SUMMARY:${escape(e.summary)}`, 'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}
