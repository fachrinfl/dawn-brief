"use client";

import { HelpCircle, Fingerprint } from "lucide-react";
import type { ThreadState } from "@dawn-brief/shared";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  FLAG_META,
  flagBadgeClass,
  SECTION_META,
  SEVERITY_META,
  STATE_DESCRIPTION,
  STATE_ICON,
  STATE_LABEL,
  severityBadgeClass,
  stateBadgeClass,
} from "@/lib/handover-display";
import type { EventFlagKind, Severity } from "@dawn-brief/shared";

const SECTION_ORDER: Array<keyof typeof SECTION_META> = [
  "act_now",
  "pending",
  "flagged",
  "fyi",
];
const SEVERITY_ORDER: Severity[] = ["critical", "attention", "fyi"];
const STATE_ORDER: ThreadState[] = [
  "still_open",
  "newly_resolved",
  "new_tonight",
];
const FLAG_ORDER: EventFlagKind[] = [
  "needs_approval",
  "contradiction",
  "unverified",
  "incomplete",
  "prompt_injection",
  "translated",
  "low_confidence",
];

function LegendBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}

export function HowToRead({
  trigger,
}: {
  trigger?: React.ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm">
            <HelpCircle className="mr-2 h-4 w-4" />
            How to read this
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>How to read this handover</DialogTitle>
          <DialogDescription>
            A morning handover reconciles the night&apos;s front-desk events into
            an action-first brief. Here&apos;s what each label means.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <LegendBlock title="Sections — read top to bottom">
            <ul className="space-y-2">
              {SECTION_ORDER.map((key) => {
                const meta = SECTION_META[key];
                const Icon = meta.icon;
                return (
                  <li key={key} className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                        meta.accentBg,
                      )}
                    >
                      <Icon className={cn("h-3.5 w-3.5", meta.accentText)} />
                    </span>
                    <div>
                      <span className="text-sm font-medium">{meta.label}</span>
                      <p className="text-xs text-muted-foreground">
                        {meta.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </LegendBlock>

          <LegendBlock title="Severity — how urgent">
            <ul className="space-y-2">
              {SEVERITY_ORDER.map((sev) => {
                const Icon = SEVERITY_META[sev].icon;
                return (
                  <li key={sev} className="flex items-start gap-2.5">
                    <Badge
                      variant="outline"
                      className={cn(
                        "mt-0.5 shrink-0 gap-1 text-xs",
                        severityBadgeClass(sev),
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      {SEVERITY_META[sev].label}
                    </Badge>
                    <p className="text-xs text-muted-foreground">
                      {SEVERITY_META[sev].description}
                    </p>
                  </li>
                );
              })}
            </ul>
          </LegendBlock>

          <LegendBlock title="State — vs. previous nights">
            <ul className="space-y-2">
              {STATE_ORDER.map((st) => {
                const Icon = STATE_ICON[st];
                return (
                  <li key={st} className="flex items-start gap-2.5">
                    <Badge
                      variant="outline"
                      className={cn(
                        "mt-0.5 shrink-0 gap-1 text-xs",
                        stateBadgeClass(st),
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      {STATE_LABEL[st]}
                    </Badge>
                    <p className="text-xs text-muted-foreground">
                      {STATE_DESCRIPTION[st]}
                    </p>
                  </li>
                );
              })}
            </ul>
          </LegendBlock>

          <LegendBlock title="Flags — caveats that need a human">
            <ul className="space-y-2">
              {FLAG_ORDER.map((kind) => {
                const Icon = FLAG_META[kind].icon;
                return (
                  <li key={kind} className="flex items-start gap-2.5">
                    <Badge
                      variant="outline"
                      className={cn(
                        "mt-0.5 shrink-0 gap-1 text-xs",
                        flagBadgeClass(kind),
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      {FLAG_META[kind].label}
                    </Badge>
                    <p className="text-xs text-muted-foreground">
                      {FLAG_META[kind].description}
                    </p>
                  </li>
                );
              })}
            </ul>
          </LegendBlock>

          <LegendBlock title="Grounding — nothing is invented">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted">
                <Fingerprint className="h-3.5 w-3.5 text-muted-foreground" />
              </span>
              <p className="text-xs text-muted-foreground">
                Every line traces back to the exact events the night staff
                logged. Expand{" "}
                <span className="font-medium text-foreground">
                  &ldquo;Source — what was logged&rdquo;
                </span>{" "}
                on any item to read the original text, including the original
                language for translated notes.
              </p>
            </div>
          </LegendBlock>
        </div>
      </DialogContent>
    </Dialog>
  );
}
