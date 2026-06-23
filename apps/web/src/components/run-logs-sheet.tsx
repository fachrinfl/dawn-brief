"use client";

import { useState } from "react";
import { ScrollText } from "lucide-react";

import { apiFetch } from "@/lib/api";
import type { RunLog } from "@/lib/types";
import { formatLogTime } from "@/lib/handover-display";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const LEVEL_CLASS: Record<RunLog["level"], string> = {
  debug: "border-muted-foreground/30 bg-muted text-muted-foreground",
  info: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  warn: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  error: "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400",
};

export function RunLogsSheet({ runId }: { runId: string }) {
  const [logs, setLogs] = useState<RunLog[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  function onOpenChange(open: boolean) {
    if (open && !loaded) {
      setLoaded(true);
      apiFetch<RunLog[]>(`/runs/${runId}/logs`)
        .then(setLogs)
        .catch((e) => setError(e.message));
    }
  }

  return (
    <Sheet onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">
          <ScrollText className="mr-2 h-4 w-4" />
          Provenance / run logs
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Run provenance</SheetTitle>
          <SheetDescription className="font-mono text-xs">
            run {runId}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}

          {!logs && !error && (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          )}

          {logs && logs.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No log entries for this run.
            </p>
          )}

          {logs && logs.length > 0 && (
            <ol className="relative space-y-4 border-l pl-4">
              {logs.map((log, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[1.30rem] top-1.5 h-2 w-2 rounded-full bg-foreground/40" />
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="font-mono text-xs">
                      {log.stage}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`text-xs ${LEVEL_CLASS[log.level]}`}
                    >
                      {log.level}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatLogTime(log.at)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm">{log.message}</p>
                  {log.contextJson &&
                    Object.keys(log.contextJson).length > 0 && (
                      <pre className="mt-1 overflow-x-auto rounded bg-muted p-2 text-xs text-muted-foreground">
                        {JSON.stringify(log.contextJson, null, 2)}
                      </pre>
                    )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
