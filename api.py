"""
Simple FastAPI wrapper for Relay agent.
Provides REST endpoints for frontend to interact with LiveKit.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import json

app = FastAPI(title="Relay API")

# CORS for Vercel-deployed frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change to your Vercel domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Config from environment
LIVEKIT_URL = os.getenv("LIVEKIT_URL", "ws://127.0.0.1:7880")
LIVEKIT_API_KEY = os.getenv("LIVEKIT_API_KEY", "devkey")
LIVEKIT_API_SECRET = os.getenv("LIVEKIT_API_SECRET", "secret")

class LiveKitConfig(BaseModel):
    url: str
    api_key: str
    room: str = "relay-counselor"

@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "ok", "service": "relay-api"}

@app.get("/api/livekit/config")
async def get_livekit_config():
    """Get LiveKit connection config for frontend."""
    return {
        "url": LIVEKIT_URL,
        "api_key": LIVEKIT_API_KEY,
        "room": "relay-counselor",
    }

@app.get("/api/config")
async def get_config():
    """Get full Relay config."""
    return {
        "livekit": {
            "url": LIVEKIT_URL,
            "api_key": LIVEKIT_API_KEY,
        },
        "services": {
            "stt": "http://localhost:8000",
            "llm": "http://localhost:11434",
            "search": "http://localhost:8082",
        },
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
