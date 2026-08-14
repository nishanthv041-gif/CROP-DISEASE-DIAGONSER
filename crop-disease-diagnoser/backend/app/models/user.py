import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Enum
from app.database.base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=True, index=True)
    phone = Column(String(50), unique=True, nullable=True, index=True)
    google_id = Column(String(255), unique=True, nullable=True, index=True)
    auth_provider = Column(String(50), default="phone")  # "google", "phone", "email"
    profile_image = Column(String(500), nullable=True)
    role = Column(String(50), default="user")  # "user", "admin", "agronomist"
    preferred_language = Column(String(10), default="en")  # "en", "ta"
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
