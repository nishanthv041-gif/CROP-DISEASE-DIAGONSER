import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class Disease(Base):
    __tablename__ = "diseases"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    crop_id = Column(String(36), ForeignKey("crops.id", ondelete="CASCADE"), nullable=False)
    disease_name = Column(String(150), nullable=False, index=True)
    raw_class_name = Column(String(150), unique=True, nullable=False, index=True)
    is_healthy = Column(String(10), default="False")
    symptoms = Column(Text, nullable=True)
    causes = Column(Text, nullable=True)
    prevention = Column(Text, nullable=True)
    treatment = Column(Text, nullable=True)
    severity = Column(String(50), default="Moderate")  # Low, Moderate, High, Severe, None
    image_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    crop = relationship("Crop", back_populates="diseases")
