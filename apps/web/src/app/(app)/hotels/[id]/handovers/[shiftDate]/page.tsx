"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Sunrise } from "lucide-react";
import type { Handover } from "@dawn-brief/shared";

import { apiFetch } from "@/lib/api";
import {
  SECTION_META,
  formatShiftDate,
} from "@/lib/handover-display";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HandoverItemCard } from "@/components/handover-item-card";
import { RunLogsSheet } from "@/components/run-logs-sheet";
import { HowToRead } from "@/components/how-to-read";

interface StatDef {
  label: string;
  value: number;
  hint: string;
  className?: string;
}

function StatChip({ stat }: { stat: StatDef }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            "flex cursor-help items-baseline gap-1.5 rounded-md border px-2.5 py-1",
            stat.className,
          )}
        >
          <span className="text-base font-semibold tabular-nums">
            {stat.value}
          </span>
          <span className="text-xs font-normal">{stat.label}</span>
        </div>
      </TooltipTrigger>
      <TooltipContent>{stat.hint}</TooltipContent>
    </Tooltip>
  );
}

export default function HandoverDetailPage({
  params,
}: {
  params: Promise<{ id: string; shiftDate: string }>;
}) {
  const { id, shiftDate } = use(params);
  const [handover, setHandover] = useState<Handover | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Handover>(`/hotels/${id}/handovers/${shiftDate}`)
      .then(setHandover)
      .catch((e) => setError(e.message));
  }, [id, shiftDate]);

  if (error) {
    return (
      <div className="space-y-4">
        <BackLink id={id} />
        <Alert variant="destructive">
          <AlertTitle>Could not load this handover</AlertTitle>
          <AlertDescription>
            {error}. It may not have been generated yet — go back and use
            &ldquo;Generate handover&rdquo;.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!handover) {
    return (
      <div className="space-y-6">
        <BackLink id={id} />
        <Skeleton className="h-40 w-full rounded-xl" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-24 rounded-md" />
          ))}
        </div>
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    );
  }

  const { stats, sourceEvents } = handover;

  const actStats: StatDef[] = [
    {
      label: "critical",
      value: stats.critical,
      hint: "Urgent items to handle before anything else.",
      className:
        "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400",
    },
    {
      label: "attention",
      value: stats.attention,
      hint: "Important items needing a decision or follow-up soon.",
      className:
        "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    },
    {
      label: "fyi",
      value: stats.fyi,
      hint: "Informational or already resolved — no action needed.",
      className:
        "border-slate-400/30 bg-slate-500/10 text-slate-600 dark:text-slate-300",
    },
    {
      label: "flagged",
      value: stats.flagged,
      hint: "Incomplete, contradictory, or suspicious — a human must check.",
      className: "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-400",
    },
  ];

  const vsStats: StatDef[] = [
    {
      label: "still open",
      value: stats.stillOpen,
      hint: "Carried over from previous nights and not yet resolved.",
      className:
        "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    },
    {
      label: "resolved overnight",
      value: stats.newlyResolved,
      hint: "Were open before and got handled overnight.",
      className:
        "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    },
    {
      label: "new tonight",
      value: stats.newTonight,
      hint: "First appeared on the most recent shift.",
      className:
        "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400",
    },
  ];

  return (
    <div className="space-y-6">
      <BackLink id={id} />

      {/* Hero */}
      <Card className="overflow-hidden border-l-4 border-l-amber-500">
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <Sunrise className="h-3.5 w-3.5 text-amber-500" />
                Morning handover · {handover.hotelName} ·{" "}
                {formatShiftDate(handover.shiftDate)}
              </p>
              <h1 className="text-xl font-semibold leading-snug sm:text-2xl">
                {handover.headline}
              </h1>
              <p className="max-w-prose text-sm text-muted-foreground">
                Reconciled from the night&apos;s front-desk events. Every line
                below traces back to what staff actually logged.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <HowToRead />
            </div>
          </div>

          {/* Summary strip */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                What to do
              </p>
              <div className="flex flex-wrap gap-1.5">
                {actStats.map((s) => (
                  <StatChip key={s.label} stat={s} />
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Vs. previous nights
              </p>
              <div className="flex flex-wrap gap-1.5">
                {vsStats.map((s) => (
                  <StatChip key={s.label} stat={s} />
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="brief">
        <TabsList>
          <TabsTrigger value="brief">Brief</TabsTrigger>
          <TabsTrigger value="markdown">Raw markdown</TabsTrigger>
        </TabsList>

        <TabsContent value="brief" className="space-y-8 pt-2">
          {handover.sections.map((section) => {
            const meta = SECTION_META[section.key];
            const Icon = meta.icon;
            return (
              <section key={section.key}>
                <div className="mb-3 flex items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      meta.accentBg,
                    )}
                  >
                    <Icon className={cn("h-4 w-4", meta.accentText)} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-semibold">{meta.label}</h2>
                      <Badge variant="secondary" className="text-xs">
                        {section.items.length}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {meta.description}
                    </p>
                  </div>
                </div>
                {section.items.length === 0 ? (
                  <p className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
                    Nothing in this section tonight.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {section.items.map((item) => (
                      <HandoverItemCard
                        key={item.id}
                        item={item}
                        sourceEvents={sourceEvents}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </TabsContent>

        <TabsContent value="markdown" className="pt-2">
          <Card>
            <CardContent className="pt-6">
              <p className="mb-3 text-xs text-muted-foreground">
                The plain-text version of this brief, ready to paste into a
                message or print.
              </p>
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-md bg-muted p-4 text-sm leading-relaxed">
                {handover.markdown}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Secondary: provenance */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs text-muted-foreground">
        <span className="font-mono">run {handover.runId}</span>
        <RunLogsSheet runId={handover.runId} />
      </div>
    </div>
  );
}

function BackLink({ id }: { id: string }) {
  return (
    <Link
      href={`/hotels/${id}`}
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" /> Back to hotel
    </Link>
  );
}
