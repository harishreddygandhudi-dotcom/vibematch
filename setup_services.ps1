# setup_services.ps1 — Relay Voice AI Services Setup (Fixed)

Write-Host "Starting Relay Local Services Setup..." -ForegroundColor Cyan

# Ensure we have a proper SearXNG config
$SearxngDir = "$PWD\searxng"
if (-not (Test-Path -Path $SearxngDir)) {
    New-Item -ItemType Directory -Path $SearxngDir | Out-Null
}
$SettingsPath = "$SearxngDir\settings.yml"
if (-not (Test-Path -Path $SettingsPath)) {
    @"
use_default_settings: true

search:
  formats:
    - html
    - json

server:
  secret_key: "relay-searxng-secret-key-2026"
  bind_address: "0.0.0.0:8080"
  limiter: false
"@ | Out-File -FilePath $SettingsPath -Encoding UTF8 -NoNewline
}

# Remove old containers if they exist
Write-Host "Cleaning up old containers..." -ForegroundColor Yellow
docker rm -f livekit faster-whisper searxng kokoro-tts 2>$null

# 0. LiveKit Server
Write-Host "Starting LiveKit Server on port 7880..." -ForegroundColor Yellow
docker run -d `
  -p 7880:7880 `
  -p 7881:7881 `
  -p 7882:7882/udp `
  --name livekit `
  livekit/livekit-server --dev --bind 0.0.0.0

# 1. SearXNG (Local Search)
Write-Host "Starting SearXNG on port 8080..." -ForegroundColor Yellow
docker run -d `
  -p 8080:8080 `
  -v "${SearxngDir}:/etc/searxng" `
  -e "SEARXNG_BASE_URL=http://localhost:8080/" `
  --name searxng `
  searxng/searxng

# 2. Faster-Whisper (STT - OpenAI Compatible)
Write-Host "Starting Faster-Whisper Server on port 8000..." -ForegroundColor Yellow
docker run -d `
  -p 8000:8000 `
  --name faster-whisper `
  fedirz/faster-whisper-server:latest-cpu

# 3. Kokoro-TTS (TTS - OpenAI Compatible)
Write-Host "Starting Kokoro-FastAPI on port 8880..." -ForegroundColor Yellow
docker run -d `
  -p 8880:8880 `
  --name kokoro-tts `
  ghcr.io/remsky/kokoro-fastapi-cpu:latest

# 4. Ollama (LLM) — assumes Ollama is installed natively
Write-Host "Pulling qwen2.5:7b-instruct-q4_K_M via Ollama..." -ForegroundColor Yellow
ollama pull qwen2.5:7b-instruct-q4_K_M

Write-Host ""
Write-Host "All services started! Verify with: docker ps" -ForegroundColor Green
Write-Host ""
Write-Host "To run the agent:" -ForegroundColor Cyan
Write-Host '  $env:LIVEKIT_URL="ws://127.0.0.1:7880"'
Write-Host '  $env:LIVEKIT_API_KEY="devkey"'
Write-Host '  $env:LIVEKIT_API_SECRET="secret"'
Write-Host '  python relay_agent.py dev'
