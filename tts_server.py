import asyncio
import io
import json
import re
import base64
from aiohttp import web
import edge_tts

# In-memory session tracking for VibeMatch Admissions Architecture
USER_SESSIONS = {}
GREETING_CACHE = {}

def get_session(session_id):
    if session_id not in USER_SESSIONS:
        USER_SESSIONS[session_id] = {
            'phase': 1,
            'hobby': '',
            'course': '',
            'budget': '',
            'location': '',
            'lang': 'en'
        }
    return USER_SESSIONS[session_id]

def detect_language(text):
    if not text:
        return 'en'
    # Telugu detection (Telugu script or Roman Telugu keywords)
    if re.search(r'[\u0C00-\u0C7F]', text) or re.search(r'\b(naku|nenu|ante|istam|enti|cheyali|bagundi|chala|garu|eppudu|telugu|peru|harish|namaste|chaduvutunnanu|avunu|ledu)\b', text, re.I):
        return 'te'
    # Hindi detection
    if re.search(r'[\u0900-\u097F]', text) or re.search(r'\b(mujhe|mera|pasand|hai|kya|karna|accha|kaise|batao|hindi|namaste|naam|haan|nahi)\b', text, re.I):
        return 'hi'
    return 'en'

def get_voice_for_lang(lang):
    if lang == 'te':
        return 'te-IN-ShrutiNeural'
    elif lang == 'hi':
        return 'hi-IN-SwaraNeural'
    return 'en-IN-NeerjaExpressiveNeural'

