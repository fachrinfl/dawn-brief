import type { EventCategory, EventStatus } from '@dawn-brief/shared';

/** Map a source `type` string onto our coarse operational category. */
export function categorize(type: string): EventCategory {
  const t = type.toLowerCase();
  if (/(maintenance|facilities|aircon|leak|repair)/.test(t)) return 'maintenance';
  if (/(compliance|immigration|passport)/.test(t)) return 'compliance';
  if (/(deposit|finance|charge|refund|invoice|damage|no_show|noshow)/.test(t)) return 'finance';
  if (/(lost_keycard|keycard|safe|theft|security)/.test(t)) return 'security';
  if (/(complaint|noise)/.test(t)) return 'complaint';
  if (/(incident|medical|unwell|injury)/.test(t)) return 'incident';
  if (/(check_in|check_out|checkin|checkout|walk_in|early_checkout|arrival)/.test(t))
    return 'check_in_out';
  if (/(guest_message|message|note|parcel)/.test(t)) return 'note';
  return 'unknown';
}

/** Normalize a source status string onto our lifecycle enum. */
export function normalizeStatus(raw: string): EventStatus {
  const s = raw.toLowerCase().trim();
  // Check "unresolved"/"open" BEFORE "resolved" — "unresolved" contains "resolved".
  if (/unresolved|outstanding|not\s+resolved|^open$/.test(s)) return 'open';
  if (/pending|await|review|investigat/.test(s)) return 'pending';
  if (/resolved|closed|done|settled|fixed|complete/.test(s)) return 'resolved';
  return 'open'; // unknown defaults to open — safer to surface than to hide
}

/**
 * Base severity hint per category. Reconciliation refines this using status,
 * flags (deadlines, safety, imminent checkout) and thread age.
 */
export function baseSeverity(category: EventCategory): 'critical' | 'attention' | 'fyi' {
  switch (category) {
    case 'compliance':
    case 'security':
    case 'incident':
      return 'critical';
    case 'maintenance':
    case 'finance':
    case 'complaint':
      return 'attention';
    default:
      return 'fyi';
  }
}
