from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.schemas.auth import UserOut, UserUpdate
from app.auth.jwt import get_current_user

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/me", response_model=UserOut)
def get_user_profile(current_user: User = Depends(get_current_user)):
    """Retrieve profile of authenticated user."""
    return current_user

@router.put("/me", response_model=UserOut)
def update_user_profile(
    payload: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update profile information (name, preferred language, profile picture)."""
    if payload.name is not None:
        current_user.name = payload.name
    if payload.email is not None:
        # check unique email
        existing = db.query(User).filter(User.email == payload.email, User.id != current_user.id).first()
        if existing:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already in use.")
        current_user.email = payload.email
    if payload.preferred_language is not None:
        current_user.preferred_language = payload.preferred_language
    if payload.profile_image is not None:
        current_user.profile_image = payload.profile_image

    db.commit()
    db.refresh(current_user)
    return current_user
