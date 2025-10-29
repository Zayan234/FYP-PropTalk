# Deployment Checklist

Before deploying to Render, make sure you've completed these steps:

## Pre-Deployment

- [ ] Test locally that Whisper service works
  - [ ] Run `python whisper_service.py`
  - [ ] Visit `http://localhost:5000/health`
  - [ ] Test transcription in your app

- [ ] Test locally that Next.js app works
  - [ ] Run `npm run build` (should complete without errors)
  - [ ] Run `npm start`
  - [ ] Visit `http://localhost:3000`

- [ ] Clean up debug files
  - [ ] Remove or ignore `debug_audio.webm` and `debug_audio.wav`
  - [ ] Remove `test_whisper.py` and `test_microphone.html` (or add to .gitignore)

- [ ] Verify files are ready
  - [ ] `requirements.txt` exists with all Python dependencies
  - [ ] `whisper_service.py` is production-ready (no debug code)
  - [ ] `package.json` has correct build and start scripts
  - [ ] `.gitignore` excludes venv, node_modules, etc.

## Git Setup

- [ ] Initialize git repository
  ```bash
  git init
  ```

- [ ] Add all files
  ```bash
  git add .
  ```

- [ ] Commit
  ```bash
  git commit -m "Initial commit - ready for deployment"
  ```

- [ ] Create GitHub repository
  - Go to https://github.com/new
  - Create a new repository
  - Don't initialize with README (you already have files)

- [ ] Push to GitHub
  ```bash
  git remote add origin YOUR_GITHUB_REPO_URL
  git branch -M main
  git push -u origin main
  ```

## Render Deployment

### Method 1: Blueprint (Recommended)

- [ ] Go to https://dashboard.render.com
- [ ] Click "New +" → "Blueprint"
- [ ] Connect your GitHub repository
- [ ] Wait for both services to deploy
- [ ] Copy Whisper service URL
- [ ] Update Next.js app environment variable:
  - Go to Next.js service → Environment
  - Set `WHISPER_SERVICE_URL` to your Whisper service URL
  - Save changes

### Method 2: Manual

**Whisper Service:**
- [ ] Create new Web Service
- [ ] Connect GitHub repository
- [ ] Set environment to Python 3
- [ ] Build command: `pip install -r requirements.txt`
- [ ] Start command: `python whisper_service.py`
- [ ] Deploy and wait (~5-10 minutes first time)
- [ ] Copy the service URL

**Next.js App:**
- [ ] Create new Web Service
- [ ] Connect same GitHub repository
- [ ] Set environment to Node
- [ ] Build command: `npm install && npm run build`
- [ ] Start command: `npm start`
- [ ] Add environment variable:
  - Key: `WHISPER_SERVICE_URL`
  - Value: (your Whisper service URL)
- [ ] Deploy

## Post-Deployment

- [ ] Test Whisper service health
  - Visit: `https://your-whisper-service.onrender.com/health`
  - Should return: `{"status":"healthy","model":"base"}`

- [ ] Test Next.js app
  - Visit: `https://your-app.onrender.com`
  - Try recording audio
  - Check transcription works

- [ ] Check logs for errors
  - Render Dashboard → Service → Logs

- [ ] Monitor first few requests
  - Free tier: First request after spin-down takes ~30-60 seconds
  - Starter plan: Always on, faster response

## Troubleshooting

If something doesn't work:

1. **Check Logs**
   - Render Dashboard → Your Service → Logs tab
   - Look for error messages

2. **Verify Environment Variables**
   - Next.js service should have `WHISPER_SERVICE_URL` set
   - Should point to your Whisper service URL

3. **Test Whisper Service Directly**
   - Visit `/health` endpoint
   - Should return healthy status

4. **Check Build Logs**
   - Look for failed dependencies
   - Ensure Python 3.12 is being used
   - Ensure Node version is compatible

5. **Common Issues**
   - "Module not found": Check requirements.txt or package.json
   - "Port already in use": Render handles this automatically
   - "No speech detected": Microphone/browser issue, not deployment
   - Services spinning down: Upgrade to Starter plan

## Success Criteria

Your deployment is successful when:

- [ ] Whisper service `/health` endpoint returns healthy status
- [ ] Next.js app loads without errors
- [ ] You can record audio in the app
- [ ] Audio is transcribed correctly
- [ ] No errors in logs

## Next Steps

After successful deployment:

1. **Share your app URL** with users
2. **Monitor usage** in Render Dashboard
3. **Consider upgrading** to Starter plan for better performance
4. **Set up custom domain** (optional)
5. **Enable auto-deploy** from GitHub (optional)

## Cost Reminder

- **Free Tier:** Both services free, but spin down after 15 min
- **Starter Plan:** $7/month per service ($14 total) for always-on
- **Recommended:** Start with free, upgrade if needed

---

Need help? Check `DEPLOYMENT.md` for detailed troubleshooting or `RENDER_SETUP.md` for step-by-step instructions.
