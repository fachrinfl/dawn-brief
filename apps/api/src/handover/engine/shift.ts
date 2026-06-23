export function shiftDateFor(isoTimestamp: string): string {
  const m = isoTimestamp.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2})/);
  if (!m) throw new Error(`Unparseable timestamp: ${isoTimestamp}`);
  const [, y, mo, d, hh] = m;
  const hour = Number(hh);
  let date = Date.UTC(Number(y), Number(mo) - 1, Number(d));
  if (hour >= 12) date += 24 * 60 * 60 * 1000;
  const dt = new Date(date);
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function compareDate(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function previousDay(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1));
  return dt.toISOString().slice(0, 10);
}
