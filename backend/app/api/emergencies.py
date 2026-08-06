from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.emergency import Emergency
from app.schemas.emergency import EmergencyCreate, EmergencyResponse
from app.api.websockets import manager

router = APIRouter(prefix="/emergencies", tags=["Emergencies"])

@router.post("/", response_model=EmergencyResponse)
async def create_emergency(emergency_in: EmergencyCreate, db: Session = Depends(get_db)):
    new_report = Emergency(
        title=emergency_in.title, description=emergency_in.description,
        latitude=emergency_in.latitude, longitude=emergency_in.longitude,
        audio_url=emergency_in.audio_url, image_url=emergency_in.image_url
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    await manager.broadcast({"event": "NEW_EMERGENCY", "data": {"id": new_report.id, "title": new_report.title}})
    return new_report

@router.get("/", response_model=List[EmergencyResponse])
def get_emergencies(db: Session = Depends(get_db)):
    return db.query(Emergency).order_by(Emergency.created_at.desc()).all()