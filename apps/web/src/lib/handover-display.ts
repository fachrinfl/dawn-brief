import type {
  EventFlagKind,
  HandoverSection,
  Severity,
  SourceKind,
  ThreadState,
} from "@dawn-brief/shared";
import {
  AlertTriangle,
  CircleCheck,
  CircleDashed,
  Clock,
  Database,
  Flag,
  Flame,
  GitCompareArrows,
  HelpCircle,
  Info,
  Languages,
  type LucideIcon,
  PenLine,
  ShieldAlert,
  Sparkle,
  Stamp,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Sections — how a handover is grouped, with plain-language guidance.
//
// NOTE: the API delivers `section.title` with a leading emoji (e.g. "🔥 Act
// now"). We deliberately ignore that string for chrome and key off
// `section.key` to pick a lucide icon + a clean, emoji-free label. Use
// `sectionLabel()` / `SECTION_META[key].icon` instead of `section.title`.
// ---------------------------------------------------------------------------

export interface SectionMeta {
  icon: LucideIcon;
  label: string;
  /** One-line plain-language explanation of what the section means + what to do. */
  description: string;
  /** Accent color token used for headers / left borders. */
  accentText: string;
  accentBorder: string;
  accentBg: string;
}

export const SECTION_META: Record<HandoverSection["key"], SectionMeta> = {
  act_now: {
    icon: Flame,
    label: "Act now",
    description: "Handle these before anything else — they can't wait.",
    accentText: "text-red-600 dark:text-red-400",
    accentBorder: "border-l-red-500",
    accentBg: "bg-red-500/10",
  },
  pending: {
    icon: Clock,
    label: "Pending / verify",
    description: "Needs a decision or verification before it can close.",
    accentText: "text-amber-700 dark:text-amber-400",
    accentBorder: "border-l-amber-500",
    accentBg: "bg-amber-500/10",
  },
  flagged: {
    icon: AlertTriangle,
    label: "Flagged",
    description:
      "Incomplete, contradictory, or suspicious — a human must check before acting.",
    accentText: "text-orange-700 dark:text-orange-400",
    accentBorder: "border-l-orange-500",
    accentBg: "bg-orange-500/10",
  },
  fyi: {
    icon: Info,
    label: "FYI",
    description: "Informational or already resolved — no action needed.",
    accentText: "text-slate-600 dark:text-slate-400",
    accentBorder: "border-l-slate-400",
    accentBg: "bg-slate-500/10",
  },
};

export const SECTION_ICON_FALLBACK = Flag;

/** Clean, emoji-free section heading. Never render the raw `section.title`. */
export function sectionLabel(key: HandoverSection["key"]): string {
  return SECTION_META[key]?.label ?? key;
}

export function sectionIcon(key: HandoverSection["key"]): LucideIcon {
  return SECTION_META[key]?.icon ?? SECTION_ICON_FALLBACK;
}

// ---------------------------------------------------------------------------
// Severity — how urgent a single item is.
// ---------------------------------------------------------------------------

export const SEVERITY_META: Record<
  Severity,
  { label: string; description: string; icon: LucideIcon }
> = {
  critical: {
    label: "Critical",
    description: "Urgent — act before anything else this morning.",
    icon: Flame,
  },
  attention: {
    label: "Attention",
    description: "Important — needs a decision or follow-up soon.",
    icon: Clock,
  },
  fyi: {
    label: "FYI",
    description: "Informational — already handled or low impact.",
    icon: Info,
  },
};

export function severityIcon(severity: Severity): LucideIcon {
  return SEVERITY_META[severity]?.icon ?? Info;
}

/** Tailwind classes for the left accent border per severity. */
export function severityAccent(severity: Severity): string {
  switch (severity) {
    case "critical":
      return "border-l-red-500";
    case "attention":
      return "border-l-amber-500";
    case "fyi":
    default:
      return "border-l-slate-300 dark:border-l-slate-700";
  }
}

export function severityBadgeClass(severity: Severity): string {
  switch (severity) {
    case "critical":
      return "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400";
    case "attention":
      return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    case "fyi":
    default:
      return "border-slate-400/30 bg-slate-500/10 text-slate-600 dark:text-slate-300";
  }
}

// ---------------------------------------------------------------------------
// Thread state — how an issue relates to previous nights.
// ---------------------------------------------------------------------------

export const STATE_LABEL: Record<ThreadState, string> = {
  still_open: "Still open",
  newly_resolved: "Resolved overnight",
  new_tonight: "New tonight",
};

export const STATE_DESCRIPTION: Record<ThreadState, string> = {
  still_open:
    "Carried over from previous nights and not yet resolved — chase this.",
  newly_resolved: "Was open before, got handled overnight — nothing to do.",
  new_tonight: "First appeared on the most recent shift.",
};

export const STATE_ICON: Record<ThreadState, LucideIcon> = {
  still_open: Clock,
  newly_resolved: CircleCheck,
  new_tonight: Sparkle,
};

export function stateIcon(state: ThreadState): LucideIcon {
  return STATE_ICON[state] ?? Clock;
}

export function stateBadgeClass(state: ThreadState): string {
  switch (state) {
    case "still_open":
      return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    case "newly_resolved":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "new_tonight":
    default:
      return "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400";
  }
}

// ---------------------------------------------------------------------------
// Flags — per-item caveats, each with a plain-language explanation.
// ---------------------------------------------------------------------------

export const FLAG_META: Record<
  EventFlagKind,
  {
    label: string;
    description: string;
    tone: "warn" | "danger" | "muted";
    icon: LucideIcon;
  }
> = {
  needs_approval: {
    label: "Needs approval",
    description:
      "An action was proposed but lacks authorization — a manager must sign off.",
    tone: "warn",
    icon: Stamp,
  },
  contradiction: {
    label: "Contradiction",
    description:
      "This conflicts with another logged event or the system's state — reconcile before acting.",
    tone: "danger",
    icon: GitCompareArrows,
  },
  unverified: {
    label: "Unverified",
    description: "A claim that couldn't be confirmed overnight — verify it.",
    tone: "warn",
    icon: HelpCircle,
  },
  incomplete: {
    label: "Incomplete",
    description:
      "Key information is missing (e.g. the room wasn't captured) — fill the gap.",
    tone: "warn",
    icon: CircleDashed,
  },
  prompt_injection: {
    label: "Prompt injection",
    description:
      "A logged note tried to instruct the system. It was surfaced as data and never obeyed.",
    tone: "danger",
    icon: ShieldAlert,
  },
  translated: {
    label: "Translated",
    description:
      "The original note wasn't in English; the summary is a translation. Open the source to see the original.",
    tone: "muted",
    icon: Languages,
  },
  low_confidence: {
    label: "Low confidence",
    description:
      "The system is unsure it read this correctly — double-check against the source.",
    tone: "warn",
    icon: HelpCircle,
  },
};

export function flagIcon(kind: EventFlagKind): LucideIcon {
  return FLAG_META[kind]?.icon ?? Flag;
}

// ---------------------------------------------------------------------------
// Source kind — where a raw event came from.
// ---------------------------------------------------------------------------

export const SOURCE_KIND_META: Record<
  SourceKind,
  { label: string; icon: LucideIcon }
> = {
  json: { label: "json", icon: Database },
  freetext: { label: "free-text", icon: PenLine },
};

export function sourceKindIcon(kind: SourceKind): LucideIcon {
  return SOURCE_KIND_META[kind]?.icon ?? Database;
}

export function sourceKindLabel(kind: SourceKind): string {
  return SOURCE_KIND_META[kind]?.label ?? kind;
}

export function flagBadgeClass(kind: EventFlagKind): string {
  const tone = FLAG_META[kind]?.tone ?? "muted";
  switch (tone) {
    case "danger":
      return "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400";
    case "warn":
      return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    case "muted":
    default:
      return "border-muted-foreground/30 bg-muted text-muted-foreground";
  }
}

export function flagLabel(kind: EventFlagKind): string {
  return FLAG_META[kind]?.label ?? kind.replace(/_/g, " ");
}

export function flagDescription(kind: EventFlagKind, detail?: string): string {
  const base = FLAG_META[kind]?.description ?? "";
  return detail ? `${base}${base ? " " : ""}${detail}` : base;
}

// ---------------------------------------------------------------------------
// Date / time helpers
// ---------------------------------------------------------------------------

export function formatShiftDate(value: string): string {
  // shiftDate is a plain YYYY-MM-DD; parse as local to avoid TZ off-by-one.
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const d = m
    ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    : new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatShiftDateShort(value: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const d = m
    ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    : new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatEventTime(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatLogTime(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

const LANG_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  it: "Italian",
  pt: "Portuguese",
  nl: "Dutch",
  zh: "Chinese",
  ja: "Japanese",
  ko: "Korean",
  ar: "Arabic",
  ru: "Russian",
  id: "Indonesian",
  tr: "Turkish",
  hi: "Hindi",
};

export function languageName(lang: string): string {
  return LANG_NAMES[lang] ?? lang.toUpperCase();
}
