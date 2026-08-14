from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.crop import Crop
from app.models.disease import Disease
from app.schemas.crop import CropOut
from app.schemas.disease import DiseaseOut

router = APIRouter(prefix="/crops", tags=["Crop Information"])

@router.get("", response_model=List[CropOut])
def get_all_crops(db: Session = Depends(get_db)):
    """List all supported crops with their disease counts."""
    crops = db.query(Crop).all()
    results = []
    for c in crops:
        disease_count = db.query(Disease).filter(Disease.crop_id == c.id).count()
        results.append({
            "id": c.id,
            "crop_name": c.crop_name,
            "scientific_name": c.scientific_name,
            "description": c.description,
            "image_url": c.image_url,
            "category": c.category,
            "created_at": c.created_at,
            "disease_count": disease_count
        })
    return results

@router.get("/{crop_id}")
def get_crop_details(crop_id: str, db: Session = Depends(get_db)):
    """Get crop details and all its recognized pathological conditions."""
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Crop not found.")
    
    diseases = db.query(Disease).filter(Disease.crop_id == crop_id).all()
    return {
        "id": crop.id,
        "crop_name": crop.crop_name,
        "scientific_name": crop.scientific_name,
        "description": crop.description,
        "image_url": crop.image_url,
        "category": crop.category,
        "created_at": crop.created_at,
        "diseases": diseases
    }
