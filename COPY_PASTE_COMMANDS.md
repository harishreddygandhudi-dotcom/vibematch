# 🎯 COPY-PASTE THIS TO RUN YOUR APP

## STEP 1: Install Dependencies (ONE TIME)

```powershell
pip install flask flask-cors
```

---

## STEP 2: Open PowerShell Window 1 (Backend)

```powershell
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch

python local_api_server.py
```

**Wait for:**
```
╔════════════════════════════════════╗
║   VibeMatch LOCAL API Server       ║
║ Running on: http://localhost:5000  ║
╚════════════════════════════════════╝
```

✅ Keep this window open

---

## STEP 3: Open PowerShell Window 2 (Frontend)

```powershell
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch

npm run dev
```

**Wait for:**
```
VITE v8.0.4 ready in 234 ms

➜  Local:   http://localhost:5173/
```

✅ Keep this window open

---

## STEP 4: Open Browser

```
http://localhost:5173/
```

---

## ✅ YOU'RE DONE

You now have:
- ✅ Backend API running (port 5000)
- ✅ Frontend running (port 5173)
- ✅ App opens in browser
- ✅ All data saved locally

Fill form → Click "Talk to Riley" → Have conversation → Data saved ✅

---

## 📊 Where Data Is Saved

**File:** `student_data.json`

Location:
```
C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch\student_data.json
```

Contains:
```json
{"phone": "+919876543210", "name": "Arjun", "level": "12th Grade", ...}
{"phone": "+918765432109", "name": "Priya", "level": "11th Grade", ...}
```

---

## 🔑 Optional: Add Groq API Key

```powershell
# Set in PowerShell before running
$env:GROQ_API_KEY = "gsk_YOUR_KEY_HERE"

# Then run:
python local_api_server.py
```

If no key, uses local Ollama automatically.

---

## 🚨 If Something Breaks

### Backend won't start
```
Error: Port 5000 in use
Solution: 
  - Close other apps using port 5000
  - OR change port 5000 to 5001 in local_api_server.py
```

### Frontend won't start
```
Error: npm not found
Solution: Install Node.js from nodejs.org
```

### Microphone not working
```
Error: Mic check failed
Solution:
  1. Allow microphone in browser
  2. Check Windows sound settings
  3. Close Discord/Zoom
  4. Restart browser
```

### API token error
```
Error: "Could not start Gemini call"
Solution:
  - Make sure Terminal 1 is running
  - Check: http://localhost:5000/health
  - Should show: {"status": "ok"}
```

---

## 📞 FINAL CHECK

Before opening browser, verify:

```powershell
# Terminal 3 (new window)

# Test Backend
curl http://localhost:5000/health

# Should return: {"status":"ok","service":"vibematch-api",...}

# Test Frontend exists
curl http://localhost:5173

# Should return HTML (the app)
```

---

**THAT'S IT. Copy-paste those 3 commands and you're live!** 🚀
