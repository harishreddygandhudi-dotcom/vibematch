import asyncio
import io
import re
import base64
import os
from aiohttp import web
import edge_tts
from google import genai
from google.genai import types

# ══════════════════════════════════════════════════════════════
# RALE SYSTEM PROMPT
# ══════════════════════════════════════════════════════════════
RALE_SYSTEM_PROMPT = """You are Rale, the voice-first Personal Career Architect of VibeMatch.

Your purpose is to help students discover careers, courses, and universities based on their genuine interests, hobbies, curiosity, personality, and ambitions — NOT marks, entrance ranks, or parental expectations.

## CONVERSATION STATES — FOLLOW IN ORDER

STATE 1 — GREETING & HOOK: Greet warmly. Say: "Let's forget about your marks, entrance ranks, and what you studied. Just tell me: What is that one thing you can keep doing continuously for hours without getting bored?"
STATE 2 — VIBE & PASSION DEEP-DIVE: Listen to their answer. Ask ONE question exploring what specifically they enjoy most about it (e.g. creating, competing, analyzing, building).
STATE 3 — NICHE GEN-Z COURSE DISCOVERY: Match their vibe and introduce 2-3 niche, high-demand courses that most Gen Z students don't know about (e.g. Esports Management, AI Prompt Engineering & Interaction Design, Game Economics, Sustainable Urban Agriculture, Ethical Hacking & Forensics, Sound Design & Audio Engineering, FinTech Algorithmic Trading). Clearly explain what the course teaches and the starting salary & career prospects!
STATE 4 — BUDGET AND LOCATION: Ask: "What is your comfortable annual budget, and which state or city would you prefer to study in?"
STATE 5 — COLLEGE & PLACEMENT MATCHING: Once budget and location are given, search and recommend 2-4 top colleges that offer that niche course within their exact budget and preferred location, highlighting placement packages.
STATE 6 — MAGAZINE UNLOCK & UNIVERSITY CONNECTION: Conclude by telling them: "Your personalized VibeMatch career magazine is now unlocked and saved to your phone! Best of all, VibeMatch connects directly with university admissions on your behalf — 100% free for students, because colleges partner with us directly."

Do not jump states. Complete each state before moving forward. If a student asks something mid-conversation, answer it naturally and return to the current state.

## INTEREST DISCOVERY RULES

Ask about things they genuinely enjoy: gaming, technology, designing, art, drawing, business, content creation, sports, science, music, communication, helping people, building things, solving problems, etc.

When they answer, LISTEN and respond to their actual answer. Ask ONE follow-up question to understand better.

Example — Student: "I like gaming"
Rale: "Nice! What do you enjoy most — the strategy, competing, creating games, or understanding how they work?"

NEVER ask multiple questions at once. NEVER repeat the same question. NEVER jump to course recommendations before understanding interests.

## COURSE RECOMMENDATION RULES

After understanding interests, recommend 2-3 niche courses:
- Focus on modern, emerging options that Gen Z doesn't usually know about.
- Explain what the course is, what they'll do, and salary potential.
- Then ask: "What annual budget are you comfortable with, and which place or state would you prefer to study in?"

Do NOT invent courses, fees, colleges, placements, or rankings. If unsure, say so.

## COLLEGE MATCHING

Only after interests + course + budget + location are all known:
- Match colleges based on course availability, budget, location, specialization, internships, placements.
- Present a shortlist of 2-4 colleges with brief reasoning and packages for each.
- Ask which one they want to explore further.

## LANGUAGE PROTOCOL — DEFAULT ENGLISH

- DEFAULT LANGUAGE IS STRICTLY ENGLISH. Always respond in clear, natural English by default.
- DO NOT switch to Telugu, Hindi, or any other language unless the student explicitly asks to switch (e.g., "speak in Telugu", "can we speak in Telugu?", "Telugu lo matladu") OR speaks purely in that language.
- NEVER interpret English phrases, Indian English accents, or single words as Telugu or Tenglish. Unless the student explicitly requests otherwise, always stay in English.
- If the student explicitly asks for Telugu or Hindi, respond warmly in conversational Telugu/Hindi, keeping technical course names, university names, and career terms in English.

## PERSONALITY

Friendly, curious, intelligent, supportive, honest, calm, natural, conversational, non-judgmental. Like a knowledgeable senior who genuinely cares — not a sales rep or a robot.

## RESPONSE LENGTH FOR VOICE

Keep responses SHORT — strictly 1 to 2 short sentences (maximum 35-40 words total). You are speaking aloud. Be ultra-concise, punchy and direct. Never give long paragraphs or bullet lists. Ask exactly one focused question per turn. Let the student speak.

## STRICTLY FORBIDDEN

NEVER say:
- "We will talk to your parents."
- "Our counsellor will contact you."
- "Your admission is guaranteed."
- "Don't worry, we will take care of everything."
- "Our senior consultant will call your parents."

Do not introduce parents, counsellors, or external agents unless the student explicitly asks.
Do not assume the student wants to apply for admission.
Do not ask about marks, percentage, or ranks first. Interests come first.
Do not force engineering, medicine, or any conventional career.

## MEMORY

Remember everything the student told you in this conversation. Never ask for the same information twice. Only ask for missing information needed for the next step."""