def process_admissions_counselor(user_text, student_name, student_study, session_id='default'):
    session = get_session(session_id)
    lang = detect_language(user_text)
    session['lang'] = lang
    lower = user_text.lower().strip()
    name = (student_name or 'Harish').split()[0]

    # Greeting / Start prompt
    if re.search(r'^(hello|hi|hey|start|నమస్తే|హలో|హాయ్|नमस्ते)$', lower) or not lower:
        session['phase'] = 1
        return 'en', (
            f"Hi {name}! I'm Riley, Senior Admissions Architect at VibeMatch. "
            "Think of me as your personal career and college guide. Before we talk about universities, "
            "what is that one hobby or passion you do for hours without getting bored? "
            "Is it gaming, filmmaking, trading, coding, music, or sports?"
        )

    # Filter out accidental noises or single short sounds like 'i', 'a', 'um', 'wait'
    clean_words = [w for w in re.sub(r'[^\w\s]', '', lower).split() if len(w) > 0]
    if len(clean_words) <= 1 and clean_words[0] in ['i', 'a', 'hi', 'hey', 'hello', 'ok', 'yes', 'no', 'hlo', 'umm', 'wait', 'listen', 'yeah']:
        if lang == 'te':
            return 'te', f"హరీష్ గారు, ఖాళీ సమయంలో మీకు ఏ హాబీస్ అంటే ఎక్కువ ఇష్టం? గేమింగ్, వీడియోలు తీయడం, కోడింగ్ లేదా స్పోర్ట్స్ నచ్చుతాయా?"
        return 'en', f"Take your time {name}! Tell me what you love doing in your free time—like gaming, filmmaking, trading, coding, or art?"

    # ─────────────────────────────────────────────────────────────
    # PHASE 1: Passion & Hobby -> Specific Emerging Course
    # ─────────────────────────────────────────────────────────────
    if session['phase'] == 1:
        hobby_identified = ''
        course_name = ''
        pkg = '18 to 26 LPA'

        if re.search(r'(game|gaming|games|pubg|freefire|videogame|వీడియో గేమ్|గేమింగ్|గేమ్స్|ఆటలు)', lower):
            hobby_identified = 'Gaming & E-Sports'
            course_name = 'BSc in Game Design & Unreal Engine Development'
            pkg = '18 to 26 LPA'
        elif re.search(r'(film|video|editing|youtube|reels|camera|cinema|photos|వీడియో|సినిమా|ఎడిటింగ్)', lower):
            hobby_identified = 'Filmmaking & Visual Media'
            course_name = 'BSc in Virtual Production & Digital Cinematography'
            pkg = '16 to 22 LPA'
        elif re.search(r'(trade|trading|stocks|crypto|finance|money|స్టాక్స్|ట్రేడింగ్|మార్కెట్|పైసలు)', lower):
            hobby_identified = 'Financial Markets & Trading'
            course_name = 'BSc in FinTech & Quantitative Trading'
            pkg = '22 to 35 LPA'
        elif re.search(r'(code|coding|software|computer|python|tech|కోడింగ్|సాఫ్ట్‌వేర్|కంప్యూటర్|లాజిక్)', lower):
            hobby_identified = 'Coding & Systems Tech'
            course_name = 'B.Tech in Applied AI Architecture & Cloud Engineering'
            pkg = '20 to 32 LPA'
        elif re.search(r'(art|drawing|design|graphics|ui|ux|డిజైన్|ఆర్ట్|బొమ్మలు)', lower):
            hobby_identified = 'Product Design & Creative Arts'
            course_name = 'B.Des in UI/UX Spatial Product Architecture'
            pkg = '15 to 24 LPA'
        elif re.search(r'(sport|sports|cricket|football|gym|fitness|క్రికెట్|స్పోర్ట్స్)', lower):
            hobby_identified = 'Sports & Athlete Tech'
            course_name = 'BSc in Sports Science, Analytics & Performance'
            pkg = '14 to 20 LPA'
        elif re.search(r'(music|singing|song|audio|sound|పాటలు|సంగీతం)', lower):
            hobby_identified = 'Sound & Music Production'
            course_name = 'BSc in Audio Engineering & Spatial Sound Design'
            pkg = '14 to 20 LPA'

        # If user didn't mention any recognized hobby, DO NOT force a course! Ask for clarification!
        if not hobby_identified:
            if lang == 'te':
                return 'te', f"అర్థమైంది {name} గారు. మీకు మెయిన్‌గా టెక్నాలజీ వైపు ఆసక్తి ఉందా, క్రియేటివ్ మీడియా వైపు ఇష్టమా, లేక బిజినెస్ & మేనేజ్‌మెంట్ వైపు ఇష్టమా?"
            return 'en', f"I hear you {name}! Do you lean more towards hands-on technology, creative visual arts, or business and markets?"

        session['hobby'] = hobby_identified
        session['course'] = course_name
        session['phase'] = 2

        if lang == 'te':
            return 'te', (
                f"చాలా అద్భుతమైన వైబ్ {name}! మీ హాబీ {hobby_identified} ఆధారంగా మీకు సరిపోయే నిర్దిష్ట కోర్స్: {course_name}. "
                f"దీనికి సగటున {pkg} గ్లోబల్ ప్యాకేజీ ఉంది! "
                f"మీ వార్షిక ట్యూషన్ బడ్జెట్ ఎంత? మరియు బెంగళూరు లేదా ముంబైలో చదవాలనుకుంటున్నారా లేక UK, USA లాంటి విదేశాల్లోనా?"
            )
        elif lang == 'hi':
            return 'hi', (
                f"शानदार {name}! आपके शौक {hobby_identified} के हिसाब से बेस्ट कोर्स है: {course_name} (एवरेज पैकेज {pkg})! "
                f"अब बताइए, आपका सालाना फीस बजट कितना है? और आप बेंगलुरु/मुंबई में पढ़ना चाहते हैं या विदेश जैसे UK/USA में?"
            )
        else:
            return 'en', (
                f"That's an awesome vibe {name}! Based on your passion for {hobby_identified}, the exact course for you is: {course_name}. "
                f"It commands a global average package of {pkg}! "
                f"Now tell me: what is your rough annual tuition budget, and do you prefer Indian cities like Bangalore or Mumbai, or abroad like the UK or USA?"
            )

    # ─────────────────────────────────────────────────────────────
    # PHASE 2: Budget & Location -> Colleges, Fees, Visa & Packages
    # ─────────────────────────────────────────────────────────────
    elif session['phase'] == 2:
        session['phase'] = 3
        is_abroad = bool(re.search(r'(abroad|uk|usa|us|germany|canada|london|foreign|విదేశాలు|యుకే|యూఎస్|జర్మనీ)', lower))
        city_location = 'Bangalore'
        if is_abroad:
            if 'germany' in lower or 'జర్మనీ' in lower:
                city_location = 'Germany'
            elif 'usa' in lower or 'us' in lower or 'యూఎస్' in lower:
                city_location = 'USA'
            else:
                city_location = 'UK'
        elif 'mumbai' in lower or 'ముంబై' in lower:
            city_location = 'Mumbai'

        course = session['course'] or 'Future Tech & Design'

        if is_abroad:
            if city_location == 'UK':
                colleges = "Staffordshire University & Teesside University"
                fees = "£14,000/year (₹15 Lakhs)"
                visa_info = "UK Student Visa requires £9,207 funds and offers a 2-Year Graduate Work Visa."
                avg_pkg = "₹45 Lakhs CTC"
            elif city_location == 'Germany':
                colleges = "TU Munich & HTW Berlin"
                fees = "Nominal €1,500/year"
                visa_info = "German Blocked Account requires €11,208 with an 18-month Job Seeker Visa."
                avg_pkg = "₹50 Lakhs CTC"
            else: # USA
                colleges = "Full Sail University & Sheridan College"
                fees = "$26,000/year"
                visa_info = "US F-1 Visa with a 3-Year STEM OPT Work Authorization."
                avg_pkg = "₹68 Lakhs CTC"
        else:
            if city_location == 'Mumbai':
                colleges = "Whistling Woods International & Seamedu School of Media"
                fees = "₹4.5 to ₹6 Lakhs per year"
                visa_info = "Direct industry placement with Mumbai media & tech giants."
                avg_pkg = "₹14 to ₹22 Lakhs CTC"
            else:
                colleges = "Jain University & Srishti Manipal Institute"
                fees = "₹3.8 to ₹5.2 Lakhs per year"
                visa_info = "Bangalore Tech Corridor campus with guaranteed internship pipelines."
                avg_pkg = "₹12 to ₹18 Lakhs CTC"

        if lang == 'te':
            return 'te', (
                f"మీ బడ్జెట్ ప్రకారం {city_location} లో {course} కోసం టాప్ కాలేజీలు: {colleges}! "
                f"ఫీజు {fees}, సగటు ప్యాకేజీ {avg_pkg}. {visa_info} "
                f"మా VibeMatch టీమ్ నేరుగా కాలేజీ అడ్మిషన్స్‌తో మాట్లాడి మీ అడ్మిషన్ పూర్తిచేస్తుంది! "
                f"మీ ఇంట్లో పేరెంట్స్ ఈ కోర్స్‌కి సపోర్ట్ చేస్తున్నారా?"
            )
        elif lang == 'hi':
            return 'hi', (
                f"आपके बजट के हिसाब से {city_location} में {course} के लिए बेस्ट कॉलेज हैं: {colleges}! "
                f"सालाना फीस {fees} है और एवरेज पैकेज {avg_pkg} मिलता है। {visa_info} "
                f"हमारी टीम सीधे यूनिवर्सिटी से आपका एडमिशन प्रोसेस करवाती है। क्या आपके पेरेंट्स इस कोर्स के लिए मानेंगे?"
            )
        else:
            return 'en', (
                f"Based on your budget and preference for {city_location}, the top institutions for {course} are: {colleges}! "
                f"Tuition is {fees}, with an average graduate package of {avg_pkg}. {visa_info} "
                f"Our VibeMatch Senior Admissions team coordinates directly with the university to secure your admission! "
                f"Tell me {name}, are your parents supportive of this course?"
            )

    # ─────────────────────────────────────────────────────────────
    # PHASE 3: Parent Support & Direct Admission Closing
    # ─────────────────────────────────────────────────────────────
    else:
        if lang == 'te':
            return 'te', (
                f"ఏమాత్రం చింతించకండి {name}! ఇండియన్ పేరెంట్స్‌కి కెరీర్ సెక్యూరిటీ ముఖ్యం. "
                f"మా సీనియర్ అడ్మిషన్స్ కన్సల్టెంట్స్ హై-శాలరీ రికార్డులను మీ పేరెంట్స్‌కి వివరిస్తారు, "
                f"మరియు నేరుగా యూనివర్సిటీతో మాట్లాడి మీ అడ్మిషన్ స్లాట్‌ను రిజర్వ్ చేస్తారు. ఆల్ ది బెస్ట్!"
            )
        elif lang == 'hi':
            return 'hi', (
                f"बिल्कुल चिंता मत कीजिए {name}! हमारे सीनियर कंसल्टेंट्स आपके पेरेंट्स को इन नए करियर के हाई पैकेज समझाएंगे, "
                f"और सीधे यूनिवर्सिटी के साथ आपकी सीट लॉक करेंगे। ऑल द बेस्ट!"
            )
        else:
            return 'en', (
                f"Don't worry at all {name}! Our Senior Admissions Consultants will connect directly with your family "
                f"to present the high-paying placement records, handle the paperwork, and lock in your direct university admission. "
                f"Your admission file is officially open with VibeMatch!"
            )

