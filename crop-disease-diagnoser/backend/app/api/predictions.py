import os
import json
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.crop import Crop
from app.models.disease import Disease
from app.models.prediction import Prediction
from app.schemas.prediction import (
    PredictionResponse,
    PredictionHistoryItem,
    PredictionUpdateNotes,
    TopPredictionItem,
    ClinicalInfo
)
from app.auth.jwt import get_current_user
from app.firebase.dependencies import get_current_firebase_user
from app.ml.model import model_instance
from app.ml.gradcam import generate_gradcam_heatmap
from app.config import settings

router = APIRouter(prefix="/predictions", tags=["Crop Disease Predictions"])

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

@router.post("", response_model=PredictionResponse)
async def create_prediction(
    file: UploadFile = File(...),
    notes: Optional[str] = Form(None),
    current_user: User = Depends(get_current_firebase_user),
    db: Session = Depends(get_db)
):
    """
    Upload a leaf image or captured camera photo.
    Performs AI inference, Grad-CAM attention heatmap generation,
    and returns full pathology report.
    """
    # 1. Validate file extension and mime type
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file extension '{ext}'. Allowed: JPEG, PNG, WEBP."
        )

    # 2. Read and validate file size
    contents = await file.read()
    if len(contents) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size of {settings.MAX_UPLOAD_SIZE_MB}MB."
        )

    # 3. Save original image
    scan_id = str(uuid.uuid4())
    filename = f"{scan_id}{ext}"
    orig_rel_path = f"uploads/original/{filename}"
    orig_abs_path = os.path.join(settings.UPLOAD_DIR, "original", filename)
    
    with open(orig_abs_path, "wb") as f:
        f.write(contents)

    # 4. Run AI Model Inference
    try:
        pred_result = model_instance.predict(orig_abs_path)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI model inference failed: {str(e)}"
        )

    # 5. Generate Grad-CAM Explainable AI Heatmap
    heatmap_filename = f"{scan_id}_heatmap.jpg"
    heatmap_rel_path = f"uploads/heatmaps/{heatmap_filename}"
    heatmap_abs_path = os.path.join(settings.UPLOAD_DIR, "heatmaps", heatmap_filename)
    
    is_diseased = pred_result["status"] == "Diseased"
    generate_gradcam_heatmap(orig_abs_path, heatmap_abs_path, is_diseased=is_diseased)

    # 6. Lookup or match Crop and Disease in Database
    crop_obj = db.query(Crop).filter(Crop.crop_name == pred_result["crop"]).first()
    disease_obj = db.query(Disease).filter(Disease.raw_class_name == pred_result["raw_class"]).first()

    # 7. Persist Prediction record
    db_prediction = Prediction(
        id=scan_id,
        user_id=current_user.id,
        crop_id=crop_obj.id if crop_obj else None,
        disease_id=disease_obj.id if disease_obj else None,
        crop_name=pred_result["crop"],
        disease_name=pred_result["disease"],
        confidence=pred_result["confidence"],
        severity=pred_result["severity"],
        status=pred_result["status"],
        image_path=f"/{orig_rel_path.replace(chr(92), '/')}",
        heatmap_path=f"/{heatmap_rel_path.replace(chr(92), '/')}",
        top_predictions_json=json.dumps(pred_result["top_predictions"]),
        user_notes=notes,
    )
    db.add(db_prediction)
    db.commit()
    db.refresh(db_prediction)

    # 8. Return response
    return {
        "id": db_prediction.id,
        "crop": db_prediction.crop_name,
        "disease": db_prediction.disease_name,
        "confidence": db_prediction.confidence,
        "severity": db_prediction.severity,
        "status": db_prediction.status,
        "image_url": db_prediction.image_path,
        "heatmap_url": db_prediction.heatmap_path,
        "clinical_info": pred_result["clinical_info"],
        "top_predictions": pred_result["top_predictions"],
        "created_at": db_prediction.created_at
    }

@router.get("", response_model=List[PredictionHistoryItem])
def get_prediction_history(
    crop: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_firebase_user),
    db: Session = Depends(get_db)
):
    """Retrieve scan history for current authenticated user."""
    query = db.query(Prediction).filter(Prediction.user_id == current_user.id)
    if crop:
        query = query.filter(Prediction.crop_name.ilike(f"%{crop}%"))
    if status_filter:
        query = query.filter(Prediction.status == status_filter)
    
    predictions = query.order_by(Prediction.created_at.desc()).offset(offset).limit(limit).all()
    return predictions

@router.get("/{prediction_id}")
def get_prediction_by_id(
    prediction_id: str,
    current_user: User = Depends(get_current_firebase_user),
    db: Session = Depends(get_db)
):
    """Retrieve full details of a specific prediction."""
    pred = db.query(Prediction).filter(
        Prediction.id == prediction_id,
        Prediction.user_id == current_user.id
    ).first()
    
    if not pred:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan record not found.")

    # Get clinical info from Disease or ML catalog
    disease_info = None
    if pred.disease:
        disease_info = {
            "symptoms": pred.disease.symptoms,
            "causes": pred.disease.causes,
            "prevention": pred.disease.prevention,
            "treatment": pred.disease.treatment,
            "tamil_name": f"{pred.crop_name} - {pred.disease.disease_name}"
        }
        
    top_preds = []
    if pred.top_predictions_json:
        try:
            top_preds = json.loads(pred.top_predictions_json)
        except Exception:
            pass

    return {
        "id": pred.id,
        "crop": pred.crop_name,
        "disease": pred.disease_name,
        "confidence": pred.confidence,
        "severity": pred.severity,
        "status": pred.status,
        "image_url": pred.image_path,
        "heatmap_url": pred.heatmap_path,
        "clinical_info": disease_info or {},
        "top_predictions": top_preds,
        "user_notes": pred.user_notes,
        "created_at": pred.created_at
    }

@router.delete("/{prediction_id}")
def delete_prediction(
    prediction_id: str,
    current_user: User = Depends(get_current_firebase_user),
    db: Session = Depends(get_db)
):
    """Delete a diagnosis scan from history."""
    pred = db.query(Prediction).filter(
        Prediction.id == prediction_id,
        Prediction.user_id == current_user.id
    ).first()
    
    if not pred:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan record not found.")

    db.delete(pred)
    db.commit()
    return {"message": "Scan deleted successfully."}

@router.put("/{prediction_id}/notes")
def update_prediction_notes(
    prediction_id: str,
    payload: PredictionUpdateNotes,
    current_user: User = Depends(get_current_firebase_user),
    db: Session = Depends(get_db)
):
    """Add or edit farmer notes for a scan."""
    pred = db.query(Prediction).filter(
        Prediction.id == prediction_id,
        Prediction.user_id == current_user.id
    ).first()
    
    if not pred:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan record not found.")

    pred.user_notes = payload.user_notes
    db.commit()
    return {"message": "Notes updated successfully."}
