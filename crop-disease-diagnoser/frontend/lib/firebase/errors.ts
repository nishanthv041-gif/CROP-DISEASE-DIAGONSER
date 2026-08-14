/**
 * Firebase Authentication Error Mapper
 * Converts raw Firebase error codes into human-friendly, localized messages.
 */
export function getFirebaseErrorMessage(error: any): string {
  if (!error) return "An unexpected error occurred. Please try again.";

  // Internal log for developer debugging
  console.error("[Firebase Auth Error Details]:", {
    code: error.code,
    message: error.message,
    name: error.name,
    customData: error.customData,
  });

  const errorCode = error.code || "";

  switch (errorCode) {
    case "auth/api-key-not-valid":
    case "auth/invalid-api-key":
      return "Authentication service is temporarily unavailable. (Firebase API key configuration required in .env.local)";
    
    case "auth/invalid-phone-number":
      return "The phone number entered is invalid. Please check the country code and number.";
    
    case "auth/missing-phone-number":
      return "Please enter your mobile phone number.";

    case "auth/quota-exceeded":
      return "SMS quota exceeded for today. Please try again later or sign in with Google.";

    case "auth/captcha-check-failed":
      return "reCAPTCHA verification failed. Please refresh the page and try again.";

    case "auth/invalid-verification-code":
    case "auth/invalid-verification-id":
      return "Incorrect 6-digit verification code. Please check and try again.";

    case "auth/code-expired":
      return "The verification code has expired. Please request a new OTP.";

    case "auth/too-many-requests":
      return "Too many attempts. Access has been temporarily restricted. Please wait a few minutes and try again.";

    case "auth/popup-closed-by-user":
      return "Google Sign-In popup was closed before completing authentication.";

    case "auth/cancelled-popup-request":
      return "Only one sign-in popup can be active at a time.";

    case "auth/popup-blocked":
      return "Sign-in popup was blocked by your browser. Please allow popups for this site.";

    case "auth/unauthorized-domain":
      return "This domain is not authorized for OAuth operations. Add 'localhost' to Authorized Domains in Firebase Console.";

    case "auth/operation-not-allowed":
      return "This authentication method is disabled in the Firebase Console. Please enable it under Authentication > Sign-in method.";

    case "auth/network-request-failed":
      return "Network connection issue. Please check your internet connectivity and retry.";

    case "auth/user-disabled":
      return "This user account has been disabled. Please contact support.";

    default:
      if (typeof error.message === "string" && error.message.includes("api-key-not-valid")) {
        return "Authentication service is temporarily unavailable. Please configure valid Firebase credentials in .env.local.";
      }
      return error.message || "Authentication failed. Please try again.";
  }
}
