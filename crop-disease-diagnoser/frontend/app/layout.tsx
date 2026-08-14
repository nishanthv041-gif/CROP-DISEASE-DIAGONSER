import type { Metadata } from "next";
import { AuthProvider } from "@/lib/auth-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Crop Disease Diagnoser | Deep Neural Plant Pathology",
  description: "Instantly detect crop diseases from leaf photos with deep neural networks. Get expert organic & chemical treatment recommendations, prevention guides, and Grad-CAM explainable AI analysis.",
  keywords: ["crop disease", "plant pathology", "AI agriculture", "leaf disease detection", "PlantVillage", "smart farming", "organic crop care"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-emerald-500 selection:text-slate-950">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
