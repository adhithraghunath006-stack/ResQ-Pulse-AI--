from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime
from app.database import Base

class RescueTeam(Base):
    __tablename__ = "rescue_teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    contact = Column(String, nullable=False)
    status = Column(String, default="AVAILABLE")
    current_lat = Column(Float, nullable=False)
    current_lon = Column(Float, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow)