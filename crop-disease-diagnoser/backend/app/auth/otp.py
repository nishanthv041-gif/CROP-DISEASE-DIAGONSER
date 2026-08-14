import secrets
import bcrypt
from datetime import datetime, timedelta
from typing import Tuple, Optional
from sqlalchemy.orm import Session
from app.config import settings
from app.models.otp import OTPVerification

def generate_numeric_otp(length: int = 6) -> str:
    """Generate a cryptographically secure 6-digit numeric OTP."""
    digits = "0123456789"
    return "".join(secrets.choice(digits) for _ in range(length))

def hash_otp(otp: str) -> str:
    """Hash an OTP using bcrypt."""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(otp.encode("utf-8"), salt).decode("utf-8")

def verify_otp_hash(plain_otp: str, hashed_otp: str) -> bool:
    """Verify a plain OTP against a bcrypt hash."""
    try:
        return bcrypt.checkpw(plain_otp.encode("utf-8"), hashed_otp.encode("utf-8"))
    except Exception:
        return False

def create_or_update_otp(db: Session, phone: str) -> Tuple[str, Optional[str]]:
    """
    Creates or updates OTP record for phone.
    Enforces cooldown and returns (plain_otp, error_message).
    """
    now = datetime.utcnow()
    
    # Check existing OTP for cooldown
    existing_otp = (
        db.query(OTPVerification)
        .filter(OTPVerification.phone == phone, OTPVerification.verified == False)
        .order_by(OTPVerification.created_at.desc())
        .first()
    )
    
    if existing_otp:
        cooldown_end = existing_otp.created_at + timedelta(seconds=settings.OTP_RESEND_COOLDOWN_SECONDS)
        if now < cooldown_end:
            wait_seconds = int((cooldown_end - now).total_seconds())
            return "", f"Please wait {wait_seconds} seconds before requesting a new OTP."
    
    plain_otp = generate_numeric_otp(6)
    hashed = hash_otp(plain_otp)
    expires_at = now + timedelta(seconds=settings.OTP_EXPIRE_SECONDS)

    # Invalidate older unverified OTPs
    db.query(OTPVerification).filter(
        OTPVerification.phone == phone,
        OTPVerification.verified == False
    ).delete()

    otp_record = OTPVerification(
        phone=phone,
        hashed_otp=hashed,
        expires_at=expires_at,
        attempts=0,
        verified=False,
        created_at=now,
    )
    db.add(otp_record)
    db.commit()
    
    return plain_otp, None

def verify_phone_otp(db: Session, phone: str, user_otp: str) -> Tuple[bool, str]:
    """
    Verifies the provided OTP for phone.
    Enforces expiration, attempt limits, and single-use validity.
    """
    now = datetime.utcnow()
    
    otp_record = (
        db.query(OTPVerification)
        .filter(OTPVerification.phone == phone, OTPVerification.verified == False)
        .order_by(OTPVerification.created_at.desc())
        .first()
    )
    
    if not otp_record:
        return False, "No active OTP request found for this phone number. Please request a new OTP."
    
    # Check expiration
    if now > otp_record.expires_at:
        return False, "OTP has expired. Please request a new one."
    
    # Check maximum attempts
    if otp_record.attempts >= settings.MAX_OTP_ATTEMPTS:
        return False, "Maximum verification attempts exceeded. Please request a new OTP."
    
    otp_record.attempts += 1
    
    if not verify_otp_hash(user_otp.strip(), otp_record.hashed_otp):
        db.commit()
        remaining = settings.MAX_OTP_ATTEMPTS - otp_record.attempts
        if remaining > 0:
            return False, f"Invalid OTP. {remaining} attempt(s) remaining."
        return False, "Invalid OTP. Maximum attempts exceeded. Please request a new OTP."
    
    # Successful verification - mark as verified and invalid for reuse
    otp_record.verified = True
    db.commit()
    return True, "OTP verified successfully."
