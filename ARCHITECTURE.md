# VibeMatch Architecture & Codebase Guide

Welcome to VibeMatch! This document explains the file structure and architecture so new team members can quickly get up to speed.

## Folder Structure

```text
vibematch/
├── my-mastra/           # Autonomous Agentic AI designed to monitor the codebase and auto-fix API issues or broken code
├── archive/             # Old scripts, testing files, and unused code (Safe to ignore)
├── api/                 # Vercel Serverless Function proxies (Required for Vercel zero-config)
├── backend/             # The actual Serverless backend logic
│   ├── gemini.js        # Handles authentication and proxying to the Gemini/Groq API
│   └── token.js         # Generates and caches OAuth tokens for API access
├── src/                 # The main application source code
│   ├── frontend/        # React UI components and global styles
│   │   ├── App.jsx      # Main application state and rendering logic
│   │   ├── Dashboard.jsx# Admin dashboard interface
│   │   ├── Contact.jsx  # Contact page
│   │   ├── main.jsx     # Vite/React entry point
│   │   └── index.css    # Tailwind entry point and global styles
│   ├── services/        # External service integrations
│   │   └── googleSheets.js # Handles sending lead data to Google Apps Script/Sheets
│   ├── voice/           # Voice AI connection clients
│   │   ├── browserLiveClient.js # Connects to Groq/Gemini via Browser Speech APIs
│   │   └── geminiLiveClient.js  # (Alternative) Direct Gemini Live WebSocket client
```

## Data Flow & Core Logic

1. **User Interaction**: Users open the site (rendered via `src/frontend/App.jsx`). They enter their phone number, name, and education level.
2. **Voice Call**: When the user clicks "Talk to Riley", `App.jsx` instantiates `BrowserLiveClient` (from `src/voice/`).
3. **Backend Communication**: `BrowserLiveClient` calls `/api/token` to fetch the authentication token, which routes to `backend/token.js`.
4. **AI Generation**: User speech is transcribed by the browser's `SpeechRecognition`, sent to the Groq API (via `llama-3.3-70b-versatile`) with a strict Hinglish/Tenglish system prompt.
5. **Speech Synthesis**: The AI's text response is spoken back to the user using the browser's `SpeechSynthesis`.
6. **Lead Capture**: When the call ends, the conversation log is sent to a Google Sheet via `src/services/googleSheets.js`.

## Vercel Deployment

Vercel expects serverless functions to live in the `/api` directory. To maintain a clean structure while satisfying Vercel:
- The actual backend code lives in `/backend`.
- Files in `/api` (like `api/gemini.js`) simply `export { default }` from their corresponding files in `/backend`.
- This ensures Vercel automatically deploys them as serverless functions without complex build configurations.

## Getting Started

1. `npm install`
2. `npm run dev` to start the frontend server.
3. Configure environment variables (`GEMINI_API_KEY`, etc.) in `.env`.
