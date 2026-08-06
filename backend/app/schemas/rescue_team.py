from pydantic import BaseModel
from datetime import datetime

class RescueTeamCreate(BaseModel):
    name: str
    contact: str
    current_lat: float
    current_lon: float

class RescueTeamResponse(BaseModel):
    id: int
    name: str
    contact: str
    status: str
    current_lat: float
    current_lon: float
    updated_at: datetime

    class Config:
        from_attributes = True