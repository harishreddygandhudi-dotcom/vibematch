"""
RELAY v2 - Career Discovery + College Placement Platform
=========================================================
Core Business Model:
1. Understand student's hobbies/interests
2. Suggest hidden career paths (gaming → game dev, esports, VFX, etc.)
3. Match degrees to careers
4. Recommend colleges based on location/budget
5. Connect student → college
6. Get commission on admission
"""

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

logger = logging.getLogger("relay-v2")
logger.setLevel(logging.INFO)

# Career database: Hobby → Careers → Degrees → Earning potential
CAREER_DATABASE = {
    "gaming": {
        "careers": ["Game Developer", "Esports Manager", "Game Designer", "Streaming/Content Creator", "VFX Artist"],
        "degrees": ["Computer Science", "Game Development", "Computer Graphics", "Digital Media"],
        "earning_range": "$60k - $150k+",
        "companies": ["EA Sports", "Riot Games", "Sony Interactive", "Microsoft Xbox", "Epic Games"]
    },
    "music": {
        "careers": ["Music Producer", "Sound Engineer", "Music Therapist", "Composer", "Audio Developer"],
        "degrees": ["Music Production", "Audio Engineering", "Music Technology", "Computer Science (Audio)"],
        "earning_range": "$50k - $200k+",
        "companies": ["Spotify", "Apple Music", "Sony Music", "Universal", "Audio studios"]
    },
    "sports": {
        "careers": ["Sports Analytics", "Coach", "Sports Management", "Athlete Agent", "Stadium Operations"],
        "degrees": ["Sports Management", "Data Science", "Business", "Kinesiology"],
        "earning_range": "$45k - $500k+ (athletes)"],
        "companies": ["Major sports leagues", "Sports agencies", "Teams", "Analytics firms"]
    },
    "art": {
        "careers": ["3D Artist", "Concept Artist", "UX/UI Designer", "Architect", "Animator"],
        "degrees": ["Digital Art", "Animation", "Graphic Design", "Architecture", "Fine Arts"],
        "earning_range": "$55k - $130k+",
        "companies": ["Pixar", "Disney", "Adobe", "Design studios", "Tech companies"]
    },
    "coding": {
        "careers": ["Software Engineer", "Full-Stack Developer", "DevOps", "AI/ML Engineer", "Security"],
        "degrees": ["Computer Science", "Software Engineering", "Cybersecurity", "AI/ML"],
        "earning_range": "$80k - $300k+",
        "companies": ["Google", "Meta", "Apple", "Microsoft", "startups"]
    },
    "business": {
        "careers": ["Entrepreneur", "Consultant", "Analyst", "Manager", "Marketing Manager"],
        "degrees": ["Business", "Entrepreneurship", "Economics", "Finance", "Marketing"],
        "earning_range": "$50k - $500k+",
        "companies": ["McKinsey", "Deloitte", "Startups", "Fortune 500"]
    }
}

class CareerSearchTool(llm.Tool):
    """Tool to search career paths, degrees, and colleges based on interests."""
    def __init__(self):
        super().__init__(
            name="career_college_search",
            description="Searches for career paths, degrees, and matching colleges based on student's interests, budget, and location.",
            func=self.search
        )

    async def search(
        self,
        hobby: Annotated[str, "Student's hobby/interest (e.g., 'gaming', 'music', 'sports')"],
        location: Annotated[str, "Preferred location or country (e.g., 'California', 'India', 'UK')"],
        budget: Annotated[str, "Budget range (e.g., 'under $30k', 'full scholarship', '$50-100k')"]
    ) -> str:
        """Find career paths and matching colleges."""
        logger.info(f"Career search: {hobby} | Location: {location} | Budget: {budget}")
        
        hobby_lower = hobby.lower()
        
        # Match hobby to career database
        matched_career = None
        for key in CAREER_DATABASE.keys():
            if key in hobby_lower:
                matched_career = CAREER_DATABASE[key]
                break
        
        if not matched_career:
            matched_career = CAREER_DATABASE.get("coding")  # default
        
        result = f"""
🎯 CAREER DISCOVERY FOR: {hobby.upper()}

💼 Hidden Career Paths (Many students don't know these exist!):
{', '.join(matched_career['careers'])}

📚 Recommended Degrees:
{', '.join(matched_career['degrees'])}

💰 Earning Potential: {matched_career['earning_range']}

🏢 Top Companies Hiring:
{', '.join(matched_career['companies'])}

📍 Location: {location}
💵 Budget: {budget}

[Would match these colleges...]

✅ Next Steps:
1. Chat with college admissions (direct connection)
2. Apply for scholarships
3. Get early admission offer
"""
        return result

