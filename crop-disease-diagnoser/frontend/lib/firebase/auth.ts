import {
  signInWithPopup,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
  signOut,
  User as FirebaseUser,
  onAuthStateChanged,
  Unsubscribe
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigValid } from "./config";
import { getFirebaseErrorMessage } from "./errors";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

/**
 * Initiates Google Sign-In popup with Firebase Auth.
 */
export async function signInWithGoogle(): Promise<FirebaseUser> {
  const auth = getFirebaseAuth();
  if (!auth || !isFirebaseConfigValid()) {
    throw new Error(
      "Firebase is not configured. Please add your real Firebase Web credentials to frontend/.env.local (NEXT_PUBLIC_FIREBASE_API_KEY, etc.)."
    );
  }

  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    const friendlyMsg = getFirebaseErrorMessage(error);
    const customErr = new Error(friendlyMsg);
    (customErr as any).code = error.code;
    (customErr as any).originalError = error;
    throw customErr;
  }
}

/**
 * Sets up the RecaptchaVerifier for Phone Authentication.
 */
export function setupRecaptcha(
  containerId: string = "recaptcha-container",
  callback?: () => void
): RecaptchaVerifier {
  if (typeof window === "undefined") {
    throw new Error("Recaptcha must be initialized in browser environment");
  }

  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error("Firebase Authentication is not initialized.");
  }

  // Clear existing verifier if any
  if ((window as any).recaptchaVerifier) {
    try {
      (window as any).recaptchaVerifier.clear();
    } catch {
      // ignore
    }
  }

  const verifier = new RecaptchaVerifier(auth, containerId, {
    size: "invisible",
    callback: () => {
      if (callback) callback();
    },
    "expired-callback": () => {
      console.warn("reCAPTCHA expired. User must solve it again.");
    },
  });

  (window as any).recaptchaVerifier = verifier;
  return verifier;
}

/**
 * Sends Phone Verification Code via Firebase Auth.
 */
export async function sendPhoneOTP(
  phoneNumber: string,
  appVerifier: RecaptchaVerifier
): Promise<ConfirmationResult> {
  const auth = getFirebaseAuth();
  if (!auth || !isFirebaseConfigValid()) {
    throw new Error(
      "Firebase is not configured. Please add your real Firebase Web credentials to frontend/.env.local (NEXT_PUBLIC_FIREBASE_API_KEY, etc.)."
    );
  }

  try {
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
    return confirmationResult;
  } catch (error: any) {
    const friendlyMsg = getFirebaseErrorMessage(error);
    const customErr = new Error(friendlyMsg);
    (customErr as any).code = error.code;
    (customErr as any).originalError = error;
    throw customErr;
  }
}

/**
 * Confirms the 6-digit OTP code using the Firebase confirmationResult.
 */
export async function confirmPhoneOTP(
  confirmationResult: ConfirmationResult,
  otpCode: string
): Promise<FirebaseUser> {
  try {
    const result = await confirmationResult.confirm(otpCode);
    return result.user;
  } catch (error: any) {
    const friendlyMsg = getFirebaseErrorMessage(error);
    const customErr = new Error(friendlyMsg);
    (customErr as any).code = error.code;
    (customErr as any).originalError = error;
    throw customErr;
  }
}

/**
 * Signs out current user from Firebase.
 */
export async function logoutFirebase(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  try {
    await signOut(auth);
  } catch (error: any) {
    console.error("Firebase SignOut Error:", error);
    throw error;
  }
}

/**
 * Retrieves the fresh Firebase ID Token.
 */
export async function getFirebaseIdToken(forceRefresh: boolean = false): Promise<string | null> {
  const auth = getFirebaseAuth();
  if (!auth || !auth.currentUser) return null;
  try {
    return await auth.currentUser.getIdToken(forceRefresh);
  } catch (error: any) {
    console.error("Error retrieving Firebase ID token:", error);
    return null;
  }
}

/**
 * Subscribes to Firebase Auth state changes safely.
 */
export function subscribeToAuthState(callback: (user: FirebaseUser | null) => void): Unsubscribe {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
