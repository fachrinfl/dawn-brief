import type {
  HandoverSection,
  Severity,
  ThreadState,
} from "@dawn-brief/shared";

export const SECTION_META: Record<
  HandoverSection["key"],
  { icon: string; label: string }
> = {
  act_now: { icon: "🔥", label: "Act now" },
  pending: { icon: "⏳", label: "Pending" },
  flagged: { icon: "⚠️", label: "Flagged" },
  fyi: { icon: "ℹ️", label: "FYI" },
};

/** Tailwind classes for the left accent + text per severity. */
export function severityAccent(severity: Severity): string {
  switch (severity) {
    case "critical":
      return "border-l-red-500";
    case "attention":
      return "border-l-amber-500";
    case "fyi":
    default:
      return "border-l-muted-foreground/30";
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
      return "border-muted-foreground/30 bg-muted text-muted-foreground";
  }
}

export const STATE_LABEL: Record<ThreadState, string> = {
  still_open: "still open",
  newly_resolved: "newly resolved",
  new_tonight: "new tonight",
};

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
