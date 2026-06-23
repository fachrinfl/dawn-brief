"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  FileText,
  Loader2,
  MapPin,
  Sparkles,
  Sunrise,
} from "lucide-react";
import { toast } from "sonner";
import type { Handover } from "@dawn-brief/shared";

import { apiFetch } from "@/lib/api";
import type { HotelDetail, HotelHandoverSummary } from "@/lib/types";
import { formatShiftDate } from "@/lib/handover-display";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function HotelDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [hotel, setHotel] = useState<HotelDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  function load() {
    apiFetch<HotelDetail>(`/hotels/${id}`)
      .then(setHotel)
      .catch((e) => setError(e.message));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function generate() {
    setGenerating(true);
    try {
      const handover = await apiFetch<Handover>(
        `/hotels/${id}/handovers/generate`,
        { method: "POST", body: {} },
      );
      toast.success(`Handover generated for ${handover.shiftDate}`);
      load();
      router.push(`/hotels/${id}/handovers/${handover.shiftDate}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  if (error) {
    return (
      <div className="space-y-4">
        <BackLink />
        <Alert variant="destructive">
          <AlertTitle>Could not load hotel</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="space-y-4">
        <BackLink />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  const latest = hotel.handovers[0];

  return (
    <div className="space-y-6">
      <BackLink />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{hotel.name}</h1>
          <p className="mt-0.5 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {hotel.city}
            </span>
            <span aria-hidden>·</span>
            <span>{hotel.rooms} rooms</span>
            <span aria-hidden>·</span>
            <span>{hotel.timezone}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {latest && (
            <Button asChild>
              <Link href={`/hotels/${id}/handovers/${latest.shiftDate}`}>
                <Sunrise className="mr-2 h-4 w-4" />
                Open latest handover
              </Link>
            </Button>
          )}
          <Button
            variant={latest ? "outline" : "default"}
            onClick={generate}
            disabled={generating}
          >
            {generating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Generate handover
          </Button>
        </div>
      </div>

      <Separator />

      <div>
        <h2 className="text-lg font-semibold">Handovers</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Each entry below is one morning&apos;s handover, most recent first.
          Open one to see what to act on first and the events behind it.
        </p>

        {hotel.handovers.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
              <FileText className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium">No handovers yet</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Use &ldquo;Generate handover&rdquo; to reconcile the latest
                night&apos;s events into a morning brief.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {hotel.handovers.map((h: HotelHandoverSummary, i) => (
              <Link
                key={h.shiftDate}
                href={`/hotels/${id}/handovers/${h.shiftDate}`}
                className="group block"
              >
                <Card className="border-l-4 border-l-amber-500/70 transition-all hover:border-foreground/30 hover:shadow-sm">
                  <CardContent className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">
                          {formatShiftDate(h.shiftDate)}
                        </span>
                        {i === 0 && (
                          <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-700 dark:text-amber-400">
                            Latest
                          </span>
                        )}
                      </div>
                      <p className="truncate text-sm text-muted-foreground">
                        {h.headline}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                      <span className="hidden sm:inline">Read</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" /> All hotels
    </Link>
  );
}
