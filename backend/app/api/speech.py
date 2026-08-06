import time
import logging
from typing import Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status
from app.core.config import settings
from app.services.gnani_service import GnaniService
from app.services.speech_service import SpeechService

# Setup robust endpoint logger
logger = logging.getLogger("resqplus.api.v1.speech")

router = APIRouter(prefix="/api/speech", tags=["Speech Telemetry Engine"])

# 🔌 Dependency Injection Provider Setup
def get_speech_service() -> SpeechService:
    """
    Factory dependency provider that initializes and injects the 
    GnaniService configuration state directly into the Speech Core Orchestrator.
    """
    gnani_instance = GnaniService(
        api_key=settings.GNANI_API_KEY,
        base_url=settings.GNANI_BASE_URL,
        language=settings.GNANI_LANGUAGE,
        timeout=settings.GNANI_TIMEOUT,
        max_retries=settings.GNANI_MAX_RETRIES,
        enabled=settings.GNANI_ENABLE
    )
    # Injecting custom instance tracker matching architecture layout requirements
    return SpeechService(gnani_service=gnani_instance)

@router.post("/transcribe", status_code=status.HTTP_200_OK)
async def transcribe_emergency_audio_payload(
    audio: UploadFile = File(...),
    language: Optional[str] = Form(None),
    speech_service: SpeechService = Depends(get_speech_service)
):
    """
    Production ingestion pipeline for parsing raw citizen/responder audio logs.
    Handles streaming buffers asynchronously, intercepts processing latency execution logs,
    and returns explicit engine diagnostics.
    
    Inputs:
    - audio: multipart/form-data binary payload stream
    - language: Optional string parameter to override backend defaults
    
    Outputs:
    Deterministic structured JSON payload mapped for dashboard matrices.
    """
    logger.info(f"[API SPEECH ROUTER] Ingesting multi-part request block: {audio.filename} ({audio.content_type})")
    
    # 🔍 Rule Validation Check: Validate audio content structures
    if not audio.content_type.startswith("audio/"):
        logger.warning(f"[API SPEECH ROUTER] Validation error: Rejected terminal payload layout type: {audio.content_type}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid payload buffer layout configuration. Submitted asset must be an audio track format."
        )

    try:
        # Read incoming telemetry files asynchronously to prevent main event loop blockages
        start_latency_clock = time.perf_counter()
        file_bytes = await audio.read()
        
        # Override language dynamically if explicitly specified in the request form pipeline
        if language:
            speech_service.gnani_service.language = language
            logger.info(f"[API SPEECH ROUTER] Dynamically adjusting primary pipeline language code path token to: {language}")

        # 🎯 Route directly into the Multi-Engine Speech Fallback Matrix Orchestrator
        transcript, deployed_engine, calculation_time = await speech_service.transcribe_emergency_audio(
            file_bytes=file_bytes,
            filename=audio.filename
        )
        
        # Ensure we always keep internal tracking precision matching downstream requirements
        total_latency = round(time.perf_counter() - start_latency_clock, 2)
        
        logger.info(f"[API SPEECH ROUTER] Transcribe processing finished cleanly. Engine: {deployed_engine} | Clock: {total_latency}s")
        
        return {
            "transcript": transcript,
            "engine": deployed_engine,
            "processing_time": total_latency
        }

    except HTTPException as http_ex:
        raise http_ex
    except Exception as general_err:
        logger.critical(f"[API SPEECH ROUTER] Severe pipeline interception error caught: {str(general_err)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal audio matrix extraction failure occurred inside core router loop."
        )
    finally:
        # Clean background network resource handles cleanly
        await audio.close()