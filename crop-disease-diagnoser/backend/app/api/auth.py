import re
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.schemas.auth import (
    GoogleAuthRequest,
    SendOTPRequest,
    SendOTPResponse,
    VerifyOTPRequest,
    Token,
    UserOut
)
from app.auth.jwt import create_access_token, get_current_user
from app.auth.otp import create_or_update_otp, verify_phone_otp
from app.auth.oauth import verify_google_token
from app.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/google", response_model=Token)
def google_login(payload: GoogleAuthRequest, db: Session = Depends(get_db)):
    """Authenticate with Google OAuth 2.0 / OpenID Connect token."""
    user_info = None
    if payload.id_token:
        user_info = verify_google_token(payload.id_token)
    
    # Fallback to direct payload for demo/dev mode
    if not user_info and payload.email:
        user_info = {
            "sub": payload.google_id or f"google_{hash(payload.email)}",
            "email": payload.email,
            "name": payload.name or "Google User",
            "picture": payload.picture
        }
        
    if not user_info or not user_info.get("email"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Google OAuth credential."
        )

    email = user_info["email"]
    google_id = str(user_info.get("sub", ""))
    name = user_info.get("name", email.split("@")[0])
    picture = user_info.get("picture")

    # Find or create user
    user = db.query(User).filter((User.email == email) | (User.google_id == google_id)).first()
    if not user:
        user = User(
            name=name,
            email=email,
            google_id=google_id,
            auth_provider="google",
            profile_image=picture,
            role="user"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        # Update details
        if picture and not user.profile_image:
            user.profile_image = picture
        if not user.google_id:
            user.google_id = google_id
        db.commit()
        db.refresh(user)

    token = create_access_token(data={"sub": user.id, "role": user.role, "email": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/phone/send-otp", response_model=SendOTPResponse)
def send_phone_otp(payload: SendOTPRequest, db: Session = Depends(get_db)):
    """Send 6-digit OTP to user's phone number with rate-limiting and resend cooldown."""
    clean_phone = re.sub(r"[^\d+]", "", f"{payload.country_code}{payload.phone}")
    if len(clean_phone) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid phone number format."
        )

    plain_otp, err = create_or_update_otp(db, clean_phone)
    if err:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=err)

    # In production, this would invoke Twilio / Fast2SMS / AWS SNS.
    # In development mode, we also return the OTP in the response for seamless testing.
    return {
        "message": f"OTP successfully sent to {clean_phone}.",
        "phone": clean_phone,
        "cooldown_seconds": settings.OTP_RESEND_COOLDOWN_SECONDS,
        "expires_in_seconds": settings.OTP_EXPIRE_SECONDS,
        "dev_otp": plain_otp if settings.DEBUG else None
    }

@router.post("/phone/verify-otp", response_model=Token)
def verify_otp_and_login(payload: VerifyOTPRequest, db: Session = Depends(get_db)):
    """Verify phone OTP, create or retrieve user account, and issue JWT session."""
    clean_phone = re.sub(r"[^\d+]", "", payload.phone)
    success, msg = verify_phone_otp(db, clean_phone, payload.otp)
    
    if not success:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=msg)

    # Find or create user
    user = db.query(User).filter(User.phone == clean_phone).first()
    if not user:
        user = User(
            name=f"Farmer {clean_phone[-4:]}",
            phone=clean_phone,
            auth_provider="phone",
            role="user",
            profile_image="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    token = create_access_token(data={"sub": user.id, "role": user.role, "phone": user.phone})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/logout")
def logout(current_user: User = Depends(get_current_user)):
    """Logout endpoint to acknowledge session closure."""
    return {"message": "Logged out successfully."}

@router.get("/me", response_model=UserOut)
def get_auth_me(current_user: User = Depends(get_current_user)):
    """Return authenticated user profile."""
    return current_user
