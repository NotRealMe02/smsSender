@echo off
echo 🚀 Deploying DaVinci Credit Gateway to Heroku...
echo.

REM Check if Heroku CLI is installed
heroku --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Heroku CLI not found. Please install it first:
    echo https://devcenter.heroku.com/articles/heroku-cli
    pause
    exit /b 1
)

REM Login to Heroku
echo 📝 Please login to Heroku...
heroku login

REM Create Heroku app
echo 🏗️ Creating Heroku app...
heroku create davinci-credit-gateway

REM Add environment variables
echo 🔧 Setting environment variables...
heroku config:set NODE_ENV=production --app davinci-credit-gateway
heroku config:set ADMIN_KEY=davinci_admin_2025 --app davinci-credit-gateway

REM Initialize git if not exists
if not exist .git (
    echo 📦 Initializing git repository...
    git init
    git add .
    git commit -m "Initial commit - DaVinci Credit Gateway"
)

REM Add Heroku remote
heroku git:remote --app davinci-credit-gateway

REM Deploy to Heroku
echo 🚀 Deploying to Heroku...
git add .
git commit -m "Deploy DaVinci Credit Gateway"
git push heroku main

REM Get app URL
echo ✅ Deployment complete!
heroku open --app davinci-credit-gateway

echo.
echo 🎉 Your credit gateway is now live!
echo 📊 Admin Panel: https://davinci-credit-gateway.herokuapp.com
echo 🔑 Admin Key: davinci_admin_2025
echo.
pause