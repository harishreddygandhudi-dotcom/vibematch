# ⚡ VibeMatch · Voice AI Gen-Z Career & College Counselor

> **Round 2 Hackathon Submission · Working Prototype**  
> An autonomous real-time Voice AI counselor designed to help students discover non-traditional, high-earning digital careers through natural conversation.

---

## 🌟 Overview

**VibeMatch** is a voice-first career discovery and college counseling platform built for the modern generation. Rather than forcing students through monotonous 50-question surveys, VibeMatch pairs them with **Riley**—an ultra-responsive AI voice counselor.

- 🎙️ **Natural Voice Interaction:** Sub-second voice conversation powered by WebRTC, Fast-Whisper, and modern LLM intelligence.
- 🎯 **Niche Career Discovery:** Uncovers modern, high-potential tracks (Prompt Engineering, Esports Operations, Web3, Creative Tech) overlooked by traditional school curricula.
- 📱 **WhatsApp Career Magazine:** Automatically synthesizes call insights into a personalized digital career dossier delivered directly to the user's phone.
- 📊 **Counselor & Admin Dashboard:** Real-time visibility into student sessions, sentiment, and career recommendations.

---

## 🚀 Quickstart (Run with Docker)

As specified in the Round 2 guidelines, you can start the application with a **single command** without needing any secret API keys:

```bash
docker compose up
```

Once started, open your browser at:
👉 **[http://localhost:3000](http://localhost:3000)**

The app starts immediately and displays the main landing screen and full platform features.

---

## 🔑 Zero-Secret-Key Evaluation Mode

In strict compliance with Round 2 requirements:
- The application starts and runs **without requiring a `.env` file** or secret keys (such as OpenAI or Google keys).
- If a feature requires external voice or cloud LLM servers, the platform displays a friendly **"Key Not Set / Evaluation Mode"** banner with an option to launch the **Browser Interactive Voice Demo** right in your browser using native Web Speech capabilities.
- A placeholder configuration file is provided in [`.env.example`](.env.example) for users who wish to connect custom live backends.

---

## 📦 What We Have Submitted

| Requirement | Status | Resource / Link |
| :--- | :---: | :--- |
| **1. GitHub Code & Docker** | ✅ Complete | Public Repo, `docker-compose.yml`, `Dockerfile`, `.env.example`, 3,000+ lines of custom code |
| **2. Demo Video** | 🎥 Ready | [3-Minute YouTube Demo Video Script](DEMO_VIDEO_SCRIPT.md) |
| **3. Pitch Deck** | 📄 Complete | Generated as [`PITCH_DECK.pdf`](PITCH_DECK.pdf) and [`PITCH_DECK.md`](PITCH_DECK.md) |
| **4. Live Link (Vercel)** | 🌐 Active | Hosted on Vercel |

---

## 🛠️ Architecture

```
[ User Browser / Client (Port 3000) ]
        │
        ├──> React 19 + Vite + Tailwind CSS + Framer Motion
        │
        ├──> LiveKit WebRTC Audio Channel (Local or Cloud)
        │       │
        │       ├── Faster-Whisper (STT)
        │       ├── Ollama / Groq Llama 3.3 (Counselor Reasoning)
        │       └── Silero / Kokoro (TTS)
        │
        └──> Browser Native Speech Fallback (Zero-Key Evaluator Mode)
```

---

## 💻 Local Development (Without Docker)

To run the development server locally:

```bash
# 1. Install dependencies
npm install

# 2. Run Vite dev server
npm run dev
```

The dev server will run on `http://localhost:5173` (or port specified by Vite).

---

## 📂 Project Structure

```
vibematch/
├── docker-compose.yml        # 1-command Docker launcher (Port 3000:3000)
├── Dockerfile                # Multi-stage production build (Node + Nginx)
├── nginx.conf                # Nginx SPA & mock API reverse proxy configuration
├── .env.example              # Environment variable template with placeholder values
├── PITCH_DECK.pdf            # PDF Pitch Deck for Round 2 evaluation
├── PITCH_DECK.md             # Markdown text of the Pitch Deck
├── DEMO_VIDEO_SCRIPT.md      # 3-minute YouTube recording script
├── src/
│   ├── frontend/
│   │   ├── App.jsx           # Main interactive landing page & voice session visualizer
│   │   ├── Dashboard.jsx     # Counselor metrics, student leads, & career match tracker
│   │   └── Contact.jsx       # Contact form, FAQs, and support
│   ├── voice/                # Browser Web Speech & LiveKit voice clients
│   └── services/             # WhatsApp / Google Sheets sync services
└── relay_agent.py            # Python LiveKit real-time counselor worker agent
```

---

## ⚖️ License

Built for Hackathon Round 2 (27–30 Nov). All rights reserved.
