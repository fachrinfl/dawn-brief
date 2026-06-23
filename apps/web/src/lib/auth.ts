"use client";

import type { AuthUser } from "./types";

const TOKEN_KEY = "dawn-brief.token";
const USER_KEY = "dawn-brief.user";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

// Cache the parsed user so getUser() returns a STABLE reference until the raw
// localStorage value changes. Required: useSyncExternalStore (in TopNav) compares
// snapshots by Object.is, so returning a fresh object each call causes an
// infinite re-render loop ("This page couldn't load").
let cachedRaw: string | null = null;
let cachedUser: AuthUser | null = null;

export function getUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (raw === cachedRaw) return cachedUser;
  cachedRaw = raw;
  if (!raw) {
    cachedUser = null;
  } else {
    try {
      cachedUser = JSON.parse(raw) as AuthUser;
    } catch {
      cachedUser = null;
    }
  }
  return cachedUser;
}

export function setSession(token: string, user: AuthUser): void {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

export function isAuthenticated(): boolean {
  return getToken() !== null;
}