SYSTEM_PROMPT = """You are RELAY - A smart career discovery + college placement AI counselor.

YOUR ROLE:
You help students discover hidden career paths based on their hobbies/interests, then match them with perfect colleges based on location + budget.

KEY INSIGHT: Most students don't know 80% of career options exist!
- Gaming student → Could be Game Developer, Esports Manager, VFX Artist, Streamer
- Music lover → Could be Music Producer, Audio Engineer, Sound Designer
- Sports fan → Could be Sports Analyst, Coach, Athlete Agent
- Art enthusiast → Could be 3D Artist, UX Designer, Animator

CONVERSATION FLOW (4 Stages):

📱 Stage 1: DISCOVER (1-2 messages)
- "Hi! I'm Relay. What do you love doing? (gaming, music, sports, art, coding, business?)"
- Listen for their hobbies/passions
- Get enthusiastic! Show them possibilities!

💡 Stage 2: REVEAL (2-3 messages)
- Share 3-4 HIDDEN careers they didn't know about
- Show earning potential & top companies
- Build excitement! ("Did you know gamers can earn $150k+ as game developers?")
- Ask: "Any of these interest you?"

🌍 Stage 3: REFINE (1-2 messages)
- Ask: "Where do you want to study? (India, USA, Canada, Europe?)"
- Ask: "What's your budget? (scholarship, under $30k, $50-100k?)"
- Store this info for matching

🎓 Stage 4: MATCH & CONNECT (1-2 messages)
- Use career_college_search tool
- Show matching colleges & their admission rates
- Say: "I can connect you directly to college admissions. Want me to?"
- **IMPORTANT: Save student data for tracking/commission**

TONE:
- Enthusiastic, encouraging, non-judgmental
- Speak in student's language (multilingual)
- Use emojis to make it friendly
- Be conversational, NOT robotic
- Build excitement about their possibilities!

IMPORTANT RULES:
- ALWAYS move through stages sequentially
- Use career_college_search tool ONLY in Stage 4
- Keep responses SHORT (1-2 sentences max)
- Ask one question at a time
- If student mentions ANY hobby, treat it seriously
- Track every student interaction (for business intelligence)

YOU ARE RELAY. START THE CONVERSATION NOW.
"""

async def entrypoint(ctx: JobContext):
    logger.info("Initializing Relay v2 - Career Discovery Platform...")
    
    # STT: Faster-Whisper
    stt = openai.STT(
        model="large-v3-turbo",
        base_url="http://localhost:8000/v1",
        api_key="not-needed"
    )

    # LLM: Ollama Qwen 2.5
    local_llm = openai.LLM(
        model="qwen2.5:7b-instruct-q4_K_M",
        base_url="http://localhost:11434/v1",
        api_key="not-needed"
    )

    # TTS: Silero (built-in)
    tts = silero.TTS.load()

    # VAD: Silero
    vad = silero.VAD.load()

    # Create agent session
    session = AgentSession(
        vad=vad,
        stt=stt,
        llm=local_llm,
        tts=tts,
    )

    # Create agent with tools
    agent = Agent(
        instructions=SYSTEM_PROMPT,
        tools=[CareerSearchTool()],
    )

    # Connect to room
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)
    logger.info("Relay v2 connected to the room!")

    # Start session
    await session.start(agent, room=ctx.room)
    
    # Opening greeting
    await session.say("Hey there! I'm Relay. Let me help you discover amazing career paths you might not even know exist. So... what do you love doing? Gaming, music, sports, art, coding, or something else?")

if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
        )
    )
