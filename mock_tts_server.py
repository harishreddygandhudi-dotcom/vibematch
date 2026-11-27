"""
Mock Kokoro-TTS Server for local testing.
Listens on http://localhost:8880/v1/audio/speech
"""

import asyncio
import json
from aiohttp import web
import io

async def speech_handler(request):
    """
    Minimal OpenAI TTS-compatible endpoint.
    Expects JSON body with 'text', 'model', 'voice', 'response_format'.
    Returns audio data (empty wav for now).
    """
    data = await request.json()
    text = data.get("text", "")
    response_format = data.get("response_format", "mp3")
    
    print(f"[MOCK TTS] Speaking: {text[:50]}...")
    
    # Return minimal MP3/WAV data for now (empty audio)
    if response_format == "wav":
        # Minimal WAV header (mono, 16-bit, 16kHz, 1 second silence)
        wav_header = bytes([
            0x52, 0x49, 0x46, 0x46,  # RIFF
            0x24, 0x00, 0x00, 0x00,  # chunk size
            0x57, 0x41, 0x56, 0x45,  # WAVE
            0x66, 0x6d, 0x74, 0x20,  # fmt
            0x10, 0x00, 0x00, 0x00,  # fmt chunk size
            0x01, 0x00,              # audio format
            0x01, 0x00,              # num channels
            0x80, 0x3e, 0x00, 0x00,  # sample rate (16000 Hz)
            0x00, 0x7d, 0x00, 0x00,  # byte rate
            0x02, 0x00,              # block align
            0x10, 0x00,              # bits per sample
            0x64, 0x61, 0x74, 0x61,  # data
            0x00, 0x00, 0x00, 0x00,  # data size
        ])
        return web.Response(body=wav_header, content_type='audio/wav')
    else:
        # Return empty MP3
        return web.Response(body=b"", content_type='audio/mpeg')

async def start_mock_server():
    app = web.Application()
    app.router.add_post('/v1/audio/speech', speech_handler)
    
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, '127.0.0.1', 8880)
    await site.start()
    print("[MOCK TTS] Server listening on http://127.0.0.1:8880")
    
    # Keep running
    while True:
        await asyncio.sleep(1)

if __name__ == '__main__':
    asyncio.run(start_mock_server())
