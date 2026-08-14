"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api";
import { Crop } from "@/types";
import { Sprout, Search, BookOpen, ArrowRight, ShieldCheck } from "lucide-react";

export default function CropsPage() {
  const { t } = useAuth();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchCrops = async () => {
      setLoading(true);
      try {
        const data = await apiRequest<Crop[]>("/api/crops");
        setCrops(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchCrops();
  }, []);

  const filteredCrops = crops.filter((c) =>
    c.crop_name.toLowerCase().includes(search.toLowerCase()) ||
    c.scientific_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header title={t.cropsTitle} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <Sprout className="w-7 h-7 text-emerald-400" />
              {t.cropsTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t.cropsSubtitle}
            </p>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Search crops..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-64"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          </div>
        </div>

        {/* Crops Grid */}
        {loading ? (
          <div className="p-16 text-center text-slate-500 text-xs animate-pulse">
            Loading agricultural crop encyclopedia...
          </div>
        ) : filteredCrops.length === 0 ? (
          <div className="p-16 text-center text-slate-400 text-xs">
            No crops matched your search term.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCrops.map((crop) => (
              <div
                key={crop.id}
                className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl hover:border-emerald-500/40 transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={crop.image_url || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500"}
                    alt={crop.crop_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-bold text-emerald-400 border border-slate-800">
                    {crop.disease_count || 0} Pathologies
                  </div>
                </div>

                <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {crop.crop_name}
                    </h3>
                    <p className="text-xs text-slate-400 italic font-serif">
                      {crop.scientific_name || "Agricultural Cultivar"}
                    </p>
                    <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                      {crop.description || "Crucial agricultural crop with multiple identified pathological conditions in the PlantVillage repository."}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                    <Link
                      href={`/dashboard/diseases?crop_id=${crop.id}`}
                      className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                    >
                      {t.viewDiseasesBtn} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/dashboard/detect"
                      className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                    >
                      Scan Leaf
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
