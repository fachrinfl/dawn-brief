// View-model types for the dashboard API responses. Domain types come from
// @dawn-brief/shared; here we describe the exact response shapes the API
// returns for the list/detail endpoints (which include relations/_counts).

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface HotelAsset {
  url: string;
  alt: string | null;
  credit: string | null;
}

export interface HotelListItem {
  id: string;
  name: string;
  city: string;
  rooms: number;
  timezone: string;
  assets: HotelAsset[];
  _count: { handovers: number; events: number };
}

export interface HotelHandoverSummary {
  shiftDate: string;
  headline: string;
  generatedAt: string;
  runId: string;
}

export interface HotelDetail {
  id: string;
  name: string;
  city: string;
  rooms: number;
  timezone: string;
  assets: HotelAsset[];
  handovers: HotelHandoverSummary[];
}

export interface RunLog {
  stage: string;
  level: "debug" | "info" | "warn" | "error";
  message: string;
  contextJson?: Record<string, unknown> | null;
  at: string;
}
