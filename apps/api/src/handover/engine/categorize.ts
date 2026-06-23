import type { EventCategory, EventStatus } from '@dawn-brief/shared';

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

export function normalizeStatus(raw: string): EventStatus {
  const s = raw.toLowerCase().trim();
  if (/unresolved|outstanding|not\s+resolved|^open$/.test(s)) return 'open';
  if (/pending|await|review|investigat/.test(s)) return 'pending';
  if (/resolved|closed|done|settled|fixed|complete/.test(s)) return 'resolved';
  return 'open';
}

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
