from typing import Optional, List, Dict, Any
from pydantic import BaseModel
from datetime import datetime

class TopPredictionItem(BaseModel):
    crop: str
    disease: str
    confidence: float
    status: str
    severity: str

class ClinicalInfo(BaseModel):
    symptoms: Optional[str] = None
    causes: Optional[str] = None
    prevention: Optional[str] = None
    treatment: Optional[str] = None
    tamil_name: Optional[str] = None
    tamil_treatment: Optional[str] = None

class PredictionResponse(BaseModel):
    id: str
    crop: str
    disease: str
    confidence: float
    severity: str
    status: str  # "Healthy", "Diseased"
    image_url: str
    heatmap_url: Optional[str] = None
    clinical_info: ClinicalInfo
    top_predictions: List[TopPredictionItem]
    created_at: datetime

class PredictionHistoryItem(BaseModel):
    id: str
    crop_name: str
    disease_name: str
    confidence: float
    severity: str
    status: str
    image_path: str
    heatmap_path: Optional[str] = None
    user_notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class PredictionUpdateNotes(BaseModel):
    user_notes: str
