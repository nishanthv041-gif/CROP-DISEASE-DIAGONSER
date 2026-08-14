"use client";

import React from "react";
import { useAuth } from "@/lib/auth-context";
import { Globe } from "lucide-react";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { language, setLanguage } = useAuth();

  return (
    <div className={`inline-flex items-center bg-slate-900/80 border border-slate-800 rounded-full p-1 shadow-sm backdrop-blur-md ${className}`}>
      <Globe className="w-3.5 h-3.5 text-emerald-400 ml-2 mr-1" />
      <button
        type="button"
        onClick={() => setLanguage("en")}
        className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-all duration-200 ${
          language === "en"
            ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage("ta")}
        className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-all duration-200 ${
          language === "ta"
            ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        தமிழ்
      </button>
    </div>
  );
}