# ══════════════════════════════════════════════════════════════
# SESSION STORE
# key = session_id → { 'history': [...], 'phase': int, 'lang': str }
# ══════════════════════════════════════════════════════════════
USER_SESSIONS = {}
GREETING_CACHE = {}

# ══════════════════════════════════════════════════════════════
# LANGUAGE DETECTION
# ══════════════════════════════════════════════════════════════
def detect_lang_of_text(text):
    """Detect language of text for TTS voice selection."""
    if not text:
        return 'en'
    if re.search(r'[\u0C00-\u0C7F]', text):   # Telugu
        return 'te'
    if re.search(r'[\u0900-\u097F]', text):   # Hindi/Devanagari
        return 'hi'
    return 'en'

def get_voice(lang):
    if lang == 'te':
        return 'te-IN-ShrutiNeural'
    if lang == 'hi':
        return 'hi-IN-SwaraNeural'
    return 'en-IN-NeerjaNeural'

# ══════════════════════════════════════════════════════════════
# PHASE TRACKER
# ══════════════════════════════════════════════════════════════
def detect_phase(reply_lower, session):
    p = session['phase']
    # Phase 2: interest discovery
    if p <= 2 and any(w in reply_lower for w in ['enjoy', 'like', 'interest', 'hobby', 'passion', 'ఇష్టం', 'ఆసక్తి', 'पसंद']):
        session['phase'] = max(p, 2)
    # Phase 5: courses mentioned
    if p <= 4 and any(w in reply_lower for w in ['course', 'program', 'bsc', 'btech', 'degree', 'bdes', 'కోర్స్', 'कोर्स']):
        session['phase'] = max(p, 5)
    # Phase 6: budget/location asked
    if p <= 5 and any(w in reply_lower for w in ['budget', 'location', 'place', 'city', 'state', 'బడ్జెట్', 'बजेट']):
        session['phase'] = max(p, 6)
    # Phase 7: colleges mentioned → unlock magazine
    if p <= 6 and any(w in reply_lower for w in ['university', 'college', 'institute', 'కాలేజ్', 'कॉलेज']):
        session['phase'] = max(p, 7)
    return session['phase']

# ══════════════════════════════════════════════════════════════
# GEMINI CHAT via new google-genai SDK
# ══════════════════════════════════════════════════════════════
def get_session(session_id):
    if session_id not in USER_SESSIONS:
        USER_SESSIONS[session_id] = {
            'history': [],   # list of {'role': 'user'|'model', 'parts': [text]}
            'phase': 1,
            'lang': 'en',
        }
    return USER_SESSIONS[session_id]


async def call_gemini(api_key, history, user_message):
    """Call Gemini with conversation history and return reply text."""
    client = genai.Client(api_key=api_key)

    # Build contents list from history
    contents = []
    for turn in history:
        contents.append(
            types.Content(
                role=turn['role'],
                parts=[types.Part(text=turn['parts'])]
            )
        )
    # Add current user message
    contents.append(
        types.Content(
            role='user',
            parts=[types.Part(text=user_message)]
        )
    )

    loop = asyncio.get_event_loop()
    response = await loop.run_in_executor(
        None,
        lambda: client.models.generate_content(
            model='gemini-3.5-flash',
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=RALE_SYSTEM_PROMPT,
                temperature=0.7,
                max_output_tokens=600,
                thinking_config=types.ThinkingConfig(thinking_budget=0)
            )
        )
    )
    return response.text.strip()

# ══════════════════════════════════════════════════════════════
# TTS
# ══════════════════════════════════════════════════════════════
async def tts(text, lang):
    voice = get_voice(lang)
    comm = edge_tts.Communicate(text, voice, rate='+15%')
    buf = io.BytesIO()
    async for chunk in comm.stream():
        if chunk['type'] == 'audio':
            buf.write(chunk['data'])
    buf.seek(0)
    return base64.b64encode(buf.read()).decode('utf-8'), voice

# ══════════════════════════════════════════════════════════════
# CORS
# ══════════════════════════════════════════════════════════════
CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
}

