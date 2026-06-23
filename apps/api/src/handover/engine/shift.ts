/**
 * Shift-date math.
 *
 * A night shift runs ~23:00–07:00 and hands over to the *next* morning, so a
 * single shift spans two calendar dates. We bucket every event onto the
 * "handover morning" it belongs to.
 *
 * The input timestamps already carry the hotel's local offset (e.g. +08:00),
 * so the wall-clock components in the string ARE local time — no tz conversion
 * needed. Rule: events at/after noon belong to the shift that hands over the
 * following morning; events before noon belong to that same morning.
 */

export function shiftDateFor(isoTimestamp: string): string {
  const m = isoTimestamp.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2})/);
  if (!m) throw new Error(`Unparseable timestamp: ${isoTimestamp}`);
  const [, y, mo, d, hh] = m;
  const hour = Number(hh);
  let date = Date.UTC(Number(y), Number(mo) - 1, Number(d));
  if (hour >= 12) date += 24 * 60 * 60 * 1000; // belongs to the next morning's shift
  const dt = new Date(date);
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** Compare two YYYY-MM-DD strings. */
export function compareDate(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** YYYY-MM-DD of the previous day. */
export function previousDay(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1));
  return dt.toISOString().slice(0, 10);
}
