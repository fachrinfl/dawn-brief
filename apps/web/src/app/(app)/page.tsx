"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, CalendarRange, BedDouble, Activity } from "lucide-react";

import { apiFetch } from "@/lib/api";
import type { HotelListItem } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function HotelImage({ hotel }: { hotel: HotelListItem }) {
  const asset = hotel.assets?.[0];
  if (!asset?.url) {
    return (
      <div className="flex h-40 w-full items-center justify-center rounded-t-lg bg-muted">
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
      className="h-40 w-full rounded-t-lg object-cover"
    />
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
      <div>
        <h1 className="text-2xl font-semibold">Hotels</h1>
        <p className="text-sm text-muted-foreground">
          Pick a property to read its night-shift handovers.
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
            <Skeleton key={i} className="h-72 w-full rounded-lg" />
          ))}
        </div>
      )}

      {hotels && hotels.length === 0 && (
        <p className="text-sm text-muted-foreground">No hotels yet.</p>
      )}

      {hotels && hotels.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hotels.map((hotel) => (
            <Link key={hotel.id} href={`/hotels/${hotel.id}`} className="group">
              <Card className="overflow-hidden p-0 transition-colors group-hover:border-foreground/30">
                <HotelImage hotel={hotel} />
                <CardHeader className="pt-4">
                  <CardTitle className="text-base">{hotel.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{hotel.city}</p>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2 pb-4">
                  <Badge variant="secondary" className="gap-1">
                    <BedDouble className="h-3 w-3" />
                    {hotel.rooms} rooms
                  </Badge>
                  <Badge variant="secondary" className="gap-1">
                    <CalendarRange className="h-3 w-3" />
                    {hotel._count.handovers} handovers
                  </Badge>
                  <Badge variant="secondary" className="gap-1">
                    <Activity className="h-3 w-3" />
                    {hotel._count.events} events
                  </Badge>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
