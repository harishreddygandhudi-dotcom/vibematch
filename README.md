# ⚡ VibeMatch · Voice AI Gen-Z Career & College Counselor

An autonomous real-time Voice AI counselor designed to help students discover non-traditional, high-earning digital careers and matching college pathways through natural conversation.

---

## 🌟 Overview

**VibeMatch** is a voice-first career discovery and college counseling platform built for the modern generation. Rather than forcing students through monotonous 50-question surveys, VibeMatch pairs them with **Riley**—an ultra-responsive AI voice counselor.

- 🎙️ **Natural Voice Interaction:** Sub-second voice conversation powered by WebRTC, Faster-Whisper, and modern LLM intelligence, with instant interruption support.
- 🎯 **Niche Career Discovery:** Uncovers modern, high-potential tracks (Prompt Engineering, Esports Operations, Web3, Creative Tech) overlooked by traditional school curricula.
- 📱 **Personalized Career Dossier:** Automatically synthesizes call insights into structured career matches, college pathways, and salary benchmarks.
- 📊 **Counselor & Admin Dashboard:** Real-time visibility into student sessions, sentiment, and career recommendations.

---

## 🚀 Quickstart (Run with Docker)

You can start the application with a single command without needing any secret API keys:

```bash
docker compose up
```

Once started, open your browser at:
👉 **[http://localhost:3000](http://localhost:3000)**

The app starts immediately and displays the main landing screen and full platform features.

---

## 🔑 Out-of-the-Box Browser Mode & Configuration

- The application starts and runs **without requiring a `.env` file** or secret API keys.
- When external voice or cloud LLM servers are not configured, the platform uses the built-in **Browser Interactive Voice Demo** powered by native Web Speech capabilities.
- A template configuration file is provided in [`.env.example`](.env.example) if you want to connect custom live backends such as LiveKit, Gemini, Groq, or local Ollama models.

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
        │       ├── Ollama / Groq / Gemini (Counselor Reasoning)
        │       └── Silero / Kokoro (TTS)
        │
        └──> Browser Native Web Speech Fallback (No-API-Key Mode)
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

The dev server will run on `http://localhost:5173` (or the port specified by Vite).

---

## 📂 Project Structure

```
vibematch/
├── docker-compose.yml        # 1-command Docker launcher (Port 3000:3000)
├── Dockerfile                # Multi-stage production build (Node + Nginx)
├── nginx.conf                # Nginx SPA & API reverse proxy configuration
├── .env.example              # Optional environment variable template
├── src/
│   ├── frontend/
│   │   ├── App.jsx           # Main interactive landing page & voice session visualizer
│   │   ├── Dashboard.jsx     # Counselor metrics, student leads, & career match tracker
│   │   └── Contact.jsx       # Contact form, FAQs, and support
│   ├── voice/                # Browser Web Speech & Gemini/LiveKit voice clients
│   └── services/             # Google Sheets & external sync services
└── relay_agent.py            # Python LiveKit real-time counselor worker agent
```
