# RELAY Voice AI Counselor - Launch Guide

## Current Status

✓ LiveKit Server:      Running on ws://127.0.0.1:7880
✓ Faster-Whisper STT: Running on http://localhost:8000
✓ Ollama LLM:          Running (qwen2.5:7b-instruct-q4_K_M loaded)
✓ Silero TTS:          Built-in (no external service needed)
✓ Mock Search:         Ready on http://localhost:8081

## Quick Start (3 Steps)

### Step 1: Start the Mock Search Server (if not already running)
```powershell
cd C:\Users\Admin\.gemini\antigravity\playground\synthetic-cluster\vibematch
python mock_search_server.py
```
→ Runs in foreground. Open a new terminal for the next step.

### Step 2: Start the Relay Agent
```powershell
$env:LIVEKIT_URL = "ws://127.0.0.1:7880"
$env:LIVEKIT_API_KEY = "devkey"
$env:LIVEKIT_API_SECRET = "secret"

python relay_agent.py dev
```
→ Agent starts and waits for voice connections.

### Step 3: Connect from Web Browser
Open: https://agents-playground.livekit.io/

**Connection Settings:**
- Server URL: `ws://127.0.0.1:7880`
- API Key: `devkey`
- Secret: `secret`

Then click **"Start Session"** and talk to Relay!

---

## Architecture

**relay_agent.py** — Main counselor agent
- Stages: Intro → Validate Interest → Ask Budget/Location → Search & Recommend
- Uses LiveKit Agents Framework 1.7.1
- STT: Faster-Whisper (OpenAI-compatible)
- LLM: Ollama Qwen 2.5 (local)
- TTS: Silero (built-in, no external service)
- Search Tool: Mock service (returns sample colleges)

**Services:**
- LiveKit: Real-time communication (rooms, sessions, media)
- Faster-Whisper: Speech-to-text (port 8000)
- Ollama: Large language model runner (port 11434)
- Mock Search: Sample college search results (port 8081)

---

## Troubleshooting

**Agent not connecting to LiveKit?**
- Check LiveKit logs: `docker logs livekit`
- Verify env vars: `$env:LIVEKIT_URL`, `$env:LIVEKIT_API_KEY`, `$env:LIVEKIT_API_SECRET`

**No audio input/output?**
- Check browser microphone permissions
- Test Faster-Whisper: `curl http://localhost:8000/docs`
- Test Ollama: `curl http://localhost:11434/api/tags`

**Search not working?**
- Check mock search is running: `netstat -ano | findstr 8081`
- Check relay_agent.py search URL is `http://localhost:8081/search`

---

## Files Included

| File | Purpose |
|------|---------|
| `relay_agent.py` | Main voice counselor agent |
| `mock_search_server.py` | Local college search service |
| `mock_tts_server.py` | Optional: Mock TTS (not used) |
| `verify_services.py` | Verify all services are running |
| `setup_services.ps1` | PowerShell setup script (reference) |
| `requirements.txt` | Python dependencies |

---

## Next Steps

1. **Test the voice flow** — Talk to Relay and see if it responds
2. **Customize counselor prompt** — Edit `SYSTEM_PROMPT` in `relay_agent.py`
3. **Add real search** — Replace `mock_search_server.py` with real college API (e.g., College Board, Common Data Set)
4. **Deploy to cloud** — Use LiveKit Cloud or self-hosted LiveKit + agent scaling
5. **Add multi-language support** — Relay already multilingual (adjust Silero voice if needed)

---

## Commands Reference

```powershell
# Verify services
python verify_services.py

# Check Docker containers
docker ps

# View agent logs (if running in terminal)
Ctrl+C to stop

# Stop all services
docker stop livekit faster-whisper
ollama stop  # Not a real command, but you can close the terminal

# Ollama model status
ollama list
ollama pull qwen2.5:7b-instruct-q4_K_M  # Re-pull if needed
```

---

**Built with:**
- LiveKit Agents Framework 1.7.1
- Faster-Whisper (OpenAI-compatible STT)
- Ollama Qwen 2.5 (local LLM)
- Silero TTS (built-in)
- aiohttp + async/await
