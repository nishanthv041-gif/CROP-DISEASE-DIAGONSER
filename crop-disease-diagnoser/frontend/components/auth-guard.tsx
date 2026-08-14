"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Leaf, Loader2 } from "lucide-react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !token) {
      router.push(`/auth?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [user, token, isLoading, router, pathname]);

  if (isLoading || !token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
          <Leaf className="w-7 h-7 text-emerald-400 absolute animate-pulse" />
        </div>
        <p className="mt-4 text-slate-400 text-sm font-medium animate-pulse">
          Authenticating Farmer Session...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
