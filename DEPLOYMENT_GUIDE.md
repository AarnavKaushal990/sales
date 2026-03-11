# 🚀 Complete Deployment Guide

## Step-by-Step Deployment Instructions

### Prerequisites
- GitHub Account
- Vercel Account (free)
- Render Account (free)
- Google Gemini API Key
- Gmail account (for email delivery - optional)

---

## 🔧 Phase 1: Local Testing (Do This First)

### 1.1 Clone & Setup

```bash
git clone <your-repo-url>
cd sales-insight-automator
```

### 1.2 Backend Setup

```bash
cd backend

# Copy environment template
cp .env.example .env

# Edit .env with your API keys
# GEMINI_API_KEY=your-key-here
# GMAIL_USER=your-email@gmail.com
# GMAIL_PASSWORD=your-app-password

# Install and run
npm install
npm start
```

Backend should be running at: `http://localhost:8000`
Swagger docs at: `http://localhost:8000/docs`

### 1.3 Frontend Setup (New Terminal)

```bash
cd frontend

npm install
npm run dev
```

Frontend should be running at: `http://localhost:5173`

### 1.4 Test the Application

1. Open `http://localhost:5173` in browser
2. Upload `sales_q1_2026.csv` file
3. (Optional) Enter your email to receive summary
4. Click "Generate Summary"
5. Verify AI summary is generated
6. Check logs for any errors

---

## 🐳 Phase 2: Docker Testing (Optional)

```bash
# From project root
docker-compose up --build

# Access:
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# Swagger: http://localhost:8000/docs

# Stop
docker-compose down
```

---

## 🌐 Phase 3: GitHub Setup

### 3.1 Create GitHub Repository

```bash
# From project root
git init
git add .
git commit -m "Initial commit: Sales Insight Automator"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/sales-insight-automator.git
git push -u origin main
```

### 3.2 Verify GitHub Actions

1. Go to: `https://github.com/YOUR_USERNAME/sales-insight-automator`
2. Click "Actions" tab
3. Verify CI/CD pipeline runs on push

---

## 📦 Phase 4: Deploy to Render (Backend)

### 4.1 Create Render Service

1. Go to https://render.com
2. Sign up (free tier)
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: `sales-automator-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

### 4.2 Add Environment Variables

In Render dashboard:

1. Go to your service
2. Settings → Environment
3. Add these variables:
   ```
   NODE_ENV=production
   PORT=8000
   GEMINI_API_KEY=<your-gemini-key>
   GMAIL_USER=<your-email>
   GMAIL_PASSWORD=<your-app-password>
   CLIENT_URL=https://your-frontend-domain.vercel.app
   ```

### 4.3 Deploy

1. Render auto-deploys on push to main
2. Check "Logs" tab for deployment status
3. Copy your backend URL: `https://sales-automator-backend-xxxxx.onrender.com`

**Wait for deployment to complete (2-3 minutes)**

---

## 🎨 Phase 5: Deploy to Vercel (Frontend)

### 5.1 Connect to Vercel

1. Go to https://vercel.com
2. Sign up (free tier)
3. Click "Import Project"
4. Select your GitHub repository
5. Configure:
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

### 5.2 Add Environment Variables

Before deploying:

1. Go to Project Settings
2. Environment Variables
3. Add:
   ```
   VITE_API_URL=https://sales-automator-backend-xxxxx.onrender.com
   ```
   (Use your Render backend URL from Phase 4.3)

### 5.3 Deploy

1. Click "Deploy"
2. Wait for deployment (1-2 minutes)
3. Copy your frontend URL: `https://your-project-name.vercel.app`

---

## ✅ Phase 6: Verification

### 6.1 Test Live Application

1. Open frontend URL in browser
2. Upload `sales_q1_2026.csv`
3. (Optional) Enter email address
4. Click "Generate Summary"
5. Verify it works

### 6.2 Test API Directly

```bash
# Get health status
curl https://sales-automator-backend-xxxxx.onrender.com/health

# View API docs
# https://sales-automator-backend-xxxxx.onrender.com/docs
```

### 6.3 Check Swagger Documentation

Visit: `https://sales-automator-backend-xxxxx.onrender.com/docs`

---

## 📝 Phase 7: Fill Submission Form

Fill the ChatGPT submission form with:

| Field | Value |
|-------|-------|
| **LinkedIn** | Your LinkedIn profile URL |
| **GitHub Repo Link** | `https://github.com/YOUR_USERNAME/sales-insight-automator` |
| **Frontend Deployed URL** | `https://your-project-name.vercel.app` |
| **Backend API URL** | `https://sales-automator-backend-xxxxx.onrender.com` |

---

## 🔒 Security Checklist

- ✅ Rate limiting enabled (10 req/15min)
- ✅ CORS configured
- ✅ Input validation implemented
- ✅ File upload restrictions (CSV, XLSX, 10MB max)
- ✅ Non-root Docker containers
- ✅ Security headers configured
- ✅ API documentation with Swagger
- ✅ Email validation
- ✅ Environment variables for sensitive data

---

## 📊 Testing with Sample Data

Use provided `sales_q1_2026.csv` file:

```
Date,Product_Category,Region,Units_Sold,Unit_Price,Revenue,Status
2026-01-05,Electronics,North,150,1200,180000,Shipped
...
```

Expected Output:
- Professional executive summary
- Revenue insights
- Regional performance analysis
- Product trends
- Business recommendations

---

## 🆘 Troubleshooting

### Backend not responding

```bash
# Check Render logs
# Dashboard → Your Service → Logs

# Verify environment variables are set
# Check GEMINI_API_KEY is valid
```

### Frontend showing errors

```bash
# Check browser console (F12)
# Verify VITE_API_URL environment variable
# Ensure backend is deployed and accessible
```

### Email not sending

- Gmail 2FA must be enabled
- Use App Password, not Gmail password
- Check GMAIL_USER and GMAIL_PASSWORD

### Swagger docs not loading

- Verify backend is running
- Check `/docs` endpoint
- Ensure swagger.js is correct

---

## 📈 Performance Tips

- Docker images optimized with multi-stage builds
- Frontend uses Vite for fast builds
- Nginx compression enabled
- Static asset caching configured
- Minimal Alpine Linux base images

---

## 🔄 Continuous Deployment

Every push to `main` branch triggers:
1. Lint check
2. Build verification
3. Docker build test
4. Security audit (npm audit)

View status in GitHub Actions tab.

---

## 📞 Need Help?

1. Check README.md in project root
2. Review error logs in terminal
3. Check Render/Vercel dashboard logs
4. Verify all environment variables are set

---

## ✨ You're All Set!

Your Sales Insight Automator is now production-ready and deployed! 🎉

**Key URLs to Remember:**
- Frontend: `https://your-app.vercel.app`
- Backend API: `https://your-backend.onrender.com`
- API Docs: `https://your-backend.onrender.com/docs`
- GitHub: `https://github.com/YOUR_USERNAME/sales-insight-automator`
