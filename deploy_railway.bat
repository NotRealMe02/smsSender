@echo off
echo 🚂 Deploying DaVinci Credit Gateway to Railway...
echo.

REM Check if Railway CLI is installed
railway --version >nul 2>&1
if errorlevel 1 (
    echo 📦 Installing Railway CLI...
    npm install -g @railway/cli
)

REM Login to Railway
echo 🔐 Please login to Railway...
railway login

REM Initialize Railway project
echo 🏗️ Initializing Railway project...
railway init

REM Set environment variables
echo 🔧 Setting environment variables...
railway variables set ADMIN_KEY=davinci_admin_2025
railway variables set NODE_ENV=production

REM Deploy
echo 🚀 Deploying to Railway...
railway up

REM Get domain
echo 📡 Getting your live URL...
railway domain

echo.
echo ✅ Deployment complete!
echo 🎉 Your credit gateway is now LIVE!
echo 📊 Check Railway dashboard for your URL
echo 🔑 Admin Key: davinci_admin_2025
echo.
echo ⚠️  IMPORTANT: Update your Android app with the new URL!
echo.
pause