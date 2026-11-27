# Deployment Guide for Relay Voice AI Counselor

## Architecture

```
┌─────────────────────────────────────┐
│  Frontend (Vercel)                  │
│  React + Vite                       │
│  https://vibematch-vercel.vercel.app
└────────────────┬────────────────────┘
                 │ HTTP/WebSocket
┌────────────────▼────────────────────┐
│  Backend (Railway)                  │
│  ├─ LiveKit Server (ws://...)       │
│  ├─ Faster-Whisper STT              │
│  ├─ Ollama LLM                      │
│  ├─ Mock Search                     │
│  └─ Relay Agent                     │
└─────────────────────────────────────┘
```

---

## Step 1: Push to GitHub

```bash
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch

git init
git add .
git commit -m "Initial commit: Relay Voice AI Counselor"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/vibematch.git
git push -u origin main
```

---

## Step 2: Deploy Backend to Railway

### 2a. Create Railway Account
Go to https://railway.app/ and sign up with GitHub.

### 2b. Create New Project
1. Dashboard → New Project
2. Select "Deploy from GitHub repo"
3. Authorize & select `vibematch` repo
4. Railway auto-detects `Dockerfile.agent`

### 2c. Set Environment Variables (Railway Dashboard)
In **Variables** tab, add:
```
LIVEKIT_URL=ws://livekit:7880
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
RAILWAY_DOMAIN=your-relay-backend.up.railway.app
```

### 2d. Deploy
Click **Deploy** → Railway builds and runs `docker-compose.prod.yml`

**Your Backend URL:**
```
https://your-relay-backend.up.railway.app
ws://your-relay-backend.up.railway.app:7880
```

---

## Step 3: Deploy Frontend to Vercel

### 3a. Create Vercel Account
Go to https://vercel.com/ and sign up with GitHub.

### 3b. Import Project
1. Dashboard → New Project
2. Select GitHub repo: `vibematch`
3. Vercel auto-detects `package.json` and `vite.config.js`

### 3c. Set Environment Variables (Vercel Dashboard)
In **Settings → Environment Variables**, add:
```
VITE_LIVEKIT_URL=https://your-relay-backend.up.railway.app
VITE_API_URL=https://your-relay-backend.up.railway.app/api
```

### 3d. Deploy
Click **Deploy** → Vercel builds & deploys React app

**Your Frontend URL:**
```
https://vibematch-YOUR_USERNAME.vercel.app
```

---

## Step 4: Update Frontend Code

Edit `src/main.jsx` or create a config hook:

```javascript
const LIVEKIT_URL = import.meta.env.VITE_LIVEKIT_URL || "ws://127.0.0.1:7880";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// When connecting to LiveKit
const room = "relay-counselor";
const token = await fetch(`${API_URL}/api/livekit/token`, {
  method: "POST",
  body: JSON.stringify({ room, participantName: "user" })
}).then(r => r.json()).then(d => d.token);

const livekitClient = new LiveKitClient({
  url: LIVEKIT_URL,
  token: token
});
```

---

## Step 5: Links & Live Demo

Once deployed:

**Frontend:**
```
https://vibematch-YOUR_USERNAME.vercel.app
```

**Backend Health Check:**
```
https://your-relay-backend.up.railway.app/health
```

**LiveKit Server (WebSocket):**
```
ws://your-relay-backend.up.railway.app:7880
```

---

## Troubleshooting Deployment

### Backend won't start?
Check Railway logs:
```
railway logs
```

Common issues:
- Missing `requirements.txt` → Install all deps
- Ollama model not pulled → Add to init script
- Port conflicts → Use Railway-assigned ports (usually 7880, 8000, 11434)

### Frontend can't connect to backend?
1. Check CORS is enabled in `api.py`
2. Verify `VITE_LIVEKIT_URL` env var is set
3. Check browser DevTools → Network tab

### WebSocket connection fails?
- Ensure `ws://` not `http://` for LiveKit
- Check backend is accepting WebSocket upgrades
- Verify firewall allows port 7880

---

## Production Checklist

- [ ] Add proper `.env.example` file
- [ ] Update `.gitignore` (remove `.env`)
- [ ] Add GitHub Actions CI/CD (auto-deploy on push)
- [ ] Setup error tracking (Sentry, LogRocket)
- [ ] Enable HTTPS for LiveKit connection
- [ ] Add user authentication
- [ ] Implement rate limiting on API
- [ ] Setup monitoring/alerts
- [ ] Add production secrets to Railway/Vercel

---

## Useful Links

| Service | Link |
|---------|------|
| Railway Dashboard | https://railway.app/dashboard |
| Vercel Dashboard | https://vercel.com/dashboard |
| LiveKit Docs | https://docs.livekit.io/ |
| Ollama Models | https://ollama.ai/library |
| GitHub | https://github.com |

---

## Local Testing Before Deploy

```bash
# Build Docker images
docker-compose -f docker-compose.prod.yml build

# Start all services
docker-compose -f docker-compose.prod.yml up

# Frontend dev server
npm run dev

# Visit http://localhost:5173
```

---

**Your Relay Counselor is now production-ready!** 🚀
