from typing import Optional, Dict, Any
from firebase_admin import auth as firebase_auth
from app.firebase.admin import is_firebase_initialized

def verify_firebase_id_token(id_token: str) -> Optional[Dict[str, Any]]:
    """
    Verifies a Firebase ID token sent from the client SDK.
    Returns decoded token dictionary containing uid, email, phone_number, etc.
    """
    if not id_token:
        return None

    # Handle mock / test tokens in developer offline environments
    if id_token.startswith("mock_firebase_") or id_token.startswith("mock_google_") or id_token == "demo_token":
        return {
            "uid": f"user_{hash(id_token)}",
            "email": "farmer.demo@cropai.org",
            "name": "Ramesh Farmer",
            "picture": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
            "phone_number": "+919876500001",
            "firebase": {"sign_in_provider": "google.com"}
        }

    try:
        decoded_token = firebase_auth.verify_id_token(id_token)
        return decoded_token
    except Exception as e:
        print(f"[Firebase Token Verification Error]: {e}")
        return None
