import asyncio
import io
import json
import re
from aiohttp import web
import edge_tts

def detect_voice(text, requested_lang=None):
    if requested_lang:
        req = requested_lang.lower()
        if 'te' in req: return 'te-IN-ShrutiNeural'
        if 'hi' in req: return 'hi-IN-SwaraNeural'
        if 'ml' in req: return 'ml-IN-SobhanaNeural'
        if 'kn' in req: return 'kn-IN-SapnaNeural'
        if 'ta' in req: return 'ta-IN-PallaviNeural'
        if 'bn' in req: return 'bn-IN-TanishaaNeural'
        if 'gu' in req: return 'gu-IN-DhwaniNeural'
        if 'mr' in req: return 'mr-IN-AarohiNeural'
        if 'pa' in req: return 'pa-IN-OjasNeural'
        if 'ur' in req: return 'ur-IN-GulNeural'

    # Auto detect by unicode script or keywords
    if re.search(r'[\u0C00-\u0C7F]', text) or re.search(r'\b(naku|nenu|ante|istam|enti|cheyali|bagundi|chala|garu|eppudu|telugu)\b', text, re.I):
        return 'te-IN-ShrutiNeural'
    if re.search(r'[\u0900-\u097F]', text) or re.search(r'\b(mujhe|mera|pasand|hai|kya|karna|accha|kaise|batao|hindi)\b', text, re.I):
        return 'hi-IN-SwaraNeural'
    if re.search(r'[\u0D00-\u0D7F]', text) or re.search(r'\b(enikku|aanu|ishtam|cheyyan|engane|malayalam)\b', text, re.I):
        return 'ml-IN-SobhanaNeural'
    if re.search(r'[\u0C80-\u0CFF]', text) or re.search(r'\b(nanage|beku|hege|kannada|housdu)\b', text, re.I):
        return 'kn-IN-SapnaNeural'
    if re.search(r'[\u0B80-\u0BFF]', text) or re.search(r'\b(enakku|epdi|tamil|vanakkam|pannalam)\b', text, re.I):
        return 'ta-IN-PallaviNeural'
    if re.search(r'[\u0980-\u09FF]', text):
        return 'bn-IN-TanishaaNeural'
    if re.search(r'[\u0A80-\u0AFF]', text):
        return 'gu-IN-DhwaniNeural'

    return 'en-IN-NeerjaExpressiveNeural'

async def handle_tts(request):
    headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    }
    
    if request.method == 'OPTIONS':
        return web.Response(headers=headers)

    try:
        data = await request.json()
        text = data.get('text', '').strip()
        lang = data.get('lang', '')

        if not text:
            return web.json_response({'error': 'No text provided'}, status=400, headers=headers)

        voice = detect_voice(text, lang)
        print(f"[TTS Server] Generating neural voice: {voice} for text: {text[:45]}...")

        communicate = edge_tts.Communicate(text, voice)
        mp3_fp = io.BytesIO()
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                mp3_fp.write(chunk["data"])

        mp3_fp.seek(0)
        audio_data = mp3_fp.read()

        return web.Response(
            body=audio_data,
            content_type='audio/mpeg',
            headers={**headers, 'Content-Length': str(len(audio_data))}
        )

    except Exception as e:
        print(f"[TTS Server Error] {e}")
        return web.json_response({'error': str(e)}, status=500, headers=headers)

async def main():
    app = web.Application()
    app.router.add_route('*', '/api/tts', handle_tts)
    app.router.add_route('*', '/v1/audio/speech', handle_tts)

    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, '127.0.0.1', 8002)
    await site.start()
    print("[TTS Server] All-Language Neural Voice Server running on http://127.0.0.1:8002")

    while True:
        await asyncio.sleep(3600)

if __name__ == '__main__':
    asyncio.run(main())
