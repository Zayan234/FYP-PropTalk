# Deployment Guide for Render

This guide will help you deploy both the Whisper service and Next.js app to Render.

## Prerequisites

1. A Render account (sign up at https://render.com)
2. Your code pushed to a Git repository (GitHub, GitLab, or Bitbucket)

## Deployment Steps

### Option 1: Using render.yaml (Recommended)

1. **Push your code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

2. **Connect to Render:**
   - Go to https://dashboard.render.com
   - Click "New +" → "Blueprint"
   - Connect your GitHub repository
   - Render will automatically detect `render.yaml` and create both services

3. **Configure Environment Variables:**
   After deployment, go to the Next.js app service and set:
   - `WHISPER_SERVICE_URL` = `https://whisper-service.onrender.com` (use your actual Whisper service URL)

### Option 2: Manual Deployment

#### Step 1: Deploy Whisper Service

1. **Create a new Web Service:**
   - Go to Render Dashboard
   - Click "New +" → "Web Service"
   - Connect your repository
   - Configure:
     - **Name:** whisper-service
     - **Environment:** Python 3
     - **Build Command:** `pip install -r requirements.txt`
     - **Start Command:** `python whisper_service.py`
     - **Plan:** Starter (or Free)

2. **Add Environment Variables:**
   - `PORT` = `10000` (Render will set this automatically)
   - `PYTHON_VERSION` = `3.12.0`

3. **Wait for deployment** (first deploy takes ~5-10 minutes as it downloads the Whisper model)

4. **Note the service URL** (e.g., `https://whisper-service.onrender.com`)

#### Step 2: Deploy Next.js App

1. **Create another Web Service:**
   - Click "New +" → "Web Service"
   - Connect the same repository
   - Configure:
     - **Name:** proptalk-app
     - **Environment:** Node
     - **Build Command:** `npm install && npm run build`
     - **Start Command:** `npm start`
     - **Plan:** Starter (or Free)

2. **Add Environment Variables:**
   - `WHISPER_SERVICE_URL` = `https://whisper-service.onrender.com` (your Whisper service URL from Step 1)
   - `NODE_VERSION` = `18` (or your preferred version)

3. **Deploy!**

## Important Notes

### Free Tier Limitations

If using Render's free tier:
- Services spin down after 15 minutes of inactivity
- First request after spin-down takes ~30-60 seconds
- 750 hours/month free (enough for one service running 24/7)

### Whisper Model

- The Whisper 'base' model (~140MB) downloads on first start
- This is cached, so subsequent restarts are faster
- Consider upgrading to 'small' or 'medium' for better accuracy (edit `whisper_service.py` line 21)

### Performance

- Transcription takes 1-3 seconds on Render's Starter plan
- For faster processing, upgrade to a higher plan or use GPU instances

### Troubleshooting

**Whisper service fails to start:**
- Check logs for memory issues
- The 'base' model needs ~1GB RAM
- Upgrade to Starter plan if on Free tier

**Next.js can't connect to Whisper service:**
- Verify `WHISPER_SERVICE_URL` is set correctly
- Check Whisper service is running (visit `/health` endpoint)
- Ensure both services are in the same region for lower latency

**Transcription quality is poor:**
- This is likely a microphone/browser issue, not deployment
- Test locally first to ensure audio quality
- Check browser permissions for microphone access

## Monitoring

- View logs in Render Dashboard → Your Service → Logs
- Monitor health: `https://your-whisper-service.onrender.com/health`
- Check metrics in the Metrics tab

## Scaling

To handle more traffic:
1. Upgrade to a higher plan (more CPU/RAM)
2. Enable autoscaling in service settings
3. Consider using a CDN for the Next.js app

## Cost Estimate

**Free Tier:**
- Whisper Service: Free (with spin-down)
- Next.js App: Free (with spin-down)
- Total: $0/month

**Starter Plan (Recommended):**
- Whisper Service: $7/month (always on)
- Next.js App: $7/month (always on)
- Total: $14/month

## Alternative: Deploy Whisper Service Elsewhere

If Render is too slow for the Whisper service, consider:
- **Railway:** Similar to Render, good Python support
- **Fly.io:** Better for CPU-intensive tasks
- **AWS Lambda:** Serverless option (requires more setup)
- **DigitalOcean App Platform:** Good balance of price/performance

Just update `WHISPER_SERVICE_URL` in your Next.js app to point to the new service.
