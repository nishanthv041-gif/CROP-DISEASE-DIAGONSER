import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { getFirebaseStorage } from "./config";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Uploads a leaf foliage image to Firebase Storage at:
 * users/{uid}/leaf-images/{imageId}
 */
export async function uploadLeafImageToFirebase(
  uid: string,
  file: File | Blob,
  onProgress?: (progressPercent: number) => void
): Promise<string> {
  const storage = getFirebaseStorage();
  if (!storage) {
    throw new Error("Firebase Storage is not initialized.");
  }

  // 1. Validation
  if ("type" in file && file.type && !ALLOWED_TYPES.includes(file.type.toLowerCase())) {
    throw new Error("Invalid image format. Allowed formats: JPG, JPEG, PNG, WEBP.");
  }

  if ("size" in file && file.size > MAX_FILE_SIZE) {
    throw new Error("Image file exceeds the maximum allowed size of 10MB.");
  }

  const imageId = `leaf_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.jpg`;
  const storageRef = ref(storage, `users/${uid}/leaf-images/${imageId}`);

  const metadata = {
    contentType: "type" in file && file.type ? file.type : "image/jpeg",
    customMetadata: {
      uploadedBy: uid,
      uploadedAt: new Date().toISOString(),
    },
  };

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file, metadata);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) {
          onProgress(Math.round(progress));
        }
      },
      (error) => {
        console.error("Firebase Storage Upload Error:", error);
        reject(new Error(`Storage upload failed: ${error.message}`));
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadUrl);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}
