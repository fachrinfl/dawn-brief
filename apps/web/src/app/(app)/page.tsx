"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BedDouble,
  Building2,
  CalendarRange,
  Fingerprint,
  ListChecks,
  Sunrise,
} from "lucide-react";

import { apiFetch } from "@/lib/api";
import type { HotelListItem } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function HotelImage({ hotel }: { hotel: HotelListItem }) {
  const asset = hotel.assets?.[0];
  if (!asset?.url) {
    return (
      <div className="flex h-44 w-full items-center justify-center bg-muted">
        <Building2 className="h-10 w-10 text-muted-foreground" />
      </div>
    );
  }
  return (
    // Arbitrary remote hosts; a plain <img> avoids next/image host config churn.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset.url}
      alt={asset.alt ?? hotel.name}
      className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

function Explainer() {
  return (
    <Card className="overflow-hidden border-l-4 border-l-amber-500 bg-gradient-to-br from-amber-500/5 to-transparent">
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
            <Sunrise className="h-5 w-5 text-amber-500" />
          </span>
          <div className="space-y-3">
            <div>
              <h1 className="text-xl font-semibold sm:text-2xl">
                The night shift, briefed for your morning.
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                dawn-brief turns each night&apos;s front-desk events into a
                morning handover — what to act on first, what&apos;s pending,
                and what needs a human. Every line traces back to the logged
                source.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <ListChecks className="h-3.5 w-3.5" />
                Action-first, grouped by urgency
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarRange className="h-3.5 w-3.5" />
                Reconciled across multiple nights
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Fingerprint className="h-3.5 w-3.5" />
                Grounded — nothing invented
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function HotelsPage() {
  const [hotels, setHotels] = useState<HotelListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<HotelListItem[]>("/hotels")
      .then(setHotels)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-6">
      <Explainer />

      <div>
        <h2 className="text-lg font-semibold">Your properties</h2>
        <p className="text-sm text-muted-foreground">
          Select a hotel to read its night-shift handovers.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Could not load hotels</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!hotels && !error && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 w-full rounded-xl" />
          ))}
        </div>
      )}

      {hotels && hotels.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <Building2 className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium">No hotels yet</p>
            <p className="text-sm text-muted-foreground">
              Once a property is set up, its handovers will appear here.
            </p>
          </CardContent>
        </Card>
      )}

      {hotels && hotels.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hotels.map((hotel) => (
            <Link key={hotel.id} href={`/hotels/${hotel.id}`} className="group">
              <Card className="flex h-full flex-col overflow-hidden p-0 transition-all hover:border-foreground/30 hover:shadow-md">
                <div className="overflow-hidden">
                  <HotelImage hotel={hotel} />
                </div>
                <CardContent className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h3 className="font-semibold leading-tight">{hotel.name}</h3>
                    <p className="text-sm text-muted-foreground">{hotel.city}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="gap-1 font-normal">
                      <BedDouble className="h-3 w-3" />
                      {hotel.rooms} rooms
                    </Badge>
                    <Badge variant="secondary" className="gap-1 font-normal">
                      <CalendarRange className="h-3 w-3" />
                      {hotel._count.handovers}{" "}
                      {hotel._count.handovers === 1 ? "night" : "nights"} of
                      handovers
                    </Badge>
                    <Badge variant="secondary" className="gap-1 font-normal">
                      <Activity className="h-3 w-3" />
                      {hotel._count.events} events
                    </Badge>
                  </div>
                  <span className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-medium text-foreground/80 transition-colors group-hover:text-foreground">
                    Read handovers
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
