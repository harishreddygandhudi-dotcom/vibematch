# 🚀 LOCAL SETUP COMPLETE GUIDE - VIBEMATCH

Your system is already built! Here's how to run it locally and where data stores.

---

## 📍 Your Project Structure

```
vibematch/ (C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch\)
├── src/
│   ├── frontend/
│   │   ├── App.jsx          ← Main UI (all the beautiful pages)
│   │   ├── main.jsx         ← React entry point
│   │   └── ...
│   ├── voice/
│   │   └── browserLiveClient.js  ← Voice communication with Gemini
│   └── services/
│       └── googleSheets.js  ← Data storage (Google Sheets)
├── api/
│   └── ...                  ← Backend endpoints
├── package.json             ← NPM dependencies
├── vite.config.js          ← Frontend build config
├── index.html              ← HTML entry
└── .env                    ← Your API keys
```

---

## 🔧 QUICK START (3 Commands)

### Terminal 1: Install Dependencies (ONE TIME ONLY)
```bash
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch
npm install
```

### Terminal 2: Start Frontend (Always needed)
```bash
npm run dev
```

**Output should show:**
```
VITE v8.0.4  ready in 123 ms

➜  Local:   http://localhost:5173/
```

### Open in Browser:
```
http://localhost:5173/
```

**That's it!** ✅ Your VibeMatch is now running locally.

---

## 🌐 Why Link Wasn't Opening

### Problem:
```
❌ You tried: https://vibematch-xxx.vercel.app (or some deployed URL)
✅ But you're running: http://localhost:5173 (LOCAL)
```

### Solution:
- **When developing locally:** Always use `http://localhost:5173`
- **When deployed to Vercel:** Use the Vercel URL
- **NOT both at same time**

---

## 🎤 How Relay Works (Data Flow)

### Complete Flow:

```
1. Student opens http://localhost:5173

2. Student enters:
   - Name: "Arjun"
   - Phone: "9876543210"
   - Study Level: "12th Grade"

3. Clicks "Talk to Riley"

4. YOUR BROWSER requests:
   /api/token  ← Gets Gemini connection token

5. BrowserLiveClient connects to GEMINI API

6. Student talks → Microphone captures audio
                 ↓
               Gemini STT (speech-to-text)
                 ↓
               Gemini LLM (process conversation)
                 ↓
               Gemini TTS (speak response back)
                 ↓
              Student hears Riley

7. Conversation ends, data sent to:
   Google Sheets ← STORED HERE ✅

8. sendToSheets() function:
   - Phone number
   - Name
   - Study level
   - Entire conversation
   - Duration
```

---

## 💾 WHERE DATA STORES

### Google Sheets (Your actual database):

1. **Location:** Google Drive (linked in your code)
2. **What's stored:**
   - Phone number (phone)
   - Name (name)
   - Study level (studyLevel)
   - Full conversation transcript (log)
   - Call duration (duration)

3. **How to view:**
   - Check `src/services/googleSheets.js`
   - It has your Google Sheet ID
   - Your data is in: https://sheets.google.com

### Code (in App.jsx):
```javascript
// When call ends:
client.on('call-end', async () => {
  setSheetStatus('sending');
  await sendToSheets(
    phoneRef.current ? `+91${phoneRef.current}` : 'N/A',
    nameRef.current,
    studyRef.current,
    conversationLog.current.join('\n'),  // ALL MESSAGES
    duration
  );
});
```

**This sends everything to Google Sheets automatically!**

---

## 🔑 Your APIs & Keys

### In your `.env` file:
```
VITE_GEMINI_API_KEY=AQ.PLACEHOLDER_KEY
```

### How it's used:
1. Frontend calls `/api/token` endpoint
2. Backend returns Gemini auth token
3. Frontend uses token to connect to Gemini
4. All voice/text goes through Gemini API

**Your Gemini conversations are NOT stored locally. They're processed by Google's Gemini API.**

---

## 🎯 Step-by-Step LOCAL TEST

### Step 1: Start Frontend
```powershell
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch
npm run dev
```

### Step 2: Open in Browser
```
http://localhost:5173
```

### Step 3: You Should See
- VibeMatch logo (top left)
- Huge hero section: "Find Your Hidden Path"
- Input form with Name, Level, Phone

### Step 4: Fill Form & Click "Talk to Riley"
- Name: Your name
- Level: Select "12th Grade"
- Phone: 1234567890 (any 10 digits)

