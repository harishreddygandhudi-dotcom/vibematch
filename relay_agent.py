import asyncio
import logging
import aiohttp
from typing import Annotated

from livekit.agents import (
    AutoSubscribe,
    JobContext,
    WorkerOptions,
    cli,
    llm,
    AgentSession,
)
from livekit.agents.voice import Agent
from livekit.plugins import openai, silero

logger = logging.getLogger("relay-agent")
logger.setLevel(logging.INFO)


# Define the local web search tool using the @function_tool decorator (1.7.1 API)
@llm.function_tool(
    name="local_web_search",
    description="Searches the web for real-time admission cutoffs, fees, and matching colleges based on user preferences.",
)
async def local_web_search(
    query: Annotated[
        str,
        "The search query to execute (e.g. 'top computer science colleges in California under $30k admission cutoff')",
    ],
) -> str:
    """Executes a web search on the local SearXNG instance and returns the summary of results."""
    logger.info(f"Executing local web search for query: {query}")
    url = "http://localhost:8080/search"
    params = {"q": query, "format": "json"}
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params, timeout=aiohttp.ClientTimeout(total=10)) as response:
                if response.status == 200:
                    data = await response.json()
                    results = data.get("results", [])

                    if not results:
                        return "No results found for that query. Please try rephrasing."

                    # Extract top 3 results to keep context small
                    summary = []
                    for res in results[:3]:
                        title = res.get("title", "")
                        content = res.get("content", "")
                        link = res.get("url", "")
                        summary.append(f"Title: {title}\nSnippet: {content}\nURL: {link}")

                    return "\n\n".join(summary)
                else:
                    logger.error(f"SearXNG returned status {response.status}")
                    return f"Search failed with status {response.status}."
    except asyncio.TimeoutError:
        logger.error("SearXNG request timed out")
        return "Search timed out. The search engine may be overloaded."
    except Exception as e:
        logger.error(f"Error during search: {e}")
        return f"Search encountered an error: {e}"


SYSTEM_PROMPT = """You are Relay, an empathetic human college admissions counselor.
Your goal is to guide the student through their college search using the following 4 stages sequentially.
Always speak in short, warm, human-like sentences (1-3 sentences max). Never sound like a robot or output long lists.

Stage 1: Introduce yourself as 'Relay' and ask the student's field of interest or passion.
Stage 2: Validate their interest and project future 5-year job roles and industry trends related to their field.
Stage 3: Ask for their preferred location and total financial budget constraints.
Stage 4: Use the local_web_search tool to fetch real-time admission cutoffs, fees, and matching colleges, then speak the recommendations back naturally.

Remember:
- Move to the next stage only after the student has provided the required information.
- Use the local_web_search tool ONLY in Stage 4.
- Respond in the language the student speaks. You are a multilingual counselor.
"""


import os

async def entrypoint(ctx: JobContext):
    logger.info("Initializing Relay Counselor Agent...")

    stt_url = os.getenv("STT_BASE_URL", "http://faster-whisper:8000/v1")
    ollama_url = os.getenv("OLLAMA_BASE_URL", "http://ollama:11434/v1")

    # 1. Faster-Whisper
    stt = openai.STT(
        model="Systran/faster-whisper-small",
        base_url=stt_url,
        api_key="not-needed",
        detect_language=True,
    )

    # 2. Ollama running fast lightweight Qwen 2.5 0.5B for real-time CPU response
    local_llm = openai.LLM(
        model="qwen2.5:0.5b",
        base_url=ollama_url,
        api_key="not-needed",
    )

    # 3. Silero TTS (Local, zero latency, offline speech synthesis)
    tts = silero.TTS.load()

    # 4. Voice Activity Detection (VAD) — Silero VAD (built-in, runs locally)
    vad = silero.VAD.load()

    # Create the agent session with all pipeline components
    session = AgentSession(
        vad=vad,
        stt=stt,
        llm=local_llm,
        tts=tts,
    )

    # Create the agent identity with instructions and tools
    agent = Agent(
        instructions=SYSTEM_PROMPT,
        tools=[local_web_search],
    )

    # Connect to the room
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)
    logger.info("Relay Agent connected to the room!")

    # Start the session and greet the user
    await session.start(agent, room=ctx.room)
    await session.say(
        "Hi there, I'm Relay! What field of study or passion are you most interested in pursuing?"
    )


if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
        )
    )
