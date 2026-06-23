"use client";

import { useState } from "react";
import {
  ChevronDown,
  Fingerprint,
  Languages,
  MapPin,
} from "lucide-react";
import type { HandoverItem, SourceEventLite } from "@dawn-brief/shared";

import {
  FLAG_META,
  flagBadgeClass,
  flagDescription,
  flagLabel,
  formatEventTime,
  languageName,
  severityAccent,
  severityBadgeClass,
  SEVERITY_META,
  SOURCE_KIND_META,
  sourceKindLabel,
  STATE_DESCRIPTION,
  STATE_ICON,
  STATE_LABEL,
  stateBadgeClass,
} from "@/lib/handover-display";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function HandoverItemCard({
  item,
  sourceEvents,
}: {
  item: HandoverItem;
  sourceEvents?: Record<string, SourceEventLite>;
}) {
  const [open, setOpen] = useState(false);
  const resolvedSources = item.sourceEventIds
    .map((id) => sourceEvents?.[id])
    .filter((e): e is SourceEventLite => Boolean(e));
  const hasResolved = resolvedSources.length > 0;
  const sourceCount = item.sourceEventIds.length;
  const StateIcon = STATE_ICON[item.state];
  const SeverityIcon = SEVERITY_META[item.severity].icon;

  return (
    <div
      className={cn(
        "rounded-lg border border-l-4 bg-card shadow-sm transition-colors",
        severityAccent(item.severity),
      )}
    >
      <div className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-medium leading-tight">{item.title}</h4>
            {item.room && (
              <Badge variant="secondary" className="gap-1 text-xs font-normal">
                <MapPin className="h-3 w-3" />
                Room {item.room}
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge
                  variant="outline"
                  className={cn(
                    "cursor-help gap-1 text-xs",
                    stateBadgeClass(item.state),
                  )}
                >
                  <StateIcon className="h-3 w-3" />
                  {STATE_LABEL[item.state]}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>{STATE_DESCRIPTION[item.state]}</TooltipContent>
            </Tooltip>
            <Badge
              variant="outline"
              className={cn("gap-1 text-xs", severityBadgeClass(item.severity))}
            >
              <SeverityIcon className="h-3 w-3" />
              {SEVERITY_META[item.severity].label}
            </Badge>
          </div>
        </div>

        <p className="mt-1.5 text-sm text-muted-foreground">{item.detail}</p>

        {item.flags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {item.flags.map((flag, i) => {
              const FlagIcon = FLAG_META[flag.kind].icon;
              return (
                <HoverCard key={i} openDelay={120} closeDelay={80}>
                  <HoverCardTrigger asChild>
                    <Badge
                      variant="outline"
                      className={cn(
                        "cursor-help gap-1 border-dashed text-xs",
                        flagBadgeClass(flag.kind),
                      )}
                    >
                      <FlagIcon className="h-3 w-3" />
                      {flagLabel(flag.kind)}
                    </Badge>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-72 text-sm">
                    <p className="inline-flex items-center gap-1.5 font-medium">
                      <FlagIcon className="h-3.5 w-3.5" />
                      {flagLabel(flag.kind)}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {flagDescription(flag.kind, flag.detail)}
                    </p>
                  </HoverCardContent>
                </HoverCard>
              );
            })}
          </div>
        )}
      </div>

      {/* Grounding / traceability — the whole point of the product. */}
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center justify-between gap-2 border-t px-4 py-2.5 text-left text-xs text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
          >
            <span className="inline-flex items-center gap-1.5">
              <Fingerprint className="h-3.5 w-3.5" />
              Source — what was logged
              <span className="text-muted-foreground/70">
                ({sourceCount} {sourceCount === 1 ? "event" : "events"})
              </span>
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 shrink-0 transition-transform",
                open && "rotate-180",
              )}
            />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="space-y-2.5 border-t bg-muted/30 p-4">
            <p className="text-xs text-muted-foreground">
              This brief invented nothing — here is exactly what the night staff
              logged.
            </p>
            {hasResolved ? (
              resolvedSources.map((ev) => (
                <SourceEventRow key={ev.id} ev={ev} />
              ))
            ) : sourceCount > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {item.sourceEventIds.map((eid) => (
                  <Badge
                    key={eid}
                    variant="secondary"
                    className="font-mono text-xs"
                  >
                    {eid}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No source events.</p>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function SourceEventRow({ ev }: { ev: SourceEventLite }) {
  const translated = ev.lang && ev.lang !== "en";
  const SourceIcon = SOURCE_KIND_META[ev.sourceKind].icon;
  return (
    <div className="rounded-md border bg-card p-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <span className="font-mono text-[11px] text-muted-foreground/80">
          {ev.id}
        </span>
        <span aria-hidden>·</span>
        <span>{formatEventTime(ev.occurredAt)}</span>
        {ev.room && (
          <>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-0.5">
              <MapPin className="h-3 w-3" /> {ev.room}
            </span>
          </>
        )}
        <Badge
          variant="outline"
          className={cn(
            "ml-auto gap-1 text-[10px] uppercase tracking-wide",
            ev.sourceKind === "freetext"
              ? "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300"
              : "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300",
          )}
        >
          <SourceIcon className="h-3 w-3" />
          {sourceKindLabel(ev.sourceKind)}
        </Badge>
      </div>

      {/* The raw logged text — original language preserved. */}
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
        {ev.rawText}
      </p>

      {translated && (
        <div className="mt-2 rounded-md border border-dashed bg-muted/40 p-2">
          <p className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
            <Languages className="h-3 w-3" />
            Translated from {languageName(ev.lang)}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {ev.summary}
          </p>
        </div>
      )}
    </div>
  );
}