### Step 5: Talk to Riley
- Microphone activates
- You speak
- Riley responds (Gemini API)
- Whole conversation stores in Google Sheets

### Step 6: See Data in Google Sheets
- Open Google Drive
- Find the sheet connected to your API
- Every conversation is there with timestamp, name, phone, transcript

---

## 🐛 TROUBLESHOOTING

### Problem 1: "Cannot GET /"
```
Error: http://localhost:5173 showing blank or error
```

**Solution:**
```bash
# Terminal 1:
npm run dev

# Wait for: "VITE ready in XXXms"
# THEN open browser
```

### Problem 2: Microphone Not Working
```
Error: "VibeMatch Mic Check Failed"
```

**Solution:**
1. Browser settings → Allow microphone
2. Windows → Sound settings → Check mic is on
3. Close other apps using mic (Discord, Zoom, etc.)
4. Refresh page

### Problem 3: Gemini Not Responding
```
Error: "Could not start Gemini call"
```

**Solution:**
1. Check `.env` has valid GEMINI API KEY
2. Make sure `/api/token` endpoint is working
3. Check internet connection

### Problem 4: Data Not Going to Google Sheets
```
Conversation happens but nothing in Sheets
```

**Solution:**
1. Check `googleSheets.js` has correct Sheet ID
2. Google account must have access to that Sheet
3. Check browser console for errors

---

## 📊 Your Complete Data Flow

```
┌──────────────────────────────────────────┐
│ BROWSER (Frontend)                       │
│ http://localhost:5173                    │
│ ┌──────────────────────────────────────┐ │
│ │ React App (App.jsx)                  │ │
│ │ - Microphone input                   │ │
│ │ - Shows UI                           │ │
│ │ - Sends/receives data                │ │
│ └──────────────────────────────────────┘ │
└──────────────────┬───────────────────────┘
                   │ WebSocket
                   ↓
┌──────────────────────────────────────────┐
│ GEMINI API (Google Cloud)                │
│ - Speech-to-text                         │
│ - LLM (conversation)                     │
│ - Text-to-speech                         │
│ - Returns audio back                     │
└──────────────────┬───────────────────────┘
                   │
                   ↓
        ┌──────────────────────┐
        │ YOUR BACKEND API     │
        │ /api/token           │
        │ (returns auth token) │
        └──────────────────────┘
                   │
                   ↓
        ┌──────────────────────────────────┐
        │ GOOGLE SHEETS                    │
        │ All conversations stored         │
        │ (phone, name, transcript, etc.)  │
        └──────────────────────────────────┘
```

---

## 🎮 Test Conversation Example

**You:** "I love gaming"

**Riley:** (Via Gemini + TTS)
"Yo, gaming?? That's actually so sick! 
Did you know you can earn 20+ lakhs 
as a game developer? Bro, literally..."

[Continues naturally...]

**At end:** Data saved to Google Sheets with:
- Your phone
- Your name
- Full transcript
- How long you talked

---

## 📁 Important Files to Know

| File | What It Does |
|------|-------------|
| `src/frontend/App.jsx` | Main UI (the whole website) |
| `src/voice/browserLiveClient.js` | Connects to Gemini audio |
| `src/services/googleSheets.js` | Sends data to Google Sheets |
| `vite.config.js` | Frontend build settings |
| `package.json` | All dependencies listed |
| `.env` | Your API keys |

---

## 🚀 When Ready to Deploy

Once it works locally perfectly:

### Deploy Frontend to Vercel:
```bash
npm run build
# Upload dist/ folder to Vercel
```

### Deploy Backend API:
```bash
# Deploy to Railway or similar
```

### Update URL:
```javascript
// Change in App.jsx:
// http://localhost:5173 → https://vibematch-xxx.vercel.app
```

---

## ✅ Quick Checklist

- [ ] Installed Node.js
- [ ] Ran `npm install`
- [ ] Ran `npm run dev`
- [ ] Opened `http://localhost:5173`
- [ ] Tested microphone
- [ ] Filled form & clicked "Talk to Riley"
- [ ] Had conversation
- [ ] Checked Google Sheets for data
- [ ] Everything working? GREAT! 🎉

---

**Your system is complete. Everything is local. All data goes to Google Sheets. Your Relay works!**

**Start with:** `npm run dev` and open `http://localhost:5173` 🚀
