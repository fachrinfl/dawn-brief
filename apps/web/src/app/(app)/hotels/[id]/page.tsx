"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { Handover } from "@dawn-brief/shared";

import { apiFetch } from "@/lib/api";
import type { HotelDetail, HotelHandoverSummary } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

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
      <Alert variant="destructive">
        <AlertTitle>Could not load hotel</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!hotel) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All hotels
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{hotel.name}</h1>
          <p className="text-sm text-muted-foreground">
            {hotel.city} · {hotel.rooms} rooms · {hotel.timezone}
          </p>
        </div>
        <Button onClick={generate} disabled={generating}>
          {generating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          Generate handover
        </Button>
      </div>

      <Separator />

      <div>
        <h2 className="mb-3 text-lg font-medium">Handovers</h2>
        {hotel.handovers.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No handovers yet. Use “Generate handover” to create one.
          </p>
        ) : (
          <div className="space-y-3">
            {hotel.handovers.map((h: HotelHandoverSummary) => (
              <Link
                key={h.shiftDate}
                href={`/hotels/${id}/handovers/${h.shiftDate}`}
                className="block"
              >
                <Card className="transition-colors hover:border-foreground/30">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-3">
                      <CardTitle className="text-base">
                        {formatDate(h.shiftDate)}
                      </CardTitle>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2">
                    <p className="text-sm">{h.headline}</p>
                    <Badge variant="outline" className="w-fit font-mono text-xs">
                      run {h.runId}
                    </Badge>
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