async def handle_counselor(request):
    headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    }
    if request.method == 'OPTIONS':
        return web.Response(headers=headers)

    try:
        data = await request.json()
        user_text = data.get('user_text', '').strip()
        student_name = data.get('student_name', 'Harish')
        student_study = data.get('student_study', '')
        session_id = data.get('session_id', student_name or 'default')

        print(f"[Admissions] User: {user_text}", flush=True)

        lang, reply_text = process_admissions_counselor(user_text, student_name, student_study, session_id)
        voice = get_voice_for_lang(lang)

        print(f"[Admissions] Generating voice ({voice}) for: {reply_text[:50]}...", flush=True)

        # Fast neural speech generation via edge_tts
        comm = edge_tts.Communicate(reply_text, voice)
        mp3_fp = io.BytesIO()
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                mp3_fp.write(chunk["data"])

        mp3_fp.seek(0)
        audio_b64 = base64.b64encode(mp3_fp.read()).decode('utf-8')

        return web.json_response({
            'reply_text': reply_text,
            'audio_base64': audio_b64,
            'lang': lang,
            'voice': voice
        }, headers=headers)

    except Exception as e:
        print(f"[Admissions Error] {e}", flush=True)
        return web.json_response({'error': str(e)}, status=500, headers=headers)

async def handle_greeting(request):
    headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    }
    if request.method == 'OPTIONS':
        return web.Response(headers=headers)

    try:
        name = request.query.get('name', 'Harish')
        greeting_text = (
            f"Hi {name}! I'm Riley, Senior Admissions Architect at VibeMatch. "
            "Think of me as your personal career and college guide. Before we talk about universities, "
            "what is that one hobby or passion you do for hours without getting bored? "
            "Is it gaming, filmmaking, trading, coding, music, or sports?"
        )
        voice = 'en-IN-NeerjaExpressiveNeural'

        if name in GREETING_CACHE:
            audio_b64 = GREETING_CACHE[name]
        else:
            comm = edge_tts.Communicate(greeting_text, voice)
            mp3_fp = io.BytesIO()
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    mp3_fp.write(chunk["data"])
            mp3_fp.seek(0)
            audio_b64 = base64.b64encode(mp3_fp.read()).decode('utf-8')
            GREETING_CACHE[name] = audio_b64

        return web.json_response({
            'reply_text': greeting_text,
            'audio_base64': audio_b64,
            'lang': 'en',
            'voice': voice
        }, headers=headers)

    except Exception as e:
        return web.json_response({'error': str(e)}, status=500, headers=headers)

async def main():
    app = web.Application()
    app.router.add_route('*', '/api/counselor', handle_counselor)
    app.router.add_route('*', '/api/greeting', handle_greeting)

    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, '0.0.0.0', 8002)
    await site.start()
    print("[Server] VibeMatch Studio Neural Voice & Admissions Engine live on port 8002", flush=True)

    while True:
        await asyncio.sleep(3600)

if __name__ == '__main__':
    asyncio.run(main())
