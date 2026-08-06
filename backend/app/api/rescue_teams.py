from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.rescue_team import RescueTeam
from app.schemas.rescue_team import RescueTeamCreate, RescueTeamResponse

router = APIRouter(prefix="/rescue-teams", tags=["Rescue Teams"])

@router.post("/", response_model=RescueTeamResponse)
def create_team(team_in: RescueTeamCreate, db: Session = Depends(get_db)):
    new_team = RescueTeam(name=team_in.name, contact=team_in.contact, current_lat=team_in.current_lat, current_lon=team_in.current_lon)
    db.add(new_team)
    db.commit()
    db.refresh(new_team)
    return new_team

@router.get("/", response_model=List[RescueTeamResponse])
def list_teams(db: Session = Depends(get_db)):
    return db.query(RescueTeam).all()