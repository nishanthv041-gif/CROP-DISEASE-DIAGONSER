"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { LanguageToggle } from "@/components/language-toggle";
import {
  Bell,
  ScanLine,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  Sparkles,
  ShieldCheck
} from "lucide-react";

export function Header({ title }: { title?: string }) {
  const { user, t, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-6 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80">
      {/* Title / Breadcrumb */}
      <div className="flex items-center gap-3">
        <span className="text-base font-bold text-white tracking-tight">
          {title || t.dashboard}
        </span>
        {user?.role === "admin" && (
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <ShieldCheck className="w-3 h-3" />
            ADMIN
          </span>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/detect"
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500 text-slate-950 text-xs font-bold shadow-md shadow-emerald-500/20 hover:scale-105 transition-all"
        >
          <ScanLine className="w-3.5 h-3.5" />
          {t.heroScanNow}
        </Link>

        <LanguageToggle />

        {/* Notifications Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-900 transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Farm Pathology Alerts
                </span>
                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  className="text-slate-400 hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <p className="font-semibold text-emerald-400">High Humidity Alert</p>
                  <p className="text-slate-400 mt-0.5 text-[11px]">
                    Tomato Late Blight conditions detected in nearby agricultural weather clusters.
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <p className="font-semibold text-amber-400">Bio-Remedy Scheduled</p>
                  <p className="text-slate-400 mt-0.5 text-[11px]">
                    Time for routine preventive copper fungicide or Neem oil scouting.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User avatar menu */}
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/profile"
            className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 text-xs font-bold overflow-hidden hover:border-emerald-500/50 transition-colors"
          >
            {user?.profile_image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.profile_image} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <UserIcon className="w-4 h-4 text-slate-400" />
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
