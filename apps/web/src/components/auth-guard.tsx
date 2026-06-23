"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";

const emptySubscribe = () => () => {};

/**
 * Client-side gate. We read auth state via useSyncExternalStore so the server
 * render (and first client paint) shows a skeleton, then the client resolves
 * the real value. If there's no token, bounce to /login.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  // null = not yet known (SSR / first paint), boolean = resolved on client.
  const authed = useSyncExternalStore<boolean | null>(
    emptySubscribe,
    () => isAuthenticated(),
    () => null,
  );

  useEffect(() => {
    if (authed === false) router.replace("/login");
  }, [authed, router]);

  if (authed !== true) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return <>{children}</>;
}
