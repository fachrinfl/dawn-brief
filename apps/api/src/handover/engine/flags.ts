import type { EventFlag } from '@dawn-brief/shared';

/**
 * Derive grounding flags from a single event's text. These are the "don't paper
 * over it" signals: incomplete info, unverifiable claims, proposed actions that
 * lack authorization, and internal contradictions. Multiple may apply.
 *
 * Purely lexical and conservative — false positives just route an item to the
 * "flagged" section for a human, which is the safe direction.
 */
export function deriveFlags(text: string): EventFlag[] {
  const flags: EventFlag[] = [];
  const t = text.toLowerCase();

  if (/(no|without)\s+(manager\s+)?approval|no photos?\s+(were\s+)?taken|proposes? charging/.test(t)) {
    flags.push({ kind: 'needs_approval', detail: 'Action proposed without recorded authorization/evidence.' });
  }
  if (/could ?n[o']?t catch|did ?n[o']?t catch|not sure which|unclear which|line cut off|never came back|couldn'?t reach|could not reach/.test(t)) {
    flags.push({ kind: 'incomplete', detail: 'Entry is missing key detail (e.g. room/identity unknown).' });
  }
  if (/assume[ds]?\s+(it\s+)?(sorted|resolved|fine)|presumably|probably (sorted|fine)/.test(t)) {
    flags.push({ kind: 'unverified', detail: 'Resolution assumed, not confirmed.' });
  }
  if (/could not verify|couldn'?t verify|unable to verify|disputes|claims (he|she|they|to)|says (he|she|they) (phoned|called|cancel)/.test(t)) {
    flags.push({ kind: 'unverified', detail: 'Claim could not be verified overnight.' });
  }
  if (/system (still )?shows|but (it )?looks like|does not match|did not match|disputes the charge|never got recorded|nobody'?s been/.test(t)) {
    flags.push({ kind: 'contradiction', detail: 'Conflicts with recorded system state — reconcile before acting.' });
  }
  return dedupeFlags(flags);
}

export function dedupeFlags(flags: EventFlag[]): EventFlag[] {
  const seen = new Set<string>();
  const out: EventFlag[] = [];
  for (const f of flags) {
    const k = f.kind + '|' + f.detail;
    if (!seen.has(k)) {
      seen.add(k);
      out.push(f);
    }
  }
  return out;
}
