from typing import Optional, List
from pydantic import BaseModel

class AssistantChatRequest(BaseModel):
    message: str
    language: str = "en"  # "en" or "ta"
    crop_context: Optional[str] = None
    disease_context: Optional[str] = None

class AssistantChatResponse(BaseModel):
    reply: str
    language: str
    suggested_actions: List[str] = []
    related_crops: List[str] = []
    timestamp: str
