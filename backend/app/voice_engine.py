import os
from pathlib import Path
from faster_whisper import WhisperModel

# CPU execution ke liye standard float32 precision configure kiya hai
# Isse model crash nahi karega aur local RAM par smoothly chalega
MODEL_SIZE = "base" # 'tiny' bhi use kar sakte ho agar processing aur fast chahiye

print(f"📦 Loading Local Faster-Whisper ({MODEL_SIZE}) on CPU...")
try:
    # Force CPU computation structure
    model = WhisperModel(MODEL_SIZE, device="cpu", compute_type="float32")
    print("🔥 Faster-Whisper CPU Engine Loaded Successfully!")
except Exception as e:
    print(f"❌ Error loading Whisper Model: {e}")
    model = None

def transcribe_audio_file(file_path: str) -> str:
    """
    Takes an uploaded audio file path and returns the transcribed text string locally.
    """
    if model is None:
        return "Voice engine unavailable due to model allocation failure."
        
    if not os.path.exists(file_path):
        return "Audio file path vector target not found."
        
    try:
        # Run local CPU inference
        segments, info = model.transcribe(file_path, beam_size=5)
        
        # Merge all segments into a single cohesive string paragraph
        transcription = " ".join([segment.text for segment in segments])
        return transcription.strip()
        
    except Exception as e:
        print(f"❌ Transcription Inference Error: {e}")
        return f"Local audio parsing failed: {str(e)}"