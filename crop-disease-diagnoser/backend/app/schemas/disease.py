from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class DiseaseBase(BaseModel):
    disease_name: str
    raw_class_name: str
    crop_id: str
    is_healthy: Optional[str] = "False"
    symptoms: Optional[str] = None
    causes: Optional[str] = None
    prevention: Optional[str] = None
    treatment: Optional[str] = None
    severity: Optional[str] = "Moderate"
    image_url: Optional[str] = None

class DiseaseCreate(DiseaseBase):
    pass

class DiseaseOut(DiseaseBase):
    id: str
    crop_name: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
