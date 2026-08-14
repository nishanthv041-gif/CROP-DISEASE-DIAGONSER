"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard,
  ScanLine,
  History,
  Sprout,
  BookOpenCheck,
  Bot,
  ShieldAlert,
  UserCheck,
  LogOut,
  Leaf,
  ChevronRight
} from "lucide-react";

export function Sidebar({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const { user, t, logout } = useAuth();

  const navItems = [
    {
      name: t.dashboard,
      href: "/dashboard",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      name: t.diseaseDetection,
      href: "/dashboard/detect",
      icon: ScanLine,
      highlight: true,
    },
    {
      name: t.history,
      href: "/dashboard/history",
      icon: History,
    },
    {
      name: t.cropInfo,
      href: "/dashboard/crops",
      icon: Sprout,
    },
    {
      name: t.diseaseInfo,
      href: "/dashboard/diseases",
      icon: BookOpenCheck,
    },
    {
      name: t.aiAssistant,
      href: "/dashboard/assistant",
      icon: Bot,
    },
    ...(user?.role === "admin"
      ? [
          {
            name: t.adminDashboard,
            href: "/dashboard/admin",
            icon: ShieldAlert,
          },
        ]
      : []),
    {
      name: t.profile,
      href: "/dashboard/profile",
      icon: UserCheck,
    },
  ];

  return (
    <aside className={`flex flex-col justify-between w-64 bg-slate-950/90 border-r border-slate-800/80 backdrop-blur-xl h-screen sticky top-0 ${className}`}>
      {/* Top Brand */}
      <div className="p-6">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-all">
            <Leaf className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <h1 className="font-extrabold text-base tracking-tight text-white flex items-center gap-1">
              CropAI <span className="text-emerald-400">Hub</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
              Field Diagnostics
            </p>
          </div>
        </Link>

        {/* Navigation list */}
        <nav className="mt-8 space-y-1.5">
          {navItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-emerald-500/15 to-emerald-500/5 text-emerald-400 border border-emerald-500/30 shadow-sm"
                    : item.highlight
                    ? "text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-300"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? "text-emerald-400" : "text-slate-400"}`} />
                  <span>{item.name}</span>
                </div>
                {item.highlight && !isActive && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile card & Sign out */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center justify-between gap-3 mb-3 px-2">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-sm shrink-0 overflow-hidden">
              {user?.profile_image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.profile_image} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user?.name?.[0]?.toUpperCase() || "F"
              )}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-white truncate">{user?.name || "Farmer"}</p>
              <p className="text-[10px] text-slate-400 truncate">{user?.phone || user?.email || "Signed In"}</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors border border-red-500/20"
        >
          <LogOut className="w-3.5 h-3.5" />
          {t.logout}
        </button>
      </div>
    </aside>
  );
}
