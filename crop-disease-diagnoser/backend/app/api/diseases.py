from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.disease import Disease
from app.models.crop import Crop
from app.schemas.disease import DiseaseOut

router = APIRouter(prefix="/diseases", tags=["Disease Information"])

@router.get("", response_model=List[DiseaseOut])
def get_all_diseases(
    crop_id: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """List all recognized plant diseases with filters."""
    query = db.query(Disease)
    if crop_id:
        query = query.filter(Disease.crop_id == crop_id)
    if severity:
        query = query.filter(Disease.severity == severity)
    if search:
        query = query.filter(
            (Disease.disease_name.ilike(f"%{search}%")) | 
            (Disease.symptoms.ilike(f"%{search}%"))
        )
    
    diseases = query.all()
    results = []
    for d in diseases:
        results.append({
            "id": d.id,
            "crop_id": d.crop_id,
            "crop_name": d.crop.crop_name if d.crop else "Unknown",
            "disease_name": d.disease_name,
            "raw_class_name": d.raw_class_name,
            "is_healthy": d.is_healthy,
            "symptoms": d.symptoms,
            "causes": d.causes,
            "prevention": d.prevention,
            "treatment": d.treatment,
            "severity": d.severity,
            "image_url": d.image_url,
            "created_at": d.created_at
        })
    return results

@router.get("/{disease_id}")
def get_disease_by_id(disease_id: str, db: Session = Depends(get_db)):
    """Get comprehensive clinical disease information."""
    d = db.query(Disease).filter(Disease.id == disease_id).first()
    if not d:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Disease not found.")
    
    return {
        "id": d.id,
        "crop_id": d.crop_id,
        "crop_name": d.crop.crop_name if d.crop else "Unknown",
        "disease_name": d.disease_name,
        "raw_class_name": d.raw_class_name,
        "is_healthy": d.is_healthy,
        "symptoms": d.symptoms,
        "causes": d.causes,
        "prevention": d.prevention,
        "treatment": d.treatment,
        "severity": d.severity,
        "image_url": d.image_url,
        "created_at": d.created_at
    }
