from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class EmergencyCreate(BaseModel):
    title: str
    description: str
    latitude: float
    longitude: float
    audio_url: Optional[str] = None
    image_url: Optional[str] = None

class EmergencyResponse(BaseModel):
    id: int
    title: str
    description: str
    reporter_id: Optional[int]
    latitude: float
    longitude: float
    priority: str
    status: str
    is_fake: bool
    duplicate_of: Optional[int]
    audio_url: Optional[str]
    image_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True