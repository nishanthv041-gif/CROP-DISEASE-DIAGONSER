from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime

class CropBase(BaseModel):
    crop_name: str
    scientific_name: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    category: Optional[str] = "Vegetable"

class CropCreate(CropBase):
    pass

class CropOut(CropBase):
    id: str
    created_at: datetime
    disease_count: Optional[int] = 0

    class Config:
        from_attributes = True
