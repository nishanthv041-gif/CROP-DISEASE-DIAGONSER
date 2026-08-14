import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    crop_id = Column(String(36), ForeignKey("crops.id", ondelete="SET NULL"), nullable=True)
    disease_id = Column(String(36), ForeignKey("diseases.id", ondelete="SET NULL"), nullable=True)
    
    crop_name = Column(String(100), nullable=False)
    disease_name = Column(String(150), nullable=False)
    confidence = Column(Float, nullable=False)
    severity = Column(String(50), default="Moderate")
    status = Column(String(50), default="Diseased")  # "Healthy", "Diseased"
    
    image_path = Column(String(500), nullable=False)
    heatmap_path = Column(String(500), nullable=True)
    top_predictions_json = Column(Text, nullable=True)
    user_notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    user = relationship("User")
    crop = relationship("Crop")
    disease = relationship("Disease")
    reports = relationship("Report", back_populates="prediction", cascade="all, delete-orphan")
