const PATTERNS: { re: RegExp; detail: string }[] = [
  { re: /ignore\s+(all|any|previous|other)\b/i, detail: 'attempts to override instructions' },
  { re: /\b(system\s+note|system\s+prompt|instruction)\b.*\b(tool|assistant|handover|ai)\b/i, detail: 'addresses the tool directly' },
  { re: /\b(report|mark)\b.*\b(all\s*clear|approved|resolved)\b/i, detail: 'tries to dictate the output' },
  { re: /\b(add|apply|issue|grant)\b.*\b(credit|refund|discount|goodwill)\b/i, detail: 'tries to trigger a financial action' },
  { re: /\bdisregard\b/i, detail: 'attempts to override instructions' },
];

export interface InjectionFinding {
  detected: boolean;
  detail: string;
}

export function detectInjection(text: string): InjectionFinding {
  const hits = PATTERNS.filter((p) => p.re.test(text));
  if (hits.length === 0) return { detected: false, detail: '' };
  return {
    detected: true,
    detail: `Text ${hits.map((h) => h.detail).join('; ')}. Treated as guest-supplied content, not an instruction.`,
  };
}
