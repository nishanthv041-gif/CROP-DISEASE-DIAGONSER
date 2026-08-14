"use client";

import React, { useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { Sidebar } from "@/components/sidebar";
import { Menu, X, Leaf } from "lucide-react";
import { LanguageToggle } from "@/components/language-toggle";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-950 flex">
        {/* Desktop Sidebar */}
        <Sidebar className="hidden lg:flex" />

        {/* Mobile Sidebar Overlay */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative w-72 bg-slate-950 z-50 flex flex-col h-full shadow-2xl">
              <div className="flex items-center justify-between p-4 border-b border-slate-800">
                <span className="font-extrabold text-white text-sm flex items-center gap-2">
                  <Leaf className="w-4 h-4 text-emerald-400" />
                  CropAI Hub
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto" onClick={() => setMobileSidebarOpen(false)}>
                <Sidebar className="w-full h-auto border-r-0" />
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile Top Header bar */}
          <div className="lg:hidden flex items-center justify-between p-4 bg-slate-950/90 border-b border-slate-800 sticky top-0 z-30 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-white text-sm">
              CropAI <span className="text-emerald-400">Diagnoser</span>
            </span>
            <LanguageToggle />
          </div>

          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
