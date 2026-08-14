import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator, Auth } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, Firestore } from "firebase/firestore";
import { getStorage, connectStorageEmulator, FirebaseStorage } from "firebase/storage";

const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "";
const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "";
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "";
const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "";
const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "";
const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "";

export const firebaseConfig = {
  apiKey,
  authDomain,
  projectId,
  storageBucket,
  messagingSenderId,
  appId,
};

/**
 * Validates that all required Firebase configuration parameters are provided.
 */
export function isFirebaseConfigValid(): boolean {
  return Boolean(
    apiKey &&
    apiKey.trim().length > 0 &&
    !apiKey.includes("PlaceholderKey") &&
    !apiKey.includes("AIzaSyDemo") &&
    authDomain &&
    projectId
  );
}

// Lazy safe singletons to prevent SSR/prerender exceptions when credentials are pending
let _app: FirebaseApp | null = null;
let _auth: Auth | null = null;
let _db: Firestore | null = null;
let _storage: FirebaseStorage | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (_app) return _app;
  const existing = getApps();
  if (existing.length > 0) {
    _app = existing[0];
    return _app;
  }
  if (apiKey && apiKey.trim().length > 0) {
    try {
      _app = initializeApp(firebaseConfig);
      return _app;
    } catch (e) {
      console.warn("[Firebase App Initialization]:", e);
    }
  }
  return null;
}

export function getFirebaseAuth(): Auth | null {
  if (_auth) return _auth;
  const app = getFirebaseApp();
  if (app) {
    try {
      _auth = getAuth(app);
      if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true") {
        try {
          connectAuthEmulator(_auth, "http://127.0.0.1:9099", { disableWarnings: true });
        } catch {
          // already connected
        }
      }
    } catch (e) {
      console.warn("[Firebase Auth Initialization]:", e);
    }
  }
  return _auth;
}

export function getFirebaseFirestore(): Firestore | null {
  if (_db) return _db;
  const app = getFirebaseApp();
  if (app) {
    try {
      _db = getFirestore(app);
      if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true") {
        try {
          connectFirestoreEmulator(_db, "127.0.0.1", 8080);
        } catch {
          // already connected
        }
      }
    } catch (e) {
      console.warn("[Firebase Firestore Initialization]:", e);
    }
  }
  return _db;
}

export function getFirebaseStorage(): FirebaseStorage | null {
  if (_storage) return _storage;
  const app = getFirebaseApp();
  if (app) {
    try {
      _storage = getStorage(app);
      if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true") {
        try {
          connectStorageEmulator(_storage, "127.0.0.1", 9199);
        } catch {
          // already connected
        }
      }
    } catch (e) {
      console.warn("[Firebase Storage Initialization]:", e);
    }
  }
  return _storage;
}
