# 🔗 Deployment Links & Quick Access

## 📍 Your Project Location
```
C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch
```

---

## 🌐 Services to Create Accounts On

1. **GitHub** (if you don't have account)
   - https://github.com/join

2. **Railway** (Backend Hosting)
   - https://railway.app/
   - Sign up with GitHub (easiest)

3. **Vercel** (Frontend Hosting)
   - https://vercel.com/signup
   - Sign up with GitHub (easiest)

---

## 🚀 Deployment Links (Click in Order)

### Step 1: Push to GitHub
```bash
# In PowerShell
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch
git init
git add .
git commit -m "Relay: Voice AI Counselor"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/vibematch.git
git push -u origin main
```

**Your GitHub repo:** 
```
https://github.com/YOUR_USERNAME/vibematch
```

### Step 2: Create Railway Project
1. Go to **https://railway.app/dashboard**
2. Click **New Project**
3. Choose **Deploy from GitHub repo**
4. Select your `vibematch` repo
5. Set env vars → Add:
   - `LIVEKIT_URL` = `ws://livekit:7880`
   - `LIVEKIT_API_KEY` = `devkey`
   - `LIVEKIT_API_SECRET` = `secret`
6. Click **Deploy**

**Your Railway project URL:** 
```
https://railway.app/project/YOUR_PROJECT_ID
```

**Your live backend:** 
```
https://your-relay-backend.up.railway.app
```

### Step 3: Create Vercel Project
1. Go to **https://vercel.com/new**
2. Click **Import Git Repository**
3. Search for `vibematch` (on your GitHub)
4. Select it → Click **Import**
5. Set env vars → Add:
   - `VITE_LIVEKIT_URL` = `https://your-relay-backend.up.railway.app`
   - `VITE_API_URL` = `https://your-relay-backend.up.railway.app/api`
6. Click **Deploy**

**Your Vercel project URL:**
```
https://vercel.com/YOUR_USERNAME/vibematch
```

**Your live frontend:**
```
https://vibematch-YOUR_USERNAME.vercel.app
```

---

## ✅ Once Deployed (Your Live Links)

After deployment, your Relay will be live at:

| Component | Your URL |
|-----------|----------|
| **Frontend (Web App)** | `https://vibematch-YOUR_USERNAME.vercel.app` |
| **Backend API** | `https://your-relay-backend.up.railway.app` |
| **LiveKit Server** | `ws://your-relay-backend.up.railway.app:7880` |
| **GitHub Repo** | `https://github.com/YOUR_USERNAME/vibematch` |
| **Railway Dashboard** | `https://railway.app/project/YOUR_PROJECT_ID` |
| **Vercel Dashboard** | `https://vercel.com/YOUR_USERNAME/vibematch` |

---

## 📖 Documentation Links

- **Getting Started:** `README_START_HERE.md`
- **Full Deployment Guide:** `DEPLOYMENT.md` (5000+ words)
- **Local Testing:** `LAUNCH_GUIDE.md`
- **Architecture & Features:** `README_DEPLOYMENT.md`
- **File Reference:** `DEPLOYMENT_FILES.md`

---

## 🎤 First Use (After Deployment)

1. Open: `https://vibematch-YOUR_USERNAME.vercel.app`
2. Allow microphone permissions
3. Click **"Start Session"**
4. Speak: *"I want to study computer science in California with a budget under $50k"*
5. Relay responds with college recommendations! 🎓

---

## 🐛 Quick Troubleshooting

### Frontend won't connect to backend?
- Check Vercel env vars:
  - `VITE_LIVEKIT_URL` correct?
  - `VITE_API_URL` correct?
- Redeploy: Go to Vercel dashboard → Your project → Deployments → Redeploy

### Backend not starting on Railway?
- Check logs: Railway dashboard → Your project → Logs
- Common issues:
  - Missing env vars (set them in Variables tab)
  - Port conflicts (Railway assigns ports automatically)
  - Docker image build failed (check Build Logs)

### WebSocket connection fails?
- Make sure `VITE_LIVEKIT_URL` starts with `ws://` not `http://`
- Check Railway backend is running: `https://your-backend.up.railway.app/health`

---

## 📊 Service Status Check

After deployment, verify all services:

```bash
# Check backend health
curl https://your-relay-backend.up.railway.app/health

# Check LiveKit config
curl https://your-relay-backend.up.railway.app/api/livekit/config

# Should return:
# {"url":"ws://...","api_key":"...","room":"relay-counselor"}
```

---

## 🔄 Auto-Deploy on Git Push (Optional)

GitHub Actions is set up to auto-deploy when you push to main:

```bash
# Make changes
git add .
git commit -m "Update counselor prompt"
git push origin main

# GitHub Actions → Automatically tests & deploys to Railway + Vercel
# Check progress: https://github.com/YOUR_USERNAME/vibematch/actions
```

---

## 💡 Next Steps After Deployment

1. ✅ Verify everything works
2. 🎨 Customize the counselor prompt (in `relay_agent.py`)
3. 🔍 Replace mock college search with real data
4. 👤 Add user authentication
5. 📊 Add analytics & monitoring
6. 🚀 Celebrate! 🎉

---

## 📞 Still Need Help?

- **Local testing issues?** → `LAUNCH_GUIDE.md`
- **Deployment steps unclear?** → `DEPLOYMENT.md`
- **Need architecture diagram?** → `README_DEPLOYMENT.md`
- **Can't find a file?** → `DEPLOYMENT_FILES.md`

---

## 🎯 Summary

| Action | Link |
|--------|------|
| **GitHub Signup** | https://github.com/join |
| **Create Railway Account** | https://railway.app/ |
| **Create Vercel Account** | https://vercel.com/signup |
| **GitHub New Repo** | https://github.com/new |
| **Railway Dashboard** | https://railway.app/dashboard |
| **Vercel New Project** | https://vercel.com/new |
| **Your Frontend** | `https://vibematch-YOUR_USERNAME.vercel.app` |
| **Your Backend** | `https://your-relay-backend.up.railway.app` |

---

**You're ready. Deploy now!** 🚀
