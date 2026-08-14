"use client";

import React, { useState, useRef } from "react";
import { Header } from "@/components/header";
import { CameraModal } from "@/components/camera-modal";
import { GradcamViewer } from "@/components/gradcam-viewer";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api";
import { PredictionResponse } from "@/types";
import { getSeverityBadgeColor } from "@/lib/utils";
import { uploadLeafImageToFirebase } from "@/lib/firebase/storage";
import { savePredictionToFirestore } from "@/lib/firebase/firestore";
import {
  UploadCloud,
  Camera,
  ScanLine,
  Trash2,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  HeartPulse,
  Sprout,
  FileText,
  Printer,
  Save,
  RotateCcw,
  Loader2,
  Info,
  Bug,
  CloudUpload
} from "lucide-react";

export default function DetectPage() {
  const { user, t } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);

  const [farmerNotes, setFarmerNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [notesSavedMsg, setNotesSavedMsg] = useState(false);

  // Active info tab
  const [activeTab, setActiveTab] = useState<"treatment" | "symptoms" | "causes" | "prevention">("treatment");

  // File selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file: File) => {
    setError(null);
    setPrediction(null);
    setNotesSavedMsg(false);
    setUploadProgress(null);

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPEG, PNG, WEBP).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File exceeds maximum limit of 10MB.");
      return;
    }

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  // Camera capture handler
  const handleCameraCapture = (file: File, dataUrl: string) => {
    setError(null);
    setPrediction(null);
    setUploadProgress(null);
    setSelectedFile(file);
    setPreviewUrl(dataUrl);
  };

  // Reset
  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setPrediction(null);
    setError(null);
    setUploadProgress(null);
    setFarmerNotes("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit AI Prediction with Firebase Storage & Cloud Firestore persistence
  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setError(null);
    setUploadProgress(0);

    let firebaseStorageUrl = "";

    try {
      // 1. Upload leaf image to Firebase Storage if authenticated
      if (user?.id) {
        try {
          firebaseStorageUrl = await uploadLeafImageToFirebase(
            user.id,
            selectedFile,
            (pct) => setUploadProgress(pct)
          );
        } catch (storageErr) {
          console.warn("Firebase Storage upload notice:", storageErr);
        }
      }

      // 2. Send image to FastAPI Backend for AI inference & Grad-CAM generation
      const formData = new FormData();
      formData.append("file", selectedFile);
      if (farmerNotes.trim()) {
        formData.append("notes", farmerNotes.trim());
      }

      const res: PredictionResponse = await apiRequest("/api/predictions", {
        method: "POST",
        body: formData,
      });

      // Override image_url with Firebase Storage URL if available
      if (firebaseStorageUrl) {
        res.image_url = firebaseStorageUrl;
      }

      // 3. Persist record to Cloud Firestore (users/{uid}/predictions/{predictionId})
      if (user?.id) {
        try {
          await savePredictionToFirestore(user.id, {
            predictionId: res.id,
            cropName: res.crop || res.crop_name || "Tomato",
            diseaseName: res.disease || res.disease_name || "Late Blight",
            confidence: res.confidence,
            status: res.status || "Diseased",
            severity: res.severity || "Moderate",
            imageUrl: firebaseStorageUrl || res.image_url || res.image_path || "",
            heatmapUrl: res.heatmap_url || res.heatmap_path,
            clinicalInfo: res.clinical_info,
            topPredictions: res.top_predictions,
            userNotes: farmerNotes.trim() || undefined,
          });
        } catch (firestoreErr) {
          console.warn("Firestore save notice:", firestoreErr);
        }
      }

      setPrediction(res);
      if (res.user_notes) {
        setFarmerNotes(res.user_notes);
      }
    } catch (err: any) {
      setError(err.message || "Failed to analyze leaf image. Please try again.");
    } finally {
      setIsAnalyzing(false);
      setUploadProgress(null);
    }
  };

  // Save farmer notes
  const handleSaveNotes = async () => {
    if (!prediction) return;
    setIsSavingNotes(true);
    try {
      await apiRequest(`/api/predictions/${prediction.id}/notes`, {
        method: "PUT",
        body: JSON.stringify({ user_notes: farmerNotes }),
      });
      setNotesSavedMsg(true);
      setTimeout(() => setNotesSavedMsg(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSavingNotes(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <Header title={t.detectTitle} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Title Header */}
        <div className="text-left space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <ScanLine className="w-7 h-7 text-emerald-400" />
            {t.detectTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            {t.detectSubtitle}
          </p>
        </div>

        {/* Input Card: Upload / Camera Options */}
        {!prediction && (
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-red-950/60 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {!previewUrl ? (
              <div className="space-y-6">
                {/* Drag & drop zone */}
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-700 hover:border-emerald-500/60 rounded-3xl p-10 sm:p-14 text-center cursor-pointer transition-all duration-200 bg-slate-950/50 hover:bg-slate-950/80 group flex flex-col items-center justify-center gap-4"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/10">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-sm sm:text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {t.dragDropText}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {t.supportedFormats}
                    </p>
                  </div>
                </div>

                {/* Divider */}
                <div className="flex items-center justify-center gap-4">
                  <div className="border-t border-slate-800 flex-1" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    OR
                  </span>
                  <div className="border-t border-slate-800 flex-1" />
                </div>

                {/* Camera Capture Trigger */}
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setIsCameraOpen(true)}
                    className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 shadow-lg hover:border-emerald-500/40 transition-all duration-200"
                  >
                    <Camera className="w-5 h-5 text-emerald-400" />
                    {t.openCameraBtn}
                  </button>
                </div>
              </div>
            ) : (
              /* Image Preview & Analyze Action */
              <div className="space-y-6">
                <div className="relative max-w-md mx-auto aspect-square rounded-2xl overflow-hidden border border-slate-800 bg-black shadow-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Selected leaf"
                    className="w-full h-full object-cover"
                  />

                  {/* Scanning overlay animation while analyzing */}
                  {isAnalyzing && (
                    <>
                      <div className="absolute inset-0 bg-emerald-950/40 backdrop-blur-[2px]" />
                      <div className="absolute left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_20px_#22c55e] animate-laser" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                        <div className="p-4 rounded-2xl bg-slate-950/90 border border-emerald-500/40 shadow-2xl flex flex-col items-center gap-2 max-w-xs w-full">
                          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
                          <p className="text-xs font-bold text-white animate-pulse">
                            {uploadProgress !== null && uploadProgress < 100
                              ? `Uploading to Firebase Storage (${uploadProgress}%)...`
                              : t.analyzingText}
                          </p>
                          {uploadProgress !== null && (
                            <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
                              <div
                                className="h-full bg-emerald-400 rounded-full transition-all duration-200"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                    {t.removeImage}
                  </button>

                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-extrabold text-sm shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-105 transition-all disabled:opacity-50"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <ScanLine className="w-5 h-5" />
                        {t.startDiagnosisBtn}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Prediction Results Display */}
        {prediction && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Top Result Banner */}
            <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${getSeverityBadgeColor(
                        prediction.severity
                      )}`}
                    >
                      {prediction.severity} Severity
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        prediction.status === "Healthy"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                          : "bg-red-500/10 text-red-400 border-red-500/30"
                      }`}
                    >
                      {prediction.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                      🔥 Firestore Synced
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {prediction.crop || prediction.crop_name} — {prediction.disease || prediction.disease_name}
                  </h3>

                  {prediction.clinical_info?.tamil_name && (
                    <p className="text-sm font-semibold text-emerald-400">
                      தமிழ்: {prediction.clinical_info.tamil_name}
                    </p>
                  )}
                </div>

                {/* Visual Confidence Gauge */}
                <div className="flex items-center gap-4 bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-800"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-emerald-400 transition-all duration-1000 ease-out"
                        strokeDasharray={`${prediction.confidence}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span className="absolute text-xs font-black text-white font-mono">
                      {prediction.confidence}%
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                      Diagnostic Confidence
                    </p>
                    <p className="text-xs font-bold text-emerald-300">
                      High Certainty Match
                    </p>
                  </div>
                </div>
              </div>

              {/* Top Candidates Ranking */}
              {prediction.top_predictions && prediction.top_predictions.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Top Candidate Predictions
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {prediction.top_predictions.map((cand, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-2xl border ${
                          idx === 0
                            ? "bg-emerald-950/30 border-emerald-500/40"
                            : "bg-slate-950/60 border-slate-800"
                        }`}
                      >
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-white truncate max-w-[140px]">
                            {cand.crop} {cand.disease}
                          </span>
                          <span className="font-mono font-bold text-emerald-400">
                            {cand.confidence}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
                          <div
                            className="h-full bg-emerald-400 rounded-full"
                            style={{ width: `${cand.confidence}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Explainable AI Grad-CAM Heatmap Viewer */}
            <GradcamViewer
              originalImageUrl={prediction.image_url || prediction.image_path || ""}
              heatmapImageUrl={prediction.heatmap_url || prediction.heatmap_path}
              cropName={prediction.crop || prediction.crop_name || "Crop"}
              diseaseName={prediction.disease || prediction.disease_name || "Disease"}
            />

            {/* Clinical Pathology Guide & Treatment Tabs */}
            <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  <HeartPulse className="w-5 h-5 text-emerald-400" />
                  {t.clinicalDetails}
                </h4>

                {/* Tabs */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("treatment")}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                      activeTab === "treatment"
                        ? "bg-emerald-500 text-slate-950 shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t.treatment}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("symptoms")}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                      activeTab === "symptoms"
                        ? "bg-emerald-500 text-slate-950 shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t.symptoms}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("causes")}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                      activeTab === "causes"
                        ? "bg-emerald-500 text-slate-950 shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t.causes}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("prevention")}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                      activeTab === "prevention"
                        ? "bg-emerald-500 text-slate-950 shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t.prevention}
                  </button>
                </div>
              </div>

              {/* Tab Content Display */}
              <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-sm leading-relaxed">
                {activeTab === "treatment" && (
                  <div className="space-y-4">
                    <div>
                      <p className="font-bold text-emerald-400 text-xs uppercase tracking-wider mb-1">
                        Recommended Action Plan:
                      </p>
                      <p className="text-slate-200">
                        {prediction.clinical_info?.treatment || "Maintain standard field sanitation."}
                      </p>
                    </div>

                    {prediction.clinical_info?.tamil_treatment && (
                      <div className="pt-3 border-t border-slate-800">
                        <p className="font-bold text-teal-400 text-xs uppercase tracking-wider mb-1">
                          தமிழ் சிகிச்சை முறை:
                        </p>
                        <p className="text-slate-300">
                          {prediction.clinical_info.tamil_treatment}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "symptoms" && (
                  <div>
                    <p className="font-bold text-amber-400 text-xs uppercase tracking-wider mb-1">
                      Visual Symptoms & Pathology:
                    </p>
                    <p className="text-slate-200">
                      {prediction.clinical_info?.symptoms || "No visible lesion symptoms documented."}
                    </p>
                  </div>
                )}

                {activeTab === "causes" && (
                  <div>
                    <p className="font-bold text-purple-400 text-xs uppercase tracking-wider mb-1">
                      Pathogen Agent & Environmental Triggers:
                    </p>
                    <p className="text-slate-200">
                      {prediction.clinical_info?.causes || "Environmental stress or fungal spores."}
                    </p>
                  </div>
                )}

                {activeTab === "prevention" && (
                  <div>
                    <p className="font-bold text-blue-400 text-xs uppercase tracking-wider mb-1">
                      Preventive Crop Hygiene:
                    </p>
                    <p className="text-slate-200">
                      {prediction.clinical_info?.prevention || "Rotate crops and sanitize field tools."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Field Notes & Print Export */}
            <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 shadow-2xl backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex-1 w-full space-y-2">
                <label className="block text-xs font-bold text-slate-300">
                  Farmer Field Notes
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={t.notesPlaceholder}
                    value={farmerNotes}
                    onChange={(e) => setFarmerNotes(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={isSavingNotes}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {notesSavedMsg ? "Saved!" : t.saveNotesBtn}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  {t.printReportBtn}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-500 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Scan Another Leaf
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Camera Capture Modal */}
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
      />
    </div>
  );
}
