"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { useAuth } from "@/lib/auth-context";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ScanLine,
  Layers,
  HeartPulse,
  History,
  Bot,
  CheckCircle2,
  Sprout,
  TrendingUp,
  Cpu,
  ChevronRight,
  Leaf
} from "lucide-react";

export default function LandingPage() {
  const { t, user } = useAuth();

  const supportedCropsList = [
    { name: "Tomato", count: "10 Diseases", img: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500" },
    { name: "Potato", count: "3 Diseases", img: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500" },
    { name: "Corn (Maize)", count: "4 Diseases", img: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=500" },
    { name: "Apple", count: "4 Diseases", img: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500" },
    { name: "Grape", count: "4 Diseases", img: "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=500" },
    { name: "Pepper (Capsicum)", count: "2 Diseases", img: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=500" },
    { name: "Strawberry", count: "2 Diseases", img: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500" },
    { name: "Cotton", count: "2 Diseases", img: "https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=500" },
    { name: "Rice (Paddy)", count: "2 Diseases", img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500" },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950">
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32">
        {/* Background glow elements */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Hero Left Content */}
            <div className="lg:col-span-7 flex flex-col items-start space-y-6 text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs sm:text-sm font-semibold backdrop-blur-md">
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>{t.accuracyBadge}</span>
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
                {t.heroTitle.split(" ")[0]} <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500">{t.heroTitle.split(" ").slice(1).join(" ")}</span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                {t.heroSubtitle}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href={user ? "/dashboard/detect" : "/auth"}
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-extrabold text-base shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-105 transition-all duration-200"
                >
                  <ScanLine className="w-5 h-5" />
                  {t.heroScanNow}
                  <ArrowRight className="w-5 h-5" />
                </Link>

                <Link
                  href="#crops"
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-base transition-all duration-200 backdrop-blur-sm"
                >
                  {t.heroViewDemo}
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-slate-800/80 w-full flex items-center gap-6 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>PlantVillage Trained</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Explainable Grad-CAM</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>English & தமிழ்</span>
                </div>
              </div>
            </div>

            {/* Hero Right Visual Mockup */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden border border-slate-800/80 shadow-2xl bg-slate-900/90 backdrop-blur-xl p-3">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800"
                    alt="Tomato leaf analysis"
                    className="w-full h-full object-cover"
                  />
                  {/* Laser Scanning Line Animation */}
                  <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#22c55e] animate-laser" />

                  {/* AI Detection Pill Overlay */}
                  <div className="absolute top-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md border border-slate-800 rounded-xl p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                      <div>
                        <p className="text-xs font-bold text-white">Tomato Leaf Analysis</p>
                        <p className="text-[10px] text-emerald-400 font-semibold">Diagnosis: Early Blight (Alternaria solani)</p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                      97.4% Match
                    </span>
                  </div>

                  {/* Bottom Explainable AI Tag */}
                  <div className="absolute bottom-3 left-3 right-3 bg-slate-950/90 backdrop-blur-md border border-slate-800 rounded-xl p-2.5 flex items-center justify-between text-[11px]">
                    <span className="text-slate-300 font-medium flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      Grad-CAM Heatmap Active
                    </span>
                    <span className="text-amber-400 font-bold">Lesion Focus Verified</span>
                  </div>
                </div>

                {/* Floating Metric Badge */}
                <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <p className="text-slate-400 text-[10px]">Processing Speed</p>
                    <p className="text-sm font-extrabold text-emerald-400">1.8 Seconds</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <p className="text-slate-400 text-[10px]">Pathological Accuracy</p>
                    <p className="text-sm font-extrabold text-teal-400">96.8% Precision</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-900/40 border-y border-slate-800/80 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Deep Vision Capabilities
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {t.featuresTitle}
            </h3>
            <p className="mt-3 text-slate-400 text-sm sm:text-base">
              {t.featuresSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 group hover:-translate-y-1 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-5 group-hover:scale-110 transition-transform">
                <ScanLine className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">{t.feat1Title}</h4>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{t.feat1Desc}</p>
            </div>

            {/* Feature 2 */}
            <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 group hover:-translate-y-1 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 mb-5 group-hover:scale-110 transition-transform">
                <Layers className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">{t.feat2Title}</h4>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{t.feat2Desc}</p>
            </div>

            {/* Feature 3 */}
            <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 group hover:-translate-y-1 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-5 group-hover:scale-110 transition-transform">
                <HeartPulse className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">{t.feat3Title}</h4>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{t.feat3Desc}</p>
            </div>

            {/* Feature 4 */}
            <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 group hover:-translate-y-1 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-5 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">{t.feat4Title}</h4>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{t.feat4Desc}</p>
            </div>

            {/* Feature 5 */}
            <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 group hover:-translate-y-1 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-5 group-hover:scale-110 transition-transform">
                <Bot className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">{t.feat5Title}</h4>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{t.feat5Desc}</p>
            </div>

            {/* Feature 6 */}
            <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 group hover:-translate-y-1 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-5 group-hover:scale-110 transition-transform">
                <History className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">{t.feat6Title}</h4>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{t.feat6Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Intuitive Field Process
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {t.howTitle}
            </h3>
            <p className="mt-3 text-slate-400 text-sm sm:text-base">
              {t.howSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            <div className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 relative">
              <div className="text-3xl font-black text-emerald-400/30 mb-3">01</div>
              <h4 className="text-base font-bold text-white mb-2">{t.step1Title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{t.step1Desc}</p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 relative">
              <div className="text-3xl font-black text-teal-400/30 mb-3">02</div>
              <h4 className="text-base font-bold text-white mb-2">{t.step2Title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{t.step2Desc}</p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 relative">
              <div className="text-3xl font-black text-amber-400/30 mb-3">03</div>
              <h4 className="text-base font-bold text-white mb-2">{t.step3Title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{t.step3Desc}</p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 relative">
              <div className="text-3xl font-black text-emerald-400/30 mb-3">04</div>
              <h4 className="text-base font-bold text-white mb-2">{t.step4Title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{t.step4Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Crops Section */}
      <section id="crops" className="py-24 bg-slate-900/40 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
                Plant Pathology Catalog
              </h2>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {t.supportedCrops}
              </h3>
            </div>
            <Link
              href={user ? "/dashboard/crops" : "/auth"}
              className="mt-4 md:mt-0 text-sm font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5"
            >
              Explore all 38 pathological profiles <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {supportedCropsList.map((c) => (
              <div
                key={c.name}
                className="group relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 aspect-square shadow-md hover:border-emerald-500/50 transition-all"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.img}
                  alt={c.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-4 flex flex-col justify-end">
                  <h4 className="text-sm font-bold text-white">{c.name}</h4>
                  <span className="text-[10px] text-emerald-400 font-semibold">{c.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About the Project Section */}
      <section id="about" className="py-24 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Sprout className="w-7 h-7 text-slate-950" />
          </div>
          <h3 className="text-3xl font-extrabold text-white">Empowering Farmers with Agricultural AI</h3>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-3xl mx-auto">
            Early detection of leaf pathogens is critical to preventing severe yield loss. By combining high-resolution transfer learning models trained on the benchmark PlantVillage pathology dataset with explainable Grad-CAM heatmaps, our platform helps agriculturalists act decisively before disease spreads.
          </p>

          <div className="pt-6">
            <Link
              href={user ? "/dashboard" : "/auth"}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-extrabold text-sm shadow-xl shadow-emerald-500/25 hover:scale-105 transition-all"
            >
              {user ? t.dashboard : t.getStarted}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-12 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-white">CropAI Diagnoser</span>
            <span>— AI-Powered Crop Disease Diagnosis & Management</span>
          </div>
          <p className="text-[11px] text-slate-500">
            Built for resilient agriculture. Plant pathology reference models based on PlantVillage dataset.
          </p>
        </div>
      </footer>
    </div>
  );
}
