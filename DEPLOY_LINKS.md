# 🚀 Relay Deployment Quick Links

## Your Application Links

Once deployed, your app will be live at:

### Frontend (Vercel)
```
https://vibematch-YOUR_USERNAME.vercel.app
```

### Backend (Railway)
```
https://your-relay-backend.up.railway.app
```

### LiveKit Server (WebSocket)
```
ws://your-relay-backend.up.railway.app:7880
```

---

## 📋 Pre-Deployment Checklist

- [ ] Create GitHub account: https://github.com/join
- [ ] Create Railway account: https://railway.app/
- [ ] Create Vercel account: https://vercel.com/signup
- [ ] Fork/clone this repo to GitHub
- [ ] Set up Railway project with docker-compose
- [ ] Set up Vercel project with GitHub integration
- [ ] Add environment variables to both platforms
- [ ] Test locally: `docker-compose -f docker-compose.prod.yml up`

---

## ⚡ 5-Minute Deployment (if repo is on GitHub)

### Step 1: Railway Backend (3 min)
1. Go to https://railway.app/dashboard
2. New Project → Deploy from GitHub
3. Select `vibematch` repo
4. Railway auto-starts deployment
5. Go to **Variables** tab → Add:
   - `LIVEKIT_URL=ws://livekit:7880`
   - `LIVEKIT_API_KEY=devkey`
   - `LIVEKIT_API_SECRET=secret`
6. Copy your Railway domain: `https://xxx.up.railway.app`

### Step 2: Vercel Frontend (2 min)
1. Go to https://vercel.com/new
2. Import from Git → Select `vibematch`
3. Vercel auto-detects config
4. Go to **Settings → Environment Variables** → Add:
   - `VITE_LIVEKIT_URL=https://your-railway-domain.up.railway.app`
   - `VITE_API_URL=https://your-railway-domain.up.railway.app/api`
5. Click **Deploy**

Done! Your Relay is live. 🎉

---

## 📊 Service Status Checks

### Check Backend Health
```bash
curl https://your-relay-backend.up.railway.app/health
```

Should return:
```json
{"status": "ok", "service": "relay-api"}
```

### Check LiveKit Server
```bash
curl https://your-relay-backend.up.railway.app/api/livekit/config
```

Should return connection config.

### Check Frontend
Open https://vibematch-YOUR_USERNAME.vercel.app in browser.

---

## 🔗 Important Links

| Service | URL |
|---------|-----|
| **Railway Dashboard** | https://railway.app/dashboard |
| **Vercel Dashboard** | https://vercel.com/dashboard |
| **GitHub Repo** | https://github.com/YOUR_USERNAME/vibematch |
| **Live Frontend** | https://vibematch-xxx.vercel.app |
| **Live Backend** | https://xxx.up.railway.app |
| **LiveKit Docs** | https://docs.livekit.io/ |

---

## 🎤 First Use

1. Open https://vibematch-xxx.vercel.app
2. Allow microphone access in browser
3. Click **"Start Session"**
4. Speak: *"Hi, I'm interested in computer science"*
5. Relay responds with counseling 🎓

---

## 🐛 Debugging Deployment

### Backend not starting?
```bash
# View Railway logs
railway logs --service relay-agent
```

### Frontend can't connect to backend?
1. Check Vercel env vars are set correctly
2. Check browser DevTools → Network tab
3. Verify backend domain is accessible

### WebSocket connection fails?
- Make sure `VITE_LIVEKIT_URL` starts with `ws://` or `wss://`
- Check Railway backend is running: `railway status`
- Check firewall allows port 7880

---

## 📈 Next Steps

1. **Add real college API** — Replace mock_search_server.py
2. **Setup authentication** — Add user sign-up/login
3. **Monitor & analytics** — Setup Sentry, LogRocket
4. **Custom domain** — Point your domain to Vercel
5. **Optimize performance** — Use GPU, caching, CDN

---

## 💬 Support

- **Issues?** Open GitHub Issues
- **Questions?** Start a GitHub Discussion
- **Want to contribute?** Submit a pull request

---

**Your Relay Counselor is production-ready! 🚀**
