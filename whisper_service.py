"""
Local Whisper transcription service
Runs a Flask server that handles audio transcription using faster-whisper
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from faster_whisper import WhisperModel
import tempfile
import os
import logging
import subprocess

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Load Whisper model with better settings
# Using 'base' model for faster processing and better compatibility
logger.info("Loading Whisper model...")
model = WhisperModel("base", device="cpu", compute_type="int8")
logger.info("Whisper model loaded successfully!")

def convert_audio_to_wav(input_path):
    """Convert audio to WAV format with proper settings for Whisper"""
    output_path = input_path.replace('.webm', '.wav')
    
    try:
        # Convert to 16kHz mono WAV with audio normalization
        result = subprocess.run([
            'ffmpeg',
            '-i', input_path,
            '-ar', '16000',  # 16kHz sample rate
            '-ac', '1',      # Mono
            '-c:a', 'pcm_s16le',  # 16-bit PCM
            '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',  # Normalize audio levels
            '-y',            # Overwrite output
            output_path
        ], check=True, capture_output=True, text=True)
        
        logger.info(f"Audio converted successfully to WAV format")
        return output_path
    except subprocess.CalledProcessError as e:
        logger.error(f"FFmpeg conversion error: {e.stderr}")
        # Try without normalization as fallback
        try:
            subprocess.run([
                'ffmpeg',
                '-i', input_path,
                '-ar', '16000',
                '-ac', '1',
                '-c:a', 'pcm_s16le',
                '-y',
                output_path
            ], check=True, capture_output=True)
            logger.info(f"Audio converted (without normalization)")
            return output_path
        except:
            raise Exception("Failed to convert audio format")

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "model": "base"})

@app.route('/transcribe', methods=['POST'])
def transcribe():
    """Transcribe audio file"""
    temp_webm_path = None
    temp_wav_path = None
    
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No audio file provided"}), 400
        
        audio_file = request.files['file']
        
        if audio_file.filename == '':
            return jsonify({"error": "Empty filename"}), 400
        
        logger.info(f"Received audio file: {audio_file.filename}, size: {audio_file.content_length} bytes")
        
        # Save the uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix='.webm') as temp_file:
            audio_file.save(temp_file.name)
            temp_webm_path = temp_file.name
        
        # Check file size
        file_size = os.path.getsize(temp_webm_path)
        logger.info(f"WebM file size: {file_size} bytes")
        
        if file_size < 1000:
            return jsonify({"error": "Audio file too small, please record for longer"}), 400
        
        # Convert to WAV for better processing
        logger.info("Converting audio to WAV format...")
        temp_wav_path = convert_audio_to_wav(temp_webm_path)
        
        # Check WAV file size
        wav_size = os.path.getsize(temp_wav_path)
        logger.info(f"WAV file size: {wav_size} bytes")
        
        # Transcribe the audio with optimized settings
        logger.info("Starting transcription...")
        segments, info = model.transcribe(
            temp_wav_path,
            beam_size=5,
            language="en",  # Set to English for better accuracy (change if needed)
            vad_filter=False,  # Disable VAD for now to see if it helps
            temperature=0.0,  # More deterministic output
            compression_ratio_threshold=2.4,
            log_prob_threshold=-1.0,
            no_speech_threshold=0.4,  # Lower threshold (more likely to detect speech)
            condition_on_previous_text=False
        )
        
        # Combine all segments into one text
        text_segments = []
        segment_count = 0
        for segment in segments:
            segment_count += 1
            segment_text = segment.text.strip()
            logger.info(f"Segment {segment_count}: '{segment_text}'")
            if segment_text:
                text_segments.append(segment_text)
        
        text = " ".join(text_segments).strip()
        
        logger.info(f"Total segments: {segment_count}")
        logger.info(f"Detected language: {info.language} (probability: {info.language_probability:.2f})")
        logger.info(f"Transcription result: '{text}'")
        
        if not text:
            return jsonify({"error": "No speech detected in audio"}), 400
        
        return jsonify({"text": text})
    
    except Exception as e:
        logger.error(f"Transcription error: {str(e)}", exc_info=True)
        return jsonify({"error": str(e)}), 500
    
    finally:
        # Clean up temporary files
        if temp_webm_path and os.path.exists(temp_webm_path):
            os.remove(temp_webm_path)
        if temp_wav_path and os.path.exists(temp_wav_path):
            os.remove(temp_wav_path)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    logger.info(f"Starting Whisper service on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=False)
