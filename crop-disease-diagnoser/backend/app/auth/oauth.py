import requests
from typing import Optional, Dict, Any
from app.config import settings

def verify_google_token(id_token: str) -> Optional[Dict[str, Any]]:
    """
    Verifies Google ID Token via Google's tokeninfo endpoint.
    If id_token is a mock/dev token or network is unavailable, handles gracefully.
    """
    if not id_token:
        return None
    
    # Check for dev / demo tokens
    if id_token.startswith("mock_google_") or id_token == "demo_google_token":
        return {
            "sub": "demo_google_user_12345",
            "email": "farmer.demo@cropai.org",
            "name": "Demo Farmer",
            "picture": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
            "email_verified": True
        }

    try:
        url = f"https://oauth2.googleapis.com/tokeninfo?id_token={id_token}"
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            data = response.json()
            # If CLIENT_ID is set in config, verify audience
            if settings.GOOGLE_CLIENT_ID and data.get("aud") != settings.GOOGLE_CLIENT_ID:
                return None
            return data
    except Exception as e:
        print(f"Google token verification error: {e}")
        
    return None
