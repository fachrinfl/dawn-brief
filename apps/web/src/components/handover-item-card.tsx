"use client";

import { Fingerprint, MapPin } from "lucide-react";
import type { HandoverItem } from "@dawn-brief/shared";

import {
  severityAccent,
  severityBadgeClass,
  stateBadgeClass,
  STATE_LABEL,
} from "@/lib/handover-display";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function HandoverItemCard({ item }: { item: HandoverItem }) {
  return (
    <div
      className={cn(
        "rounded-md border border-l-4 bg-card p-3",
        severityAccent(item.severity),
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <h4 className="font-medium leading-tight">{item.title}</h4>
          {item.room && (
            <Badge variant="secondary" className="gap-1 text-xs">
              <MapPin className="h-3 w-3" />
              {item.room}
            </Badge>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge
            variant="outline"
            className={cn("text-xs", stateBadgeClass(item.state))}
          >
            {STATE_LABEL[item.state]}
          </Badge>
          <Badge
            variant="outline"
            className={cn("text-xs", severityBadgeClass(item.severity))}
          >
            {item.severity}
          </Badge>
        </div>
      </div>

      <p className="mt-1.5 text-sm text-muted-foreground">{item.detail}</p>

      {item.flags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {item.flags.map((flag, i) => (
            <Popover key={i}>
              <PopoverTrigger asChild>
                <button type="button">
                  <Badge
                    variant="outline"
                    className="cursor-help border-dashed text-xs"
                  >
                    {flag.kind.replace(/_/g, " ")}
                  </Badge>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-72 text-sm">
                <p className="font-medium">{flag.kind.replace(/_/g, " ")}</p>
                <p className="mt-1 text-muted-foreground">{flag.detail}</p>
              </PopoverContent>
            </Popover>
          ))}
        </div>
      )}

      {/* Grounding / traceability — the whole point of the product. */}
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Fingerprint className="h-3 w-3" />
            source: {item.sourceEventIds.join(", ") || "—"}
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-72">
          <p className="text-sm font-medium">Source events</p>
          <p className="mb-2 text-xs text-muted-foreground">
            Every line traces back to these normalized events.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {item.sourceEventIds.length === 0 ? (
              <span className="text-xs text-muted-foreground">
                No source events.
              </span>
            ) : (
              item.sourceEventIds.map((eid) => (
                <Badge key={eid} variant="secondary" className="font-mono text-xs">
                  {eid}
                </Badge>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
