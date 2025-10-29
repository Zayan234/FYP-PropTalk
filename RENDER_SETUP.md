# Quick Render Setup

## Step-by-Step Instructions

### 1. Prepare Your Repository

```bash
# Initialize git if not already done
git init

# Add all files
git add .

# Commit
git commit -m "Ready for deployment"

# Create a GitHub repository and push
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### 2. Deploy to Render

#### Option A: Blueprint (Easiest)

1. Go to https://dashboard.render.com
2. Click **"New +"** → **"Blueprint"**
3. Connect your GitHub repository
4. Render will detect `render.yaml` and create both services automatically
5. After deployment, update the Next.js app's `WHISPER_SERVICE_URL` environment variable with the Whisper service URL

#### Option B: Manual (More Control)

**Deploy Whisper Service First:**

1. Go to https://dashboard.render.com
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Fill in:
   - **Name:** `whisper-service`
   - **Root Directory:** Leave blank
   - **Environment:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `python whisper_service.py`
5. Click **"Create Web Service"**
6. Wait for deployment (~5-10 minutes for first time)
7. **Copy the service URL** (e.g., `https://whisper-service.onrender.com`)

**Deploy Next.js App:**

1. Click **"New +"** → **"Web Service"** again
2. Connect the same repository
3. Fill in:
   - **Name:** `proptalk-app`
   - **Root Directory:** Leave blank
   - **Environment:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
4. Add Environment Variable:
   - **Key:** `WHISPER_SERVICE_URL`
   - **Value:** `https://whisper-service.onrender.com` (your Whisper service URL)
5. Click **"Create Web Service"**

### 3. Verify Deployment

1. **Check Whisper Service:**
   - Visit: `https://your-whisper-service.onrender.com/health`
   - Should return: `{"status":"healthy","model":"base"}`

2. **Check Next.js App:**
   - Visit: `https://your-app.onrender.com`
   - Try recording audio

### 4. Common Issues

**Issue: Whisper service takes forever to start**
- First deployment downloads the model (~140MB)
- Check logs for progress
- Subsequent starts are much faster

**Issue: "No speech detected"**
- This is usually a microphone/browser issue
- Test locally first
- Check browser permissions

**Issue: Services keep spinning down**
- You're on the free tier
- Upgrade to Starter ($7/month per service) for always-on

**Issue: Next.js can't connect to Whisper**
- Check `WHISPER_SERVICE_URL` is set correctly
- Verify Whisper service is running
- Check both services are deployed

### 5. Update Environment Variables

To update `WHISPER_SERVICE_URL` after deployment:

1. Go to your Next.js service in Render Dashboard
2. Click **"Environment"** tab
3. Find `WHISPER_SERVICE_URL`
4. Update with your Whisper service URL
5. Click **"Save Changes"**
6. Service will automatically redeploy

### 6. Monitor Your Services

- **Logs:** Dashboard → Service → Logs tab
- **Metrics:** Dashboard → Service → Metrics tab
- **Events:** Dashboard → Service → Events tab

### 7. Cost

**Free Tier:**
- Both services free
- Spin down after 15 min inactivity
- 750 hours/month total

**Starter Plan ($7/month each):**
- Always on
- Better performance
- No spin-down delays

### Need Help?

- Check logs in Render Dashboard
- Review `DEPLOYMENT.md` for detailed troubleshooting
- Render docs: https://render.com/docs
