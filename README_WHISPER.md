# Local Whisper Setup Guide

## Prerequisites

1. **Python 3.8+** installed on your system
2. **ffmpeg** installed (required by Whisper)

### Installing ffmpeg

**Windows:**
```bash
# Using Chocolatey
choco install ffmpeg

# Or download from: https://ffmpeg.org/download.html
```

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt update && sudo apt install ffmpeg
```

## Installation Steps

### 1. Create a Python virtual environment

```bash
python -m venv venv
```

### 2. Activate the virtual environment

**Windows (CMD):**
```bash
venv\Scripts\activate
```

**Windows (PowerShell):**
```bash
venv\Scripts\Activate.ps1
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

Note: The first time you run the service, Whisper will download the model (~140MB for 'base' model).

## Running the Service

### 1. Start the Python Whisper service

```bash
python whisper_service.py
```

The service will start on `http://localhost:5000`

### 2. Start your Next.js app (in a separate terminal)

```bash
npm run dev
```

## Model Options

You can change the Whisper model in `whisper_service.py` by modifying this line:

```python
model = whisper.load_model("base")
```

Available models (from fastest/least accurate to slowest/most accurate):
- `tiny` - ~39M parameters, ~1GB RAM
- `base` - ~74M parameters, ~1GB RAM (recommended)
- `small` - ~244M parameters, ~2GB RAM
- `medium` - ~769M parameters, ~5GB RAM
- `large` - ~1550M parameters, ~10GB RAM

## Troubleshooting

### Port already in use
If port 5000 is already in use, you can change it:

```bash
# Windows
set PORT=5001 & python whisper_service.py

# macOS/Linux
PORT=5001 python whisper_service.py
```

Then update `WHISPER_SERVICE_URL` in `.env.local` accordingly.

### CUDA/GPU Support
If you have an NVIDIA GPU and want faster transcription:

```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

## Benefits of Local Whisper

- No API costs
- Faster for repeated use (no network latency)
- Privacy - audio never leaves your machine
- Works offline
- No rate limits