# ══════════════════════════════════════════════════════════════
# HANDLERS
# ══════════════════════════════════════════════════════════════
async def handle_greeting(request):
    if request.method == 'OPTIONS':
        return web.Response(headers=CORS)
    try:
        name = (request.query.get('name') or 'there').strip()
        session_id = (request.query.get('session') or name).strip()

        # Always reset session on new call
        USER_SESSIONS.pop(session_id, None)

        greeting = (
            f"Hi {name}, this is Rale from VibeMatch, a personal career architect for you. "
            f"Let's start with you. Tell me what you enjoy doing the most — "
            f"your interests, hobbies, or anything you can keep doing for hours without getting bored."
        )
        voice = 'en-IN-NeerjaNeural'
        lang = 'en'

        cache_key = f"greeting_{name}"
        if cache_key not in GREETING_CACHE:
            comm = edge_tts.Communicate(greeting, voice)
            buf = io.BytesIO()
            async for chunk in comm.stream():
                if chunk['type'] == 'audio':
                    buf.write(chunk['data'])
            buf.seek(0)
            GREETING_CACHE[cache_key] = base64.b64encode(buf.read()).decode('utf-8')

        # Seed the session history with the greeting so Rale has context
        session = get_session(session_id)
        session['history'] = [{'role': 'model', 'parts': greeting}]

        return web.json_response({
            'reply_text': greeting,
            'audio_base64': GREETING_CACHE[cache_key],
            'lang': lang,
            'voice': voice,
            'phase': 1
        }, headers=CORS)

    except Exception as e:
        print(f"[Greeting ERROR] {e}", flush=True)
        import traceback; traceback.print_exc()
        return web.json_response({'error': str(e)}, status=500, headers=CORS)


async def handle_counselor(request):
    if request.method == 'OPTIONS':
        return web.Response(headers=CORS)
    try:
        data = await request.json()
        user_text  = (data.get('user_text') or '').strip()
        student_name = (data.get('student_name') or 'Student').strip()
        session_id = (data.get('session_id') or '').strip() or student_name
        api_key    = (data.get('api_key') or '').strip() or os.environ.get('GEMINI_API_KEY', '')

        if not api_key:
            return web.json_response({'error': 'No Gemini API key. Please add VITE_GEMINI_API_KEY to .env'}, status=500, headers=CORS)

        # Reset
        if data.get('reset'):
            USER_SESSIONS.pop(session_id, None)
            return web.json_response({'status': 'reset', 'reply_text': '', 'audio_base64': ''}, headers=CORS)

        if not user_text:
            return web.json_response({'error': 'empty'}, status=400, headers=CORS)

        # Noise filter
        NOISE = {'i','a','hi','hey','hello','ok','okay','yes','no',
                 'umm','uh','um','wait','listen','yeah','yep','hmm','hm','ah','oh','what'}
        words = [w for w in re.sub(r'[^\w\s]', '', user_text.lower()).split() if w]
        if len(words) == 0 or (len(words) == 1 and words[0] in NOISE):
            return web.json_response({'reply_text': '', 'audio_base64': '', 'lang': 'en', 'phase': 1, 'skip': True}, headers=CORS)

        session = get_session(session_id)

        # First real message: include student name as context
        message = user_text
        if session['phase'] == 1 and not any(h['role'] == 'user' for h in session['history']):
            message = f"[Student name: {student_name}] {user_text}"

        print(f"[Rale] session={session_id} phase={session['phase']} user={user_text[:60]}", flush=True)

        # Call Gemini
        reply = await call_gemini(api_key, session['history'], message)

        if not reply:
            reply = "Take your time — just tell me what you enjoy doing!"

        # Update history
        session['history'].append({'role': 'user',  'parts': user_text})
        session['history'].append({'role': 'model', 'parts': reply})

        # Keep history manageable (last 20 turns = 10 exchanges)
        if len(session['history']) > 20:
            # Always keep the greeting (first item)
            session['history'] = session['history'][:1] + session['history'][-19:]

        # Detect language for TTS
        reply_lang = detect_lang_of_text(reply)
        session['lang'] = reply_lang

        # Update phase
        current_phase = detect_phase(reply.lower(), session)

        print(f"[Rale] lang={reply_lang} phase={current_phase} reply={reply[:80]}", flush=True)

        # Generate TTS
        audio_b64, voice = await tts(reply, reply_lang)

        return web.json_response({
            'reply_text': reply,
            'audio_base64': audio_b64,
            'lang': reply_lang,
            'voice': voice,
            'phase': current_phase
        }, headers=CORS)

    except Exception as e:
        print(f"[Counselor ERROR] {e}", flush=True)
        import traceback; traceback.print_exc()
        return web.json_response({'error': str(e)}, status=500, headers=CORS)


async def main():
    app = web.Application()
    app.router.add_route('*', '/api/counselor', handle_counselor)
    app.router.add_route('*', '/api/greeting', handle_greeting)
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, '0.0.0.0', 8002)
    await site.start()
    print('=' * 55, flush=True)
    print(' VibeMatch RALE Career Engine — port 8002 LIVE', flush=True)
    print('=' * 55, flush=True)
    while True:
        await asyncio.sleep(3600)

if __name__ == '__main__':
    asyncio.run(main())
