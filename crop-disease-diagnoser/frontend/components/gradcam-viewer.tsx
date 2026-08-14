"use client";

import React, { useState } from "react";
import { Sparkles, Eye, Layers, Info } from "lucide-react";

interface GradcamViewerProps {
  originalImageUrl?: string;
  heatmapImageUrl?: string;
  cropName?: string;
  diseaseName?: string;
}

export function GradcamViewer({
  originalImageUrl = "",
  heatmapImageUrl,
  cropName = "Crop",
  diseaseName = "Disease",
}: GradcamViewerProps) {
  const [opacity, setOpacity] = useState<number>(75);
  const [viewMode, setViewMode] = useState<"blend" | "side-by-side">("blend");

  const fullOriginalUrl = originalImageUrl.startsWith("http")
    ? originalImageUrl
    : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}${originalImageUrl}`;

  const fullHeatmapUrl = heatmapImageUrl
    ? heatmapImageUrl.startsWith("http")
      ? heatmapImageUrl
      : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}${heatmapImageUrl}`
    : fullOriginalUrl;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            Explainable AI — Grad-CAM Heatmap
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Spatial attention map highlights lesion spots that triggered the <span className="text-emerald-300 font-semibold">{cropName} - {diseaseName}</span> diagnosis.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="inline-flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("blend")}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
              viewMode === "blend"
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Layers className="w-3 h-3 inline mr-1" />
            Blend Overlay
          </button>
          <button
            type="button"
            onClick={() => setViewMode("side-by-side")}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
              viewMode === "side-by-side"
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Eye className="w-3 h-3 inline mr-1" />
            Side by Side
          </button>
        </div>
      </div>

      {/* Visual Canvas Area */}
      <div className="mt-5">
        {viewMode === "blend" ? (
          <div className="flex flex-col items-center">
            <div className="relative w-full max-w-md aspect-square rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-black">
              {/* Base Original Image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={fullOriginalUrl}
                alt="Original leaf"
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Heatmap Overlay with dynamic opacity */}
              {heatmapImageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={fullHeatmapUrl}
                  alt="Grad-CAM heatmap"
                  className="absolute inset-0 w-full h-full object-cover transition-opacity duration-75 pointer-events-none"
                  style={{ opacity: opacity / 100 }}
                />
              )}

              {/* Live Badge */}
              <div className="absolute top-3 left-3 bg-slate-950/75 border border-slate-800/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-300">
                {opacity === 0 ? "Original Leaf" : opacity === 100 ? "Full Grad-CAM Heatmap" : `Overlay (${opacity}%)`}
              </div>
            </div>

            {/* Opacity Range Slider */}
            <div className="w-full max-w-md mt-4 px-2 flex flex-col gap-2">
              <div className="flex justify-between text-xs font-semibold text-slate-400">
                <span>0% Original</span>
                <span className="text-emerald-400 font-bold">{opacity}% Heatmap Intensity</span>
                <span>100% Heatmap</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col items-center">
              <div className="relative w-full aspect-square rounded-2xl overflow-hidden border border-slate-800 shadow-lg bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={fullOriginalUrl}
                  alt="Original leaf"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-slate-950/75 px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-300">
                  Original Leaf Photo
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <div className="relative w-full aspect-square rounded-2xl overflow-hidden border border-slate-800 shadow-lg bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={fullHeatmapUrl}
                  alt="Grad-CAM heatmap"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-red-950/80 border border-red-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold text-red-300">
                  Attention Activation Zone
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Heatmap Legend */}
      <div className="mt-5 p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1.5 font-medium">
          <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Thermal Spectrum:</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-blue-400">Low Relevance (Blue)</span>
          <div className="w-24 h-2.5 rounded-full bg-gradient-to-r from-blue-600 via-yellow-400 to-red-600" />
          <span className="text-[10px] text-red-400">High Lesion Attention (Red)</span>
        </div>
      </div>
    </div>
  );
}
