from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.auth.jwt import decode_access_token
from app.firebase.auth import verify_firebase_id_token

security = HTTPBearer(auto_error=False)

def get_current_firebase_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """
    FastAPI dependency that extracts and validates the Firebase ID token or internal JWT token
    from the Authorization: Bearer <token> header.
    Syncs user record in the local database and returns the User object.
    """
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Missing Bearer token in Authorization header.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials

    # 1. Try verifying as Firebase ID Token
    decoded_firebase = verify_firebase_id_token(token)
    if decoded_firebase:
        uid = decoded_firebase.get("uid")
        email = decoded_firebase.get("email")
        phone = decoded_firebase.get("phone_number")
        name = decoded_firebase.get("name") or (email.split("@")[0] if email else f"Farmer {str(uid)[-4:]}")
        picture = decoded_firebase.get("picture")
        provider = decoded_firebase.get("firebase", {}).get("sign_in_provider", "firebase")

        # Find or create user in DB
        user = db.query(User).filter(
            (User.id == uid) | 
            (User.email == email if email else False) | 
            (User.phone == phone if phone else False)
        ).first()

        if not user:
            user = User(
                id=str(uid),
                name=name,
                email=email,
                phone=phone,
                google_id=uid if "google" in provider else None,
                auth_provider=provider,
                profile_image=picture,
                role="user"
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            # Update user info
            if picture and not user.profile_image:
                user.profile_image = picture
            if name and (not user.name or user.name.startswith("Farmer")):
                user.name = name
            db.commit()

        return user

    # 2. Fallback: check internal JWT token
    payload = decode_access_token(token)
    if payload and payload.get("sub"):
        user_id = payload.get("sub")
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            return user

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired Firebase ID token.",
        headers={"WWW-Authenticate": "Bearer"},
    )
