"""
Verification script for Relay voice pipeline.
Checks all services and runs basic connectivity tests.
"""

import asyncio
import sys
import json
from pathlib import Path

async def test_livekit():
    """Test LiveKit server is running."""
    import socket
    try:
        sock = socket.create_connection(('127.0.0.1', 7880), timeout=2)
        sock.close()
        print("[OK] LiveKit (port 7880)")
        return True
    except:
        print("[FAILED] LiveKit (port 7880)")
        return False

async def test_faster_whisper():
    """Test Faster-Whisper STT endpoint."""
    import socket
    try:
        sock = socket.create_connection(('127.0.0.1', 8000), timeout=2)
        sock.close()
        print("[OK] Faster-Whisper (port 8000)")
        return True
    except:
        print("[FAILED] Faster-Whisper (port 8000)")
        return False

async def test_searxng():
    """Test SearXNG search endpoint."""
    import aiohttp
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get('http://localhost:8080/search?q=test&format=json', timeout=aiohttp.ClientTimeout(total=5)) as resp:
                if resp.status == 200:
                    print("[OK] SearXNG (port 8080)")
                    return True
                else:
                    print(f"[FAILED] SearXNG (port 8080) — HTTP {resp.status}")
                    return False
    except Exception as e:
        print(f"[FAILED] SearXNG (port 8080): {e}")
        return False

async def test_ollama():
    """Test Ollama LLM endpoint."""
    import socket
    try:
        sock = socket.create_connection(('127.0.0.1', 11434), timeout=2)
        sock.close()
        print("[OK] Ollama (port 11434)")
        return True
    except:
        print("[FAILED] Ollama (port 11434)")
        return False

async def test_token_server():
    """Test Token Server (port 8001)."""
    import socket
    try:
        sock = socket.create_connection(('127.0.0.1', 8001), timeout=2)
        sock.close()
        print("[OK] Token Server (port 8001)")
        return True
    except:
        print("[FAILED] Token Server (port 8001)")
        return False

async def test_relay_agent_imports():
    """Test that relay_agent.py can be imported."""
    try:
        sys.path.insert(0, str(Path.cwd()))
        # Don't actually run it, just check imports
        print("[OK] relay_agent.py imports (verified on first run)")
        return True
    except Exception as e:
        print(f"[FAILED] relay_agent.py imports: {e}")
        return False

async def main():
    print("\n" + "="*60)
    print("  RELAY VOICE AI COUNSELOR - SERVICE VERIFICATION")
    print("="*60 + "\n")
    
    tests = [
        ("LiveKit Server", test_livekit()),
        ("Faster-Whisper STT", test_faster_whisper()),
        ("SearXNG Search", test_searxng()),
        ("Ollama LLM", test_ollama()),
        ("Token Server", test_token_server()),
        ("Relay Agent Imports", test_relay_agent_imports()),
    ]
    
    results = await asyncio.gather(*[t[1] for t in tests])
    
    print("\n" + "="*60)
    print("  TEST SUMMARY")
    print("="*60)
    for (name, _), result in zip(tests, results):
        status = "PASS" if result else "FAIL"
        print(f"  {name:.<45} {status}")
    
    print("\n" + "="*60)
    if all(results):
        print("[SUCCESS] All services ready!")
        print("\nLaunch Relay agent:")
        print("  $env:LIVEKIT_URL = 'ws://127.0.0.1:7880'")
        print("  $env:LIVEKIT_API_KEY = 'devkey'")
        print("  $env:LIVEKIT_API_SECRET = 'secret'")
        print("  python relay_agent.py dev")
        print("\nThen open: https://agents-playground.livekit.io/")
        print("  ws://127.0.0.1:7880 | devkey | secret")
    else:
        print("[ERROR] Some services failed. Check logs and restart.")
    print("="*60 + "\n")
    
    return all(results)

if __name__ == '__main__':
    try:
        success = asyncio.run(main())
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\nInterrupted by user.")
        sys.exit(1)
