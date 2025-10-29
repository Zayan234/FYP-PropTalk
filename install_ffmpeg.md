# Installing ffmpeg on Windows (No Admin Required)

## Method 1: Direct Download

1. **Download ffmpeg:**
   - Go to: https://github.com/BtbN/FFmpeg-Builds/releases
   - Download: `ffmpeg-master-latest-win64-gpl.zip`

2. **Extract the zip file:**
   - Extract to a location like: `C:\Users\[YourUsername]\ffmpeg`
   - Or extract to your project folder: `D:\7 sem\fyp\proptalk-app-2\ffmpeg`

3. **Add to PATH (for current session only):**
   ```cmd
   set PATH=%PATH%;D:\7 sem\fyp\proptalk-app-2\ffmpeg\bin
   ```
   
   Or if you extracted to your user folder:
   ```cmd
   set PATH=%PATH%;C:\Users\[YourUsername]\ffmpeg\bin
   ```

4. **Verify installation:**
   ```cmd
   ffmpeg -version
   ```

## Method 2: Use Chocolatey with Admin Rights

Open PowerShell as Administrator (Right-click PowerShell → Run as Administrator):

```powershell
choco install ffmpeg
```

## Method 3: Scoop (Package Manager - No Admin)

If you don't have Scoop installed:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
Invoke-RestMethod -Uri https://get.scoop.sh | Invoke-Expression
```

Then install ffmpeg:
```powershell
scoop install ffmpeg
```

## After Installing ffmpeg

Continue with the Python setup:

```cmd
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python whisper_service.py
```
