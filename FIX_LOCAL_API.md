# 🔧 FIX: Run VibeMatch Locally Without Gemini

**Problem:** Your frontend needs `/api/token` but it's not working because Vite isn't running the backend.

**Solution:** Run 2 servers locally:

---

## 🚀 QUICK FIX (3 TERMINALS)

### Terminal 1: Start Backend API Server
```powershell
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch

pip install flask flask-cors

python local_api_server.py
```

**Should show:**
```
╔════════════════════════════════════╗
║   VibeMatch LOCAL API Server       ║
║ Running on: http://localhost:5000  ║
╚════════════════════════════════════╝
```

### Terminal 2: Start Frontend
```powershell
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch

npm run dev
```

**Should show:**
```
VITE ready in 234 ms
Local: http://localhost:5173/
```

### Terminal 3: (Optional) Start Ollama
```powershell
ollama serve
```

**Should show:**
```
Listening on 127.0.0.1:11434
```

---

## 🎯 Now Access Your App

**Open Browser:**
```
http://localhost:5173/
```

**You should see:**
- VibeMatch logo
- Hero section
- Input form (Name, Level, Phone)
- "Talk to Riley" button

---

## ✅ What's Happening Now

### Backend API (`localhost:5000`):
```
/api/token          → Returns Groq API key
/api/config         → Returns config
/health             → Health check
/api/sheets/save    → Saves student data locally
```

### Frontend (`localhost:5173`):
```
Calls: http://localhost:5000/api/token
Gets: {"token": "your-groq-key", "provider": "groq"}
Connects to Groq/Ollama for voice
```

### Data Storage:
```
Local file: student_data.json
(All conversations saved here)
```

---

## 🔑 You Need ONE of These Keys

### Option 1: Use Groq (Recommended - FREE)
```
1. Go to: https://console.groq.com
2. Sign up (free)
3. Get API key
4. Set environment variable:
   $env:GROQ_API_KEY = "gsk_YOUR_KEY_HERE"
```

### Option 2: Use Ollama (LOCAL - No API needed)
```
1. ollama serve (in terminal)
2. Models already loaded locally
3. No external API needed
4. No key needed
```

### Option 3: Use Both
```
- Groq for when you have internet
- Ollama for local fallback
```

---

## 🌐 Set Your API Key (Choose one)

### For Groq:
```powershell
# Set environment variable (Windows)
$env:GROQ_API_KEY = "gsk_xxxxx..."

# Or in .env file:
GROQ_API_KEY=gsk_xxxxx...
```

### For Gemini (if you have key):
```powershell
$env:GEMINI_API_KEY = "AIzaSy..."
```

### For Ollama (Local):
```
# Just run:
ollama serve
# No key needed!
```

---

## 📊 Data Stored Locally

**File:** `student_data.json`

Contains:
```json
{
  "phone": "+919876543210",
  "name": "Arjun",
  "level": "12th Grade",
  "transcript": "Student: I love gaming\nRiley: Yo bro!...",
  "duration": "5:30",
  "timestamp": "2026-01-28T14:32:45"
}
```

**One line per student!**

---

## ✅ Checklist

- [ ] Terminal 1: `python local_api_server.py` (Backend running on 5000)
- [ ] Terminal 2: `npm run dev` (Frontend running on 5173)
- [ ] Terminal 3 (optional): `ollama serve` (Ollama on 11434)
- [ ] Browser: `http://localhost:5173` (Opens without error)
- [ ] `http://localhost:5000/health` returns `{"status": "ok"}`
- [ ] Fill form and click "Talk to Riley"
- [ ] Check `student_data.json` for saved data

---

## 🐛 Troubleshooting

### Error: "Could not start Gemini call"
**Solution:** Make sure backend is running
```powershell
python local_api_server.py
```

### Error: "Port 5000 already in use"
**Solution:** Change port in `local_api_server.py`
```python
app.run(port=5001)  # Change to 5001
```

### Error: "Cannot find module 'flask'"
**Solution:** Install it
```powershell
pip install flask flask-cors
```

### Error: "No audio"
**Solution:** 
1. Check browser microphone permissions
2. Check Windows sound settings
3. Try in different browser

---

## 🎤 How to Talk to Riley

1. **Open:** http://localhost:5173
2. **Fill form:**
   - Name: Your name
   - Level: Your study level
   - Phone: 10 digits
3. **Click:** "Talk to Riley"
4. **Speak:** Tell Riley about your interests
5. **Listen:** Riley responds naturally
6. **End:** Call ends automatically

**Your conversation is saved to `student_data.json`** ✅

---

## 🚀 ALL 3 TERMINALS AT ONCE

**Easy way (copy-paste):**

```powershell
# Terminal 1
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch
python local_api_server.py

# Terminal 2 (new window)
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch
npm run dev

# Terminal 3 (new window) - optional
ollama serve
```

**Then open:** http://localhost:5173 ✅

---

## 📱 Your Complete Setup

```
Browser (http://localhost:5173)
    ↓ calls http://localhost:5000/api/token
API Server (http://localhost:5000)
    ↓ returns Groq/Gemini key
Frontend connects to Groq/Ollama
    ↓ voice conversation
BrowserLiveClient (WebSocket)
    ↓ saves transcript
student_data.json (LOCAL FILE)
```

---

**Everything is LOCAL. No external APIs needed unless you want Groq.**

**Run the 3 terminals and it just works!** 🚀
