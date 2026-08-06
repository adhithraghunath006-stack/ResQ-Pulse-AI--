import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "AI Infrastructure Damage Command Dashboard"
    
    # SQLite ko hi default fallback bana diya taaki Postgres ka jhanjhat hi khatam
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./disaster_db.db")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

    # 🎤 GNANI AI SPEECH INTEGRATION CONFIGURATIONS
    GNANI_API_KEY: str = os.getenv("GNANI_API_KEY", "").strip()
    GNANI_BASE_URL: str = os.getenv("GNANI_BASE_URL", "https://api.gnani.ai")
    
    GNANI_TIMEOUT: int = int(os.getenv("GNANI_TIMEOUT")) if os.getenv("GNANI_TIMEOUT") and os.getenv("GNANI_TIMEOUT").isdigit() else 60
    GNANI_LANGUAGE: str = os.getenv("GNANI_LANGUAGE", "en-IN")
    GNANI_ENABLE: bool = os.getenv("GNANI_ENABLE", "true").lower() == "true"
    GNANI_MAX_RETRIES: int = int(os.getenv("GNANI_MAX_RETRIES")) if os.getenv("GNANI_MAX_RETRIES") and os.getenv("GNANI_MAX_RETRIES").isdigit() else 3

settings = Settings()