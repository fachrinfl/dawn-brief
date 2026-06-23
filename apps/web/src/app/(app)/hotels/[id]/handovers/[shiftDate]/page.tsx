"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Handover } from "@dawn-brief/shared";

import { apiFetch } from "@/lib/api";
import { SECTION_META } from "@/lib/handover-display";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { HandoverItemCard } from "@/components/handover-item-card";
import { RunLogsSheet } from "@/components/run-logs-sheet";

function StatBadge({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={`gap-1.5 ${className ?? ""}`}>
      <span className="font-semibold">{value}</span>
      <span className="text-xs font-normal">{label}</span>
    </Badge>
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
          <AlertTitle>Could not load handover</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!handover) {
    return (
      <div className="space-y-4">
        <BackLink id={id} />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const { stats } = handover;

  return (
    <div className="space-y-6">
      <BackLink id={id} />

      {/* Headline banner */}
      <Card className="border-l-4 border-l-amber-500">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {handover.hotelName} · {handover.shiftDate}
              </p>
              <h1 className="mt-1 text-xl font-semibold">{handover.headline}</h1>
            </div>
            <RunLogsSheet runId={handover.runId} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <StatBadge
              label="critical"
              value={stats.critical}
              className="border-red-500/40 text-red-600 dark:text-red-400"
            />
            <StatBadge
              label="attention"
              value={stats.attention}
              className="border-amber-500/40 text-amber-700 dark:text-amber-400"
            />
            <StatBadge label="fyi" value={stats.fyi} />
            <StatBadge
              label="flagged"
              value={stats.flagged}
              className="border-dashed"
            />
            <Separator orientation="vertical" className="h-6" />
            <StatBadge label="still open" value={stats.stillOpen} />
            <StatBadge label="newly resolved" value={stats.newlyResolved} />
            <StatBadge label="new tonight" value={stats.newTonight} />
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="brief">
        <TabsList>
          <TabsTrigger value="brief">Brief</TabsTrigger>
          <TabsTrigger value="markdown">Raw markdown</TabsTrigger>
        </TabsList>

        <TabsContent value="brief" className="space-y-6">
          {handover.sections.map((section) => {
            const meta = SECTION_META[section.key];
            return (
              <section key={section.key}>
                <div className="mb-3 flex items-center gap-2">
                  <span aria-hidden>{meta.icon}</span>
                  <h2 className="text-lg font-medium">{section.title}</h2>
                  <Badge variant="secondary" className="text-xs">
                    {section.items.length}
                  </Badge>
                </div>
                {section.items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nothing here.</p>
                ) : (
                  <div className="space-y-3">
                    {section.items.map((item) => (
                      <HandoverItemCard key={item.id} item={item} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </TabsContent>

        <TabsContent value="markdown">
          <Card>
            <CardContent className="pt-6">
              <pre className="overflow-x-auto whitespace-pre-wrap text-sm leading-relaxed">
                {handover.markdown}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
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
