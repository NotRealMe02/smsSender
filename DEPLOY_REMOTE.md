# 🚂 Deploy to Railway (Recommended - Free with generous limits)

## Quick Deploy

1. **Create Railway Account**: https://railway.app
2. **Connect GitHub** (optional) or **Deploy from CLI**

### Option A: GitHub Deployment (Recommended)
```bash
# 1. Create GitHub repository
git init
git add .
git commit -m "DaVinci Credit Gateway"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main

# 2. Go to railway.app
# 3. Click "New Project" 
# 4. Connect your GitHub repo
# 5. Railway will auto-deploy!
```

### Option B: CLI Deployment
```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login to Railway
railway login

# 3. Initialize project
railway init

# 4. Deploy
railway up

# 5. Set environment variables
railway variables set ADMIN_KEY=davinci_admin_2025

# 6. Get your URL
railway domain
```

## Your Live Server URLs (after deployment):
- **Admin Panel**: https://YOUR_APP.railway.app
- **API Base**: https://YOUR_APP.railway.app/api
- **Admin Key**: davinci_admin_2025

## Update Android App
Replace in MainActivity.java:
```java
// Change from:
String creditApiUrl = "http://10.0.2.2:3000/api/credits/" + deviceId;
String registerApiUrl = "http://10.0.2.2:3000/api/register";

// Change to:
String creditApiUrl = "https://YOUR_APP.railway.app/api/credits/" + deviceId;
String registerApiUrl = "https://YOUR_APP.railway.app/api/register";
```

## Alternative Free Hosting Options:

### 🔷 Render.com (Free tier)
```bash
# Connect GitHub repo to Render
# Auto-deploys on git push
# Free 750 hours/month
```

### 🟦 Vercel (Serverless - Good for Node.js)
```bash
npm install -g vercel
vercel --prod
```

### 🟨 Netlify (Free tier with functions)
```bash
npm install -g netlify-cli
netlify deploy --prod
```

## Why Railway is Recommended:
- ✅ **Free Plan**: 500 hours/month (enough for small business)
- ✅ **Automatic HTTPS**: Secure by default
- ✅ **Auto-deploy**: Connect GitHub for automatic deployments
- ✅ **Environment Variables**: Easy configuration
- ✅ **Persistent Storage**: SQLite database persists
- ✅ **Custom Domain**: Connect your own domain
- ✅ **Logs**: Full application logging
- ✅ **No Sleep**: Unlike Heroku, doesn't sleep on free tier