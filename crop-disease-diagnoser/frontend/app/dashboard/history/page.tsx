"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api";
import { PredictionResponse } from "@/types";
import { formatDate, getSeverityBadgeColor } from "@/lib/utils";
import {
  getUserPredictionsFromFirestore,
  deletePredictionFromFirestore
} from "@/lib/firebase/firestore";
import {
  History,
  Search,
  Filter,
  Eye,
  Trash2,
  Calendar,
  AlertTriangle,
  Printer,
  Sparkles,
  Sprout
} from "lucide-react";

export default function HistoryPage() {
  const { user, t } = useAuth();
  const [scans, setScans] = useState<PredictionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedScan, setSelectedScan] = useState<PredictionResponse | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      let combinedScans: PredictionResponse[] = [];

      // 1. Fetch from Firestore if user is authenticated
      if (user?.id) {
        try {
          const firestoreRecords = await getUserPredictionsFromFirestore(user.id);
          combinedScans = firestoreRecords.map((r) => ({
            id: r.predictionId,
            crop: r.cropName,
            crop_name: r.cropName,
            disease: r.diseaseName,
            disease_name: r.diseaseName,
            confidence: r.confidence,
            status: r.status,
            severity: r.severity,
            image_url: r.imageUrl,
            heatmap_url: r.heatmapUrl,
            clinical_info: r.clinicalInfo,
            top_predictions: r.topPredictions,
            user_notes: r.userNotes,
            created_at: r.createdAt,
          }));
        } catch (fsErr) {
          console.warn("Firestore history fetch notice:", fsErr);
        }
      }

      // 2. Fallback / supplementary query from Backend REST API
      if (combinedScans.length === 0) {
        let endpoint = "/api/predictions?limit=100";
        if (filterStatus !== "all") {
          endpoint += `&status=${filterStatus}`;
        }
        if (search.trim()) {
          endpoint += `&crop=${encodeURIComponent(search.trim())}`;
        }
        const apiData = await apiRequest<PredictionResponse[]>(endpoint);
        combinedScans = apiData;
      }

      // Apply client-side filters
      let filtered = combinedScans;
      if (filterStatus !== "all") {
        filtered = filtered.filter((s) => s.status?.toLowerCase() === filterStatus.toLowerCase());
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        filtered = filtered.filter(
          (s) =>
            (s.crop || s.crop_name || "").toLowerCase().includes(q) ||
            (s.disease || s.disease_name || "").toLowerCase().includes(q)
        );
      }

      setScans(filtered);
    } catch (e) {
      console.error("Error loading scan history:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user, filterStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleDeleteScan = async (id: string) => {
    if (window.confirm(t.deleteScanConfirm)) {
      try {
        if (user?.id) {
          await deletePredictionFromFirestore(user.id, id).catch(() => {});
        }
        await apiRequest(`/api/predictions/${id}`, { method: "DELETE" }).catch(() => {});
        setScans((prev) => prev.filter((s) => s.id !== id));
        if (selectedScan?.id === id) {
          setSelectedScan(null);
        }
      } catch (e) {
        console.error("Delete failed:", e);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header title={t.historyTitle} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <History className="w-7 h-7 text-emerald-400" />
              {t.historyTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t.historySubtitle}
            </p>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder={t.searchCropPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-64"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </form>

            <div className="inline-flex bg-slate-900 p-1 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => setFilterStatus("all")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                  filterStatus === "all"
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.filterAll}
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("Healthy")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                  filterStatus === "Healthy"
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.filterHealthy}
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("Diseased")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                  filterStatus === "Diseased"
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.filterDiseased}
              </button>
            </div>
          </div>
        </div>

        {/* History Table */}
        <div className="rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl overflow-hidden">
          {loading ? (
            <div className="p-16 text-center text-slate-500 text-xs animate-pulse">
              Retrieving scan history records from Cloud Firestore...
            </div>
          ) : scans.length === 0 ? (
            <div className="p-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 mx-auto">
                <History className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-300">No records found</p>
              <p className="text-xs text-slate-500">
                Try clearing search filters or scanning a new leaf.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[10px]">
                  <tr>
                    <th className="px-6 py-4">Foliage</th>
                    <th className="px-6 py-4">{t.crop}</th>
                    <th className="px-6 py-4">{t.disease}</th>
                    <th className="px-6 py-4">{t.confidence}</th>
                    <th className="px-6 py-4">{t.severity}</th>
                    <th className="px-6 py-4">{t.date}</th>
                    <th className="px-6 py-4 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {scans.map((scan) => {
                    const rawImg = scan.image_url || scan.image_path || "";
                    const fullImg = rawImg.startsWith("http")
                      ? rawImg
                      : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}${rawImg}`;

                    return (
                      <tr key={scan.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="px-6 py-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={fullImg}
                            alt={scan.crop || scan.crop_name || "Leaf"}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-800 bg-slate-950"
                          />
                        </td>
                        <td className="px-6 py-4 font-bold text-white">
                          {scan.crop || scan.crop_name}
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-200">
                          {scan.disease || scan.disease_name}
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-emerald-400">
                          {scan.confidence}%
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getSeverityBadgeColor(
                              scan.severity
                            )}`}
                          >
                            {scan.severity || "Moderate"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {formatDate(scan.created_at)}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setSelectedScan(scan)}
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors inline-flex items-center gap-1 font-semibold text-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteScan(scan.id)}
                            className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/20 transition-colors inline-flex items-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detail Dialog */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h4 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-emerald-400" />
                  {selectedScan.crop || selectedScan.crop_name} — {selectedScan.disease || selectedScan.disease_name}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Assessed on {formatDate(selectedScan.created_at)} • Confidence: {selectedScan.confidence}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="aspect-square rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    (selectedScan.image_url || selectedScan.image_path || "").startsWith("http")
                      ? (selectedScan.image_url || selectedScan.image_path || "")
                      : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}${selectedScan.image_url || selectedScan.image_path || ""}`
                  }
                  alt="Original scan"
                  className="w-full h-full object-cover"
                />
              </div>

              {(selectedScan.heatmap_url || selectedScan.heatmap_path) ? (
                <div className="aspect-square rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      (selectedScan.heatmap_url || selectedScan.heatmap_path)!.startsWith("http")
                        ? (selectedScan.heatmap_url || selectedScan.heatmap_path)!
                        : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}${selectedScan.heatmap_url || selectedScan.heatmap_path}`
                    }
                    alt="Grad-CAM heatmap"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 bg-slate-950/80 px-2 py-0.5 rounded text-[10px] font-bold text-emerald-300">
                    Grad-CAM Attention
                  </span>
                </div>
              ) : (
                <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 flex items-center justify-center text-xs text-slate-500">
                  Heatmap not generated
                </div>
              )}
            </div>

            {selectedScan.user_notes && (
              <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-300">
                <span className="font-bold text-emerald-400">Farmer Notes: </span>
                {selectedScan.user_notes}
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Report
              </button>
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
