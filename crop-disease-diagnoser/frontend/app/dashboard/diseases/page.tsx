"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/header";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api";
import { Disease, Crop } from "@/types";
import { getSeverityBadgeColor } from "@/lib/utils";
import {
  BookOpenCheck,
  Search,
  ChevronDown,
  ChevronUp,
  Loader2
} from "lucide-react";

function DiseasesContent() {
  const { t } = useAuth();
  const searchParams = useSearchParams();
  const cropIdParam = searchParams.get("crop_id") || "";

  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCrop, setSelectedCrop] = useState(cropIdParam);
  const [selectedSeverity, setSelectedSeverity] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [diseasesData, cropsData] = await Promise.all([
          apiRequest<Disease[]>("/api/diseases"),
          apiRequest<Crop[]>("/api/crops"),
        ]);
        setDiseases(diseasesData);
        setCrops(cropsData);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredDiseases = diseases.filter((d) => {
    const matchesCrop = selectedCrop ? d.crop_id === selectedCrop : true;
    const matchesSeverity = selectedSeverity !== "all" ? d.severity.toLowerCase() === selectedSeverity.toLowerCase() : true;
    const matchesSearch =
      d.disease_name.toLowerCase().includes(search.toLowerCase()) ||
      d.symptoms?.toLowerCase().includes(search.toLowerCase()) ||
      d.treatment?.toLowerCase().includes(search.toLowerCase());
    return matchesCrop && matchesSeverity && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <BookOpenCheck className="w-7 h-7 text-emerald-400" />
            {t.diseasesTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t.diseasesSubtitle}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search symptoms & remedies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-56"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          </div>

          {/* Crop Selector */}
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-2xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-semibold"
          >
            <option value="">All Crops</option>
            {crops.map((c) => (
              <option key={c.id} value={c.id}>
                {c.crop_name}
              </option>
            ))}
          </select>

          {/* Severity Selector */}
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-2xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-semibold"
          >
            <option value="all">All Severities</option>
            <option value="high">High Severity</option>
            <option value="moderate">Moderate Severity</option>
            <option value="none">Healthy Foliage</option>
          </select>
        </div>
      </div>

      {/* Diseases List / Cards */}
      {loading ? (
        <div className="p-16 text-center text-slate-500 text-xs animate-pulse">
          Loading pathological disease library...
        </div>
      ) : filteredDiseases.length === 0 ? (
        <div className="p-16 text-center text-slate-400 text-xs">
          No disease conditions matched the selected criteria.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredDiseases.map((d) => {
            const isExpanded = expandedId === d.id;

            return (
              <div
                key={d.id}
                className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-lg hover:border-slate-700 transition-all duration-200"
              >
                <div
                  onClick={() => setExpandedId(isExpanded ? null : d.id)}
                  className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 font-bold">
                      {d.disease_name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-bold text-white">
                          {d.crop_name} — {d.disease_name}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getSeverityBadgeColor(
                            d.severity
                          )}`}
                        >
                          {d.severity || "Moderate"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                        {d.symptoms || "Pathological condition recognized in agricultural pathology."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span className="text-xs font-semibold text-emerald-400">
                      {isExpanded ? "Collapse Guide" : "View Clinical Details"}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Expanded Pathology Accordion */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-2 border-t border-slate-800/80 bg-slate-950/40 text-xs space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Symptoms */}
                      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                        <p className="font-bold text-amber-400 uppercase tracking-wider text-[11px] mb-1">
                          Symptoms & Visual Lesions:
                        </p>
                        <p className="text-slate-300 leading-relaxed">
                          {d.symptoms || "No specific symptoms documented."}
                        </p>
                      </div>

                      {/* Causes */}
                      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                        <p className="font-bold text-purple-400 uppercase tracking-wider text-[11px] mb-1">
                          Pathogen & Underlying Causes:
                        </p>
                        <p className="text-slate-300 leading-relaxed">
                          {d.causes || "Fungal/bacterial pathogen spread via air or water splash."}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Prevention */}
                      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                        <p className="font-bold text-blue-400 uppercase tracking-wider text-[11px] mb-1">
                          Preventive Field Hygiene:
                        </p>
                        <p className="text-slate-300 leading-relaxed">
                          {d.prevention || "Maintain good plant spacing and certified seeds."}
                        </p>
                      </div>

                      {/* Treatment */}
                      <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30">
                        <p className="font-bold text-emerald-400 uppercase tracking-wider text-[11px] mb-1">
                          Recommended Biological & Chemical Treatments:
                        </p>
                        <p className="text-slate-200 leading-relaxed font-medium">
                          {d.treatment || "Apply copper fungicide spray as indicated."}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function DiseasesPage() {
  const { t } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header title={t.diseasesTitle} />
      <Suspense fallback={
        <div className="p-16 text-center text-slate-500 text-xs flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
          Loading diseases catalog...
        </div>
      }>
        <DiseasesContent />
      </Suspense>
    </div>
  );
}
