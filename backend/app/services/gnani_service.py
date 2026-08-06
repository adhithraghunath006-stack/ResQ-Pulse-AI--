import os
import time
import asyncio
import logging
from typing import Optional
import httpx

# Configure robust production structured logging
logger = logging.getLogger("resqplus.services.gnani")
logging.basicConfig(level=logging.INFO)

class GnaniService:
    """
    Production-grade service handling authentication, multi-part audio transmission,
    polling execution, and exception handling for the Gnani AI Speech-to-Text API framework.
    """

    def __init__(
        self,
        api_key: str,
        base_url: str,
        language: str = "en-IN",
        timeout: int = 30,
        max_retries: int = 3,
        enabled: bool = True
    ):
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.language = language
        self.timeout = timeout
        self.max_retries = max_retries
        self.enabled = enabled

    async def transcribe_audio_async(self, file_bytes: bytes, filename: str) -> Optional[str]:
        """
        Asynchronously streams the raw audio payload directly to the Gnani AI Speech platform.
        Implements rigorous exponential backoff retry mechanics and failover execution layers.
        
        :param file_bytes: Raw binary bytes of the incoming audio track.
        :param filename: Original name string of the uploaded buffer (e.g., responder_log.wav).
        :return: Transcribed string from Gnani AI if successful, None if it encounters failure.
        """
        if not self.enabled:
            logger.warning("[GNANI SERVICE] Integration explicitly disabled via core configuration configurations. Bypassing engine.")
            return None

        # Prepare HTTP parameters, multipart form metrics, and authorization headers
        # Note: Adjust endpoint path routes ('/v1/recognize' etc.) based on your explicit Gnani service spec tier
        url = f"{self.base_url}/v1/recognize" 
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Accept": "application/json"
        }
        data = {
            "language": self.language,
            "encoding": "wav"  # Safe standard fallback, dynamically read from file headers if needed
        }
        files = {
            "audio": (filename, file_bytes, "audio/wav")
        }

        # Operational Retry Loop using Async Backoff Pattern
        for attempt in range(1, self.max_retries + 1):
            try:
                logger.info(f"[GNANI SERVICE] Initiating async audio upload telemetry. Attempt {attempt} of {self.max_retries}...")
                
                async with httpx.AsyncClient(timeout=float(self.timeout)) as client:
                    start_time = time.perf_counter()
                    response = await client.post(url, headers=headers, data=data, files=files)
                    latency = time.perf_counter() - start_time
                    
                    logger.info(f"[GNANI SERVICE] Network execution completed in {latency:.4f}s with status code: {response.status_code}")

                    if response.status_code == 200:
                        response_data = response.json()
                        # Extract transcript based on generic production JSON structure returned by Gnani AI
                        transcript = response_data.get("transcript") or response_data.get("text")
                        
                        if transcript:
                            logger.info("[GNANI SERVICE] Audio successfully decoded by primary ASR matrix engine.")
                            return str(transcript).strip()
                        
                        logger.warning("[GNANI SERVICE] Response payload returned valid HTTP 200 but contained empty string tokens.")
                    
                    # Handle rate limits (HTTP 429) or transient server errors gracefully
                    elif response.status_code in [429, 502, 503, 504]:
                        logger.warning(f"[GNANI SERVICE] Transient network response received ({response.status_code}). Triggering backoff loop.")
                    else:
                        logger.error(f"[GNANI SERVICE] Terminal status code rejected from upstream node: {response.status_code}. Response: {response.text}")
                        return None

            except httpx.TimeoutException:
                logger.error(f"[GNANI SERVICE] Network timeout threshold of {self.timeout}s breached on attempt {attempt}.")
            except httpx.NetworkError as net_err:
                logger.error(f"[GNANI SERVICE] Transport socket routing exception encountered on attempt {attempt}: {str(net_err)}")
            except Exception as e:
                logger.critical(f"[GNANI SERVICE] Unhandled critical runtime loop error occurred: {str(e)}", exc_info=True)
                return None

            # Apply incremental backoff delay before re-evaluating network loop unless it was the final execution cycle
            if attempt < self.max_retries:
                sleep_duration = 2 ** attempt
                logger.info(f"[GNANI SERVICE] Cool-down loop activated. Backing off for {sleep_duration} seconds...")
                await asyncio.sleep(sleep_duration)

        logger.critical("[GNANI SERVICE] Max retry cycle exhausted. Gnani Primary Speech pipeline declared unavailable.")
        return None