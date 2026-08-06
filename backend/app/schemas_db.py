import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from database import Base  # 🔥 Bas 'app.' hata diya taaki system instantly read kar le

class EmergencyReport(Base):
    __tablename__ = "emergency_reports"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    
    # AI Engine Outputs
    priority = Column(String, default="LOW")
    ai_confidence = Column(Float, default=90.0)
    damage_classification = Column(String, nullable=True) 
    is_fake = Column(Boolean, default=False)
    fake_report_analysis = Column(String, nullable=True)
    is_duplicate = Column(Boolean, default=False)
    suggested_dispatch = Column(String, nullable=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)