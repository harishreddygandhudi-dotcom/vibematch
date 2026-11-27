# Relay - Voice AI College Counselor 🎓

**A 100% local-first voice AI counselor powered by LiveKit, Ollama, and Faster-Whisper.**

Relay guides high school students through college selection by asking targeted questions about their interests, budget, and location — then recommending matching institutions in real-time.

---

## 🚀 Live Demo

**Frontend (React + Vite):**
```
https://vibematch-demo.vercel.app
```

**Backend (LiveKit + Ollama):**
```
ws://your-relay-backend.up.railway.app:7880
API: https://your-relay-backend.up.railway.app/api
```

---

## ✨ Features

- **Voice Interaction** — Talk naturally. Relay listens, understands, and responds
- **Multilingual** — Supports English, Spanish, Hindi, and more
- **Real-Time Search** — Queries colleges based on your interests, budget, and location
- **100% Offline-First** — All models run locally (Ollama + Faster-Whisper)
- **Privacy-First** — No external API calls (except for college data)
- **4-Stage Counseling Flow**:
  1. Introduction & interest validation
  2. Project future roles & industry trends
  3. Gather budget & location constraints
  4. Search & recommend matching colleges

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│ Frontend (Vercel)                           │
│ React + Vite + Tailwind CSS                 │
│ https://vibematch-demo.vercel.app           │
└──────────────────┬──────────────────────────┘
                   │ WebSocket + HTTP
┌──────────────────▼──────────────────────────┐
│ Backend (Railway / Self-Hosted Docker)      │
├──────────────────────────────────────────────┤
│ LiveKit Server           port 7880           │
│ Faster-Whisper STT       port 8000           │
│ Ollama LLM               port 11434          │
│ Mock College Search      port 8082           │
│ Relay Agent              (LiveKit client)    │
└──────────────────────────────────────────────┘
```

---

## 📦 What's Included

| File | Purpose |
|------|---------|
| `relay_agent.py` | Main voice counselor (LiveKit Agents 1.7.1) |
| `mock_search_server.py` | College search results (replace with API) |
| `api.py` | FastAPI wrapper for frontend communication |
| `docker-compose.prod.yml` | Production-ready multi-container setup |
| `Dockerfile.agent` | Agent container image |
| `requirements.txt` | Python dependencies |
| `package.json` | Frontend dependencies (React + Vite) |
| `vite.config.js` | Frontend build config |

---

## 🎯 Quick Start (Local)

### Prerequisites
- Docker & Docker Compose
- Node.js 18+
- Python 3.11+
- Ollama

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/vibematch.git
cd vibematch

# Backend dependencies
pip install -r requirements.txt

# Frontend dependencies
npm install
```

### 2. Start Services

```bash
# Terminal 1: Backend (all services)
docker-compose -f docker-compose.prod.yml up

# Terminal 2: Frontend dev server
npm run dev
```

### 3. Open in Browser

```
http://localhost:5173
```

Then talk to Relay! 🎤

---

## 🌐 Deploy to Production

### Option A: Railway (Recommended)
1. Push code to GitHub
2. Go to https://railway.app/
3. New Project → Deploy from GitHub
4. Set env vars (see `DEPLOYMENT.md`)
5. Done! ✓

### Option B: Self-Hosted (Docker)
```bash
docker-compose -f docker-compose.prod.yml up -d
# Relay running on ws://your-server:7880
```

### Frontend on Vercel
1. Push to GitHub
2. Go to https://vercel.com/
3. New Project → Import Git Repo
4. Set env vars: `VITE_LIVEKIT_URL`, `VITE_API_URL`
5. Deploy ✓

**See `DEPLOYMENT.md` for full step-by-step guide.**

---

## 🔧 Configuration

### Environment Variables

**Backend (.env or Railway/Render):**
```env
LIVEKIT_URL=ws://127.0.0.1:7880
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
LIVEKIT_BIND_ADDRESS=0.0.0.0
```

**Frontend (Vercel env vars):**
```env
VITE_LIVEKIT_URL=https://your-backend.up.railway.app
VITE_API_URL=https://your-backend.up.railway.app/api
```

---

## 📝 Customization

### Change Counselor Behavior
Edit `relay_agent.py` → `SYSTEM_PROMPT`:
```python
SYSTEM_PROMPT = """You are Relay, an empathetic college counselor...
(edit to customize tone, stages, or logic)
"""
```

### Use Real College Data
Replace `mock_search_server.py` with:
- College Board Common Data Set API
- National Center for Education Statistics (NCES)
- Your own college database

### Change Language
Silero TTS supports: English, Russian, Spanish, French, German, Chinese, etc.

### Add Authentication
Integrate with Auth0, Firebase, or Supabase:
```javascript
// In frontend
const token = await getIdToken(user);
fetch(API_URL, { headers: { Authorization: `Bearer ${token}` } });
```

---

## 🧪 Testing

### Verify Services
```bash
python verify_services.py
```

### Test Voice Flow
1. Open https://agents-playground.livekit.io/
2. Connect: `ws://127.0.0.1:7880` | `devkey` | `secret`
3. Click "Start Agent"
4. Speak to Relay

### Run Tests
```bash
pytest test_relay.py -v
```

---

## 📊 Performance

- **STT Latency:** ~500ms (Faster-Whisper on CPU)
- **LLM Response:** ~2-3 seconds (Qwen 2.5 7B on CPU)
- **TTS Latency:** ~300ms (Silero on CPU)
- **Total Response Time:** ~3-5 seconds

**To speed up:** Use GPU, larger model, or cloud LLM (OpenAI, Anthropic).

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Agent not responding | Check `docker logs livekit` & `docker ps` |
| No audio | Verify microphone permissions in browser |
| Search not working | Check mock_search_server.py is running (port 8081/8082) |
| Backend connection fails | Verify `VITE_LIVEKIT_URL` matches deployed backend |
| Ollama out of memory | Use smaller model: `ollama pull qwen2.5:7b-q4` |

See `LAUNCH_GUIDE.md` for more.

---

## 📚 Resources

- [LiveKit Docs](https://docs.livekit.io/)
- [LiveKit Agents Framework](https://github.com/livekit/agents)
- [Ollama](https://ollama.ai/)
- [Faster-Whisper](https://github.com/guillaumekln/faster-whisper)
- [Railway Docs](https://docs.railway.app/)
- [Vercel Docs](https://vercel.com/docs)

---

## 📄 License

MIT License — See LICENSE file.

---

## 🙋 Support

- Issues? → GitHub Issues
- Questions? → GitHub Discussions
- Want to contribute? → Pull requests welcome!

---

**Built with ❤️ using LiveKit, Ollama, and React.**

*Made by developers, for developers building voice AI applications.*
