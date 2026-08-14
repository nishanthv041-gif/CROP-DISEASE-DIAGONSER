"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api";
import { AdminStats } from "@/types";
import { formatDate, getSeverityBadgeColor } from "@/lib/utils";
import {
  ShieldAlert,
  Users,
  ScanLine,
  Sprout,
  Activity,
  Cpu,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Lock
} from "lucide-react";

export default function AdminPage() {
  const { user, t } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      setLoading(true);
      try {
        const data = await apiRequest<AdminStats>("/api/admin/stats");
        setStats(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-4">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Admin Privileges Required</h2>
        <p className="text-xs text-slate-400 mt-2 max-w-sm">
          Your account does not have access to the administrative analytics portal.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header title={t.adminTitle} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            Admin Telemetry Center
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t.adminTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t.adminSubtitle}
          </p>
        </div>

        {loading || !stats ? (
          <div className="p-16 text-center text-slate-500 text-xs animate-pulse">
            Compiling system telemetry metrics...
          </div>
        ) : (
          <>
            {/* Overview Counters */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">Total Registered Users</span>
                  <Users className="w-5 h-5 text-blue-400" />
                </div>
                <p className="text-3xl font-extrabold text-white mt-3">
                  {stats.overview.total_users}
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">Total Inference Invocations</span>
                  <ScanLine className="w-5 h-5 text-emerald-400" />
                </div>
                <p className="text-3xl font-extrabold text-emerald-400 mt-3">
                  {stats.overview.total_predictions}
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">Model F1 Accuracy</span>
                  <TrendingUp className="w-5 h-5 text-teal-400" />
                </div>
                <p className="text-3xl font-extrabold text-teal-300 mt-3">
                  {stats.overview.f1_score}%
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">Average Confidence</span>
                  <Cpu className="w-5 h-5 text-purple-400" />
                </div>
                <p className="text-3xl font-extrabold text-purple-400 mt-3">
                  {stats.overview.average_confidence}%
                </p>
              </div>
            </div>

            {/* Neural Model Performance Metrics Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-emerald-400" />
                  Neural Network Evaluation Benchmarks
                </h3>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-500/30">
                  {stats.overview.architecture}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
                  <p className="text-xs font-semibold text-slate-400">{t.modelPrecision}</p>
                  <p className="text-2xl font-black text-emerald-400 mt-2 font-mono">
                    {stats.overview.model_precision}%
                  </p>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full mt-3 overflow-hidden">
                    <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${stats.overview.model_precision}%` }} />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
                  <p className="text-xs font-semibold text-slate-400">{t.modelRecall}</p>
                  <p className="text-2xl font-black text-teal-300 mt-2 font-mono">
                    {stats.overview.model_recall}%
                  </p>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full mt-3 overflow-hidden">
                    <div className="h-full bg-teal-400 rounded-full" style={{ width: `${stats.overview.model_recall}%` }} />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
                  <p className="text-xs font-semibold text-slate-400">{t.f1Score}</p>
                  <p className="text-2xl font-black text-purple-400 mt-2 font-mono">
                    {stats.overview.f1_score}%
                  </p>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full mt-3 overflow-hidden">
                    <div className="h-full bg-purple-400 rounded-full" style={{ width: `${stats.overview.f1_score}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Disease Distribution Bars */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Prevalent Diseases */}
              <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-amber-400" />
                  {t.topDiseasesChart}
                </h3>
                <div className="space-y-3">
                  {stats.top_diseases.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">No disease distribution logged yet.</p>
                  ) : (
                    stats.top_diseases.map((d, i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-300">{d.name}</span>
                          <span className="text-amber-400 font-mono font-bold">{d.count} scans</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-400 rounded-full"
                            style={{
                              width: `${Math.min(100, Math.max(10, (d.count / (stats.overview.total_predictions || 1)) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Top Scanned Crops */}
              <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-emerald-400" />
                  {t.topCropsChart}
                </h3>
                <div className="space-y-3">
                  {stats.top_crops.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">No crop activity logged yet.</p>
                  ) : (
                    stats.top_crops.map((c, i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-300">{c.name}</span>
                          <span className="text-emerald-400 font-mono font-bold">{c.count} scans</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-400 rounded-full"
                            style={{
                              width: `${Math.min(100, Math.max(10, (c.count / (stats.overview.total_predictions || 1)) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
