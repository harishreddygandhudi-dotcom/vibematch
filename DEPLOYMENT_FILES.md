# 📦 Relay Production Deployment Files

All files needed to deploy Relay to Vercel (frontend) + Railway (backend) are ready.

## Core Project Files

**Backend (Python):**
- `relay_agent.py` — Main LiveKit counselor agent
- `mock_search_server.py` — Mock college search API
- `api.py` — FastAPI wrapper for frontend comms
- `requirements.txt` — Python dependencies
- `Dockerfile.agent` — Container for agent
- `docker-compose.prod.yml` — Production multi-container setup

**Frontend (React + Vite):**
- `src/` — React source code
- `package.json` — Node.js dependencies
- `vite.config.js` — Vite build config
- `vercel.json` — Vercel configuration
- `index.html` — Entry point

**Configuration & Deployment:**
- `.gitignore` — Git ignore file
- `.github/workflows/deploy.yml` — GitHub Actions CI/CD
- `railway.json` — Railway config
- `start.sh` — Startup script

**Documentation:**
- `LAUNCH_GUIDE.md` — Local setup guide
- `DEPLOYMENT.md` — Full deployment guide (5000+ words)
- `DEPLOY_LINKS.md` — Quick deployment links
- `README_DEPLOYMENT.md` — Production README
- `verify_services.py` — Service verification script

---

## Quick Deployment Path

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Relay: Voice AI Counselor"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/vibematch.git
git push -u origin main
```

### 2. Deploy Backend to Railway
https://railway.app/ → New Project → Deploy from GitHub → Select repo

**Environment variables:**
```
LIVEKIT_URL=ws://livekit:7880
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
```

### 3. Deploy Frontend to Vercel
https://vercel.com/ → New Project → Import Git Repo → Select repo

**Environment variables:**
```
VITE_LIVEKIT_URL=https://your-backend.up.railway.app
VITE_API_URL=https://your-backend.up.railway.app/api
```

---

## Your Live URLs (After Deployment)

**Frontend:** https://vibematch-YOUR_USERNAME.vercel.app
**Backend:** https://your-relay-backend.up.railway.app
**LiveKit:** ws://your-relay-backend.up.railway.app:7880

---

## Key Features ✓

- ✓ Full voice voice counselor (STT → LLM → TTS)
- ✓ 100% local-first (Ollama + Faster-Whisper)
- ✓ Containerized & production-ready
- ✓ CI/CD with GitHub Actions
- ✓ Auto-deploys on git push
- ✓ Scalable (Railway + Vercel)

---

## Support Files

| File | Purpose |
|------|---------|
| `DEPLOYMENT.md` | Step-by-step 5000+ word deployment guide |
| `DEPLOY_LINKS.md` | Quick links & checklist |
| `LAUNCH_GUIDE.md` | Local testing & debugging |
| `README_DEPLOYMENT.md` | Full feature & architecture docs |
| `verify_services.py` | Check all services online |

---

**Everything is ready. Just push to GitHub and deploy!** 🚀
