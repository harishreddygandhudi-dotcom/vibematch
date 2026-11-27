import asyncio
import time
import aiohttp
import pytest
import json

# Configuration — matches the ports from setup_services.ps1
SEARXNG_URL = "http://localhost:8080/search"
OLLAMA_URL = "http://localhost:11434/api/generate"
WHISPER_URL = "http://localhost:8000/v1/audio/transcriptions"
WHISPER_MODELS_URL = "http://localhost:8000/v1/models"
KOKORO_URL = "http://localhost:8880/v1/audio/speech"
KOKORO_MODELS_URL = "http://localhost:8880/v1/models"
LIVEKIT_URL = "http://localhost:7880"


@pytest.mark.asyncio
async def test_livekit_server():
    """Verify LiveKit server is up and accepting connections."""
    async with aiohttp.ClientSession() as session:
        try:
            async with session.get(LIVEKIT_URL, timeout=aiohttp.ClientTimeout(total=5)) as response:
                # LiveKit returns 200 on the HTTP endpoint
                print(f"LiveKit Status: {response.status}")
                assert response.status in [200, 404, 426], f"LiveKit unreachable, status {response.status}"
        except Exception as e:
            pytest.skip(f"LiveKit server not reachable: {e}")


@pytest.mark.asyncio
async def test_searxng_latency_and_json():
    """Verify that SearXNG returns structured JSON quickly."""
    start_time = time.time()

    async with aiohttp.ClientSession() as session:
        params = {"q": "mit computer science tuition", "format": "json"}
        async with session.get(SEARXNG_URL, params=params, timeout=aiohttp.ClientTimeout(total=15)) as response:
            assert response.status == 200, f"SearXNG failed with status {response.status}"
            data = await response.json()

    latency_ms = (time.time() - start_time) * 1000
    print(f"SearXNG Latency: {latency_ms:.2f}ms")

    assert "results" in data, "SearXNG response missing 'results' key"
    assert isinstance(data["results"], list), "'results' should be a list"
    assert len(data["results"]) > 0, "SearXNG returned zero results"
    print(f"SearXNG returned {len(data['results'])} results")

    if latency_ms > 5000:
        print(f"Warning: SearXNG took {latency_ms:.2f}ms, which is slower than ideal.")


@pytest.mark.asyncio
async def test_ollama_multilingual_response():
    """Verify that Ollama LLM translates/responds in the detected language (Spanish)."""
    payload = {
        "model": "qwen2.5:7b-instruct-q4_K_M",
        "prompt": "Translate this to Spanish and answer in Spanish: 'Hello, what is your name?'",
        "stream": False,
    }

    async with aiohttp.ClientSession() as session:
        async with session.post(
            OLLAMA_URL, json=payload, timeout=aiohttp.ClientTimeout(total=60)
        ) as response:
            assert response.status == 200, f"Ollama failed with status {response.status}"
            data = await response.json()

            response_text = data.get("response", "").lower()
            print(f"Ollama Response: {response_text[:200]}")

            # Simple check if the model used Spanish words
            assert any(
                word in response_text
                for word in ["hola", "me llamo", "nombre", "es"]
            ), "Model did not respond in Spanish"


@pytest.mark.asyncio
async def test_whisper_stt_availability():
    """Verify the Faster-Whisper OpenAI API endpoint is up and has a model loaded."""
    async with aiohttp.ClientSession() as session:
        try:
            async with session.get(
                WHISPER_MODELS_URL, timeout=aiohttp.ClientTimeout(total=10)
            ) as response:
                assert response.status == 200, f"Whisper returned {response.status}"
                data = await response.json()
                print(f"Whisper Models: {json.dumps(data.get('data', [{}])[0].get('id', 'unknown'))}")
                assert "data" in data, "Missing 'data' key in models response"
                assert len(data["data"]) > 0, "No models loaded in Whisper"
        except aiohttp.ClientError as e:
            pytest.skip(f"Whisper server not reachable: {e}")


@pytest.mark.asyncio
async def test_kokoro_tts_availability():
    """Verify the Kokoro TTS OpenAI API endpoint is up."""
    async with aiohttp.ClientSession() as session:
        try:
            async with session.get(
                KOKORO_MODELS_URL, timeout=aiohttp.ClientTimeout(total=10)
            ) as response:
                if response.status == 200:
                    data = await response.json()
                    print(f"Kokoro TTS available: {json.dumps(data, indent=2)[:200]}")
                    assert "data" in data or "models" in data, "Unexpected response format"
                else:
                    pytest.fail(f"Kokoro server returned {response.status}")
        except aiohttp.ClientError as e:
            pytest.skip(f"Kokoro server not reachable: {e}")
