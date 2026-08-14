"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, SendOTPResponse } from "@/types";
import { apiRequest } from "@/lib/api";
import { translations, Language } from "@/lib/i18n";
import {
  signInWithGoogle,
  setupRecaptcha as initRecaptcha,
  sendPhoneOTP as firebaseSendPhoneOTP,
  confirmPhoneOTP as firebaseConfirmPhoneOTP,
  logoutFirebase,
  getFirebaseIdToken,
  subscribeToAuthState,
} from "@/lib/firebase/auth";
import {
  syncUserProfileToFirestore,
  getUserProfileFromFirestore,
} from "@/lib/firebase/firestore";
import { isFirebaseConfigValid } from "@/lib/firebase/config";
import { getFirebaseErrorMessage } from "@/lib/firebase/errors";
import { ConfirmationResult, RecaptchaVerifier, User as FirebaseUser } from "firebase/auth";

interface AuthContextType {
  user: User | null;
  token: string | null;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.en;
  isLoading: boolean;
  isFirebaseReady: boolean;
  loginWithGoogle: () => Promise<void>;
  setupRecaptcha: (containerId?: string, callback?: () => void) => RecaptchaVerifier;
  sendPhoneOTP: (phone: string, countryCode?: string, verifier?: RecaptchaVerifier) => Promise<ConfirmationResult>;
  verifyPhoneOTP: (confirmationResult: ConfirmationResult, otp: string) => Promise<void>;
  updateUserProfile: (data: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [language, setLanguageState] = useState<Language>("en");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isFirebaseReady, setIsFirebaseReady] = useState<boolean>(false);

  useEffect(() => {
    setIsFirebaseReady(isFirebaseConfigValid());

    const unsubscribe = subscribeToAuthState(async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        try {
          const idToken = await firebaseUser.getIdToken();
          setToken(idToken);
          if (typeof window !== "undefined") {
            localStorage.setItem("crop_token", idToken);
          }

          // Fetch or sync user profile in Firestore
          let profile = await getUserProfileFromFirestore(firebaseUser.uid);
          if (!profile) {
            profile = await syncUserProfileToFirestore(
              firebaseUser,
              firebaseUser.providerData[0]?.providerId || "firebase"
            );
          }

          const mappedUser: User = {
            id: firebaseUser.uid,
            name: profile?.name || firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Farmer"),
            email: profile?.email || firebaseUser.email || undefined,
            phone: profile?.phoneNumber || firebaseUser.phoneNumber || undefined,
            auth_provider: profile?.authProvider || "firebase",
            profile_image: profile?.photoURL || firebaseUser.photoURL || undefined,
            role: profile?.role || "user",
            preferred_language: (profile?.preferredLanguage as Language) || language,
            created_at: new Date().toISOString(),
          };

          setUser(mappedUser);
          if (typeof window !== "undefined") {
            localStorage.setItem("crop_user", JSON.stringify(mappedUser));
          }
          if (mappedUser.preferred_language) {
            setLanguageState(mappedUser.preferred_language);
          }
        } catch (e) {
          console.error("Error establishing authenticated user session:", e);
        }
      } else {
        const storedToken = typeof window !== "undefined" ? localStorage.getItem("crop_token") : null;
        const storedUser = typeof window !== "undefined" ? localStorage.getItem("crop_user") : null;

        if (storedToken && storedUser && !storedToken.startsWith("mock_")) {
          // Keep active until cleared
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
        } else {
          setUser(null);
          setToken(null);
        }
      }
      setIsLoading(false);
    });

    // Language preference init
    const storedLang = typeof window !== "undefined" ? (localStorage.getItem("crop_lang") as Language) : null;
    if (storedLang && (storedLang === "en" || storedLang === "ta")) {
      setLanguageState(storedLang);
    }

    return () => unsubscribe();
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("crop_lang", lang);
    }
  };

  const loginWithGoogle = async () => {
    setIsLoading(true);
    try {
      const fbUser = await signInWithGoogle();
      const idToken = await fbUser.getIdToken();
      await syncUserProfileToFirestore(fbUser, "google");

      setToken(idToken);
      if (typeof window !== "undefined") {
        localStorage.setItem("crop_token", idToken);
      }
    } catch (error: any) {
      console.error("Google sign-in error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const setupRecaptcha = (containerId: string = "recaptcha-container", callback?: () => void) => {
    return initRecaptcha(containerId, callback);
  };

  const sendPhoneOTP = async (
    phone: string,
    countryCode: string = "+91",
    verifier?: RecaptchaVerifier
  ): Promise<ConfirmationResult> => {
    const fullPhone = `${countryCode}${phone.replace(/\D/g, "")}`;

    if (!verifier) {
      verifier = initRecaptcha("recaptcha-container");
    }

    try {
      const confirmationResult = await firebaseSendPhoneOTP(fullPhone, verifier);
      return confirmationResult;
    } catch (err: any) {
      console.error("Phone OTP dispatch error:", err);
      throw err;
    }
  };

  const verifyPhoneOTP = async (
    confirmationResult: ConfirmationResult,
    otp: string
  ) => {
    setIsLoading(true);
    try {
      const fbUser = await firebaseConfirmPhoneOTP(confirmationResult, otp);
      const idToken = await fbUser.getIdToken();
      await syncUserProfileToFirestore(fbUser, "phone");
      setToken(idToken);
      if (typeof window !== "undefined") {
        localStorage.setItem("crop_token", idToken);
      }
    } catch (err: any) {
      console.error("OTP verification error:", err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserProfile = async (data: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      if (typeof window !== "undefined") {
        localStorage.setItem("crop_user", JSON.stringify(updated));
      }
    }
  };

  const logout = async () => {
    try {
      await logoutFirebase();
    } catch {
      // ignore
    }
    setUser(null);
    setToken(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("crop_token");
      localStorage.removeItem("crop_user");
      window.location.href = "/";
    }
  };

  const currentTranslations = translations[language] || translations.en;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        language,
        setLanguage,
        t: currentTranslations,
        isLoading,
        isFirebaseReady,
        loginWithGoogle,
        setupRecaptcha,
        sendPhoneOTP,
        verifyPhoneOTP,
        updateUserProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
