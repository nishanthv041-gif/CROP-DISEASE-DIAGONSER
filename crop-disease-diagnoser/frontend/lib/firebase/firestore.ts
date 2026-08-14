import {
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp
} from "firebase/firestore";
import { getFirebaseFirestore } from "./config";
import { User as FirebaseUser } from "firebase/auth";

export interface FirestoreUserProfile {
  uid: string;
  name: string;
  email: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  authProvider: "google" | "phone" | "email" | string;
  role: "user" | "admin" | "agronomist";
  preferredLanguage?: "en" | "ta";
  createdAt: any;
  updatedAt: any;
  lastLoginAt: any;
}

export interface FirestorePredictionRecord {
  predictionId: string;
  cropName: string;
  diseaseName: string;
  confidence: number;
  status: "Healthy" | "Diseased" | string;
  severity: "None" | "Low" | "Moderate" | "High" | "Severe" | string;
  imageUrl: string;
  heatmapUrl?: string;
  clinicalInfo?: any;
  topPredictions?: any[];
  userNotes?: string;
  createdAt: any;
}

/**
 * Creates or synchronizes a user's document in Firestore (users/{uid})
 */
export async function syncUserProfileToFirestore(
  user: FirebaseUser,
  authProvider: string = "google"
): Promise<FirestoreUserProfile | null> {
  const db = getFirebaseFirestore();
  if (!db) return null;

  try {
    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);

    const now = serverTimestamp();

    if (!snap.exists()) {
      const newProfile: FirestoreUserProfile = {
        uid: user.uid,
        name: user.displayName || (user.email ? user.email.split("@")[0] : `Farmer ${user.uid.slice(-4)}`),
        email: user.email || null,
        phoneNumber: user.phoneNumber || null,
        photoURL: user.photoURL || null,
        authProvider: authProvider,
        role: "user",
        preferredLanguage: "en",
        createdAt: now,
        updatedAt: now,
        lastLoginAt: now,
      };
      await setDoc(userRef, newProfile);
      return newProfile;
    } else {
      const existing = snap.data() as FirestoreUserProfile;
      const updates: Partial<FirestoreUserProfile> = {
        lastLoginAt: now,
        updatedAt: now,
      };
      if (user.photoURL && !existing.photoURL) updates.photoURL = user.photoURL;
      if (user.displayName && !existing.name) updates.name = user.displayName;
      if (user.phoneNumber && !existing.phoneNumber) updates.phoneNumber = user.phoneNumber;

      await setDoc(userRef, updates, { merge: true });
      return { ...existing, ...updates };
    }
  } catch (error) {
    console.error("Error syncing profile to Firestore:", error);
    return null;
  }
}

/**
 * Fetches user profile from Firestore
 */
export async function getUserProfileFromFirestore(uid: string): Promise<FirestoreUserProfile | null> {
  const db = getFirebaseFirestore();
  if (!db) return null;

  try {
    const userRef = doc(db, "users", uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as FirestoreUserProfile;
    }
  } catch (error) {
    console.error("Error fetching Firestore profile:", error);
  }
  return null;
}

/**
 * Saves an AI prediction record to Firestore subcollection: users/{uid}/predictions/{predictionId}
 */
export async function savePredictionToFirestore(
  uid: string,
  data: Omit<FirestorePredictionRecord, "createdAt">
): Promise<void> {
  const db = getFirebaseFirestore();
  if (!db) return;

  try {
    const predRef = doc(db, "users", uid, "predictions", data.predictionId);
    await setDoc(predRef, {
      ...data,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error saving prediction to Firestore:", error);
  }
}

/**
 * Retrieves all prediction records for a user from Firestore
 */
export async function getUserPredictionsFromFirestore(
  uid: string,
  maxLimit: number = 50
): Promise<FirestorePredictionRecord[]> {
  const db = getFirebaseFirestore();
  if (!db) return [];

  try {
    const predictionsRef = collection(db, "users", uid, "predictions");
    const q = query(predictionsRef, orderBy("createdAt", "desc"), limit(maxLimit));
    const querySnapshot = await getDocs(q);

    const records: FirestorePredictionRecord[] = [];
    querySnapshot.forEach((docSnap) => {
      const d = docSnap.data();
      records.push({
        predictionId: docSnap.id,
        cropName: d.cropName || d.crop || "Unknown",
        diseaseName: d.diseaseName || d.disease || "Unknown",
        confidence: d.confidence || 0,
        status: d.status || "Diseased",
        severity: d.severity || "Moderate",
        imageUrl: d.imageUrl || d.image_url || "",
        heatmapUrl: d.heatmapUrl || d.heatmap_url,
        clinicalInfo: d.clinicalInfo || d.clinical_info,
        topPredictions: d.topPredictions || d.top_predictions,
        userNotes: d.userNotes || d.user_notes,
        createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate().toISOString() : new Date().toISOString(),
      });
    });

    return records;
  } catch (error) {
    console.error("Error fetching Firestore predictions:", error);
    return [];
  }
}

/**
 * Deletes a prediction record from Firestore
 */
export async function deletePredictionFromFirestore(uid: string, predictionId: string): Promise<void> {
  const db = getFirebaseFirestore();
  if (!db) return;

  try {
    const predRef = doc(db, "users", uid, "predictions", predictionId);
    await deleteDoc(predRef);
  } catch (error) {
    console.error("Error deleting prediction from Firestore:", error);
  }
}
