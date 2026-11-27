import asyncio
import io
import json
import re
import base64
from aiohttp import web

# In-memory session tracking for VibeMatch Admissions Architecture
USER_SESSIONS = {}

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
    # Telugu check
    if re.search(r'[\u0C00-\u0C7F]', text) or re.search(r'\b(naku|nenu|ante|istam|enti|cheyali|bagundi|chala|garu|eppudu|telugu|peru|harish|namaste|chaduvutunnanu)\b', text, re.I):
        return 'te'
    # Hindi check
    if re.search(r'[\u0900-\u097F]', text) or re.search(r'\b(mujhe|mera|pasand|hai|kya|karna|accha|kaise|batao|hindi|namaste|naam)\b', text, re.I):
        return 'hi'
    return 'en'

def process_admissions_counselor(user_text, student_name, student_study, session_id='default'):
    session = get_session(session_id)
    lang = detect_language(user_text)
    session['lang'] = lang
    lower = user_text.lower()
    name = (student_name or 'Harish').split()[0]

    # Greeting / Reset check
    if re.search(r'(hello|hi|hey|start|నమస్తే|హలో|హాయ్|नमस्ते)', lower) and len(lower.split()) <= 4:
        session['phase'] = 1
        return 'en', (
            f"Hi {name}! I'm Riley, Senior Admissions Architect at VibeMatch. "
            "Think of me as your personal career and college guide. Before we talk about universities, "
            "I want to know who you are. What is that one hobby or thing you do for hours without getting bored? "
            "Is it gaming, filmmaking, trading, coding, or building things?"
        )

    # ─────────────────────────────────────────────────────────────
    # PHASE 1: Passion & Hobby -> Specific Emerging Course
    # ─────────────────────────────────────────────────────────────
    if session['phase'] == 1:
        hobby_identified = ''
        course_name = ''
        pkg = '16 to 24 LPA'

        if re.search(r'(game|gaming|games|pubg|freefire|videogame|వీడియో గేమ్|గేమింగ్|గేమ్స్|ఆటలు)', lower):
            hobby_identified = 'Gaming & Interactive Media'
            course_name = 'BSc in Game Design, Unreal Engine & Interactive Systems'
            pkg = '18 to 26 LPA'
        elif re.search(r'(film|video|editing|youtube|reels|camera|cinema|photos|వీడియో|సినిమా|ఎడిటింగ్)', lower):
            hobby_identified = 'Filmmaking & Visual Content'
            course_name = 'BSc in Virtual Production, AI VFX & Digital Cinematography'
            pkg = '16 to 22 LPA'
        elif re.search(r'(trade|trading|stocks|crypto|finance|money|స్టాక్స్|ట్రేడింగ్|మార్కెట్|పైసలు)', lower):
            hobby_identified = 'Trading & Financial Markets'
            course_name = 'BSc in FinTech, Quantitative Finance & Algorithmic Trading'
            pkg = '22 to 35 LPA'
        elif re.search(r'(code|coding|software|computer|python|tech|కోడింగ్|సాఫ్ట్‌వేర్|కంప్యూటర్|లాజిక్)', lower):
            hobby_identified = 'Coding & Systems Architecture'
            course_name = 'B.Tech in Applied AI Architecture & Cloud Full-Stack Engineering'
            pkg = '20 to 32 LPA'
        elif re.search(r'(art|drawing|design|graphics|ui|ux|డిజైన్|ఆర్ట్|బొమ్మలు)', lower):
            hobby_identified = 'Creative Arts & Product Design'
            course_name = 'B.Des in UI/UX Spatial Product Architecture & Creative Tech'
            pkg = '15 to 24 LPA'
        else:
            hobby_identified = 'Creative Problem Solving & Technology'
            course_name = 'BSc in Creative Technology & Digital Product Management'
            pkg = '16 to 25 LPA'

        session['hobby'] = hobby_identified
        session['course'] = course_name
        session['phase'] = 2

        if lang == 'te':
            return 'te', (
                f"చాలా అద్భుతమైన వైబ్ {name}! మీ హాబీ {hobby_identified} ఆధారంగా మీకు సరిపోయే నిర్దిష్ట కోర్స్: {course_name}. "
                f"ప్రపంచవ్యాప్తంగా దీనికి సగటున {pkg} స్టార్టింగ్ ప్యాకేజీ ఉంది! "
                f"ఇప్పుడు సరైన కాలేజీని మ్యాచ్ చేయడానికి చెప్పండి: మీ సంవత్సర ట్యూషన్ బడ్జెట్ ఎంత? "
                f"మరియు మీరు ఎక్కడ చదవాలనుకుంటున్నారు—బెంగళూరు, ముంబై లాంటి నగరాల్లోనా లేక UK, జర్మనీ, USA లాంటి విదేశాల్లోనా?"
            )
        elif lang == 'hi':
            return 'hi', (
                f"शानदार {name}! आपके शौक {hobby_identified} के हिसाब से सबसे बेस्ट कोर्स है: {course_name}। "
                f"इसकी ग्लोबल डिमांड बहुत ज्यादा है और एवरेज पैकेज {pkg} है! "
                f"अब मुझे बताइए: आपका एक साल की फीस का बजट क्या है? और आप कहाँ पढ़ना पसंद करेंगे—बेंगलुरु, मुंबई या विदेश जैसे UK या जर्मनी में?"
            )
        else:
            return 'en', (
                f"That's a fantastic vibe, {name}! Based on your passion for {hobby_identified}, the exact course tailored for you is: {course_name}. "
                f"This emerging field commands a stellar starting package of {pkg} globally! "
                f"Now to match you with top universities: what is your rough annual tuition budget, "
                f"and which location do you prefer—cities in India like Bangalore or Mumbai, or abroad like the UK, Germany, or the USA?"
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
        elif 'hyderabad' in lower or 'హైదరాబాద్' in lower:
            city_location = 'Hyderabad'

        course = session['course'] or 'Creative Tech & AI Systems'

        if is_abroad:
            if city_location == 'UK':
                colleges = "Staffordshire University & Teesside University"
                fees = "£14,000 to £16,500/year (₹15–18 Lakhs)"
                visa_info = "UK Student Route Visa requirement is £9,207 living funds + 2-Year Post-Study Graduate Work Visa."
                avg_pkg = "£45,000 per year (₹48 Lakhs CTC)"
            elif city_location == 'Germany':
                colleges = "TU Munich & HTW Berlin (Creative Computing Labs)"
                fees = "Nearly Free / Nominal €1,500/year tuition"
                visa_info = "German Blocked Account requirement is €11,208/year with 18-month Job Seeker Visa."
                avg_pkg = "€55,000 per year (₹50 Lakhs CTC)"
            else: # USA
                colleges = "Full Sail University (Florida) & Sheridan College"
                fees = "$26,000/year"
                visa_info = "US F-1 Visa with 3-Year STEM OPT Work Authorization."
                avg_pkg = "$82,000 per year (₹68 Lakhs CTC)"
        else:
            if city_location == 'Mumbai':
                colleges = "Whistling Woods International & Seamedu School of Pro-Expressionism"
                fees = "₹4.5 to ₹6.5 Lakhs per year"
                visa_info = "Direct domestic campus placement with Mumbai media & tech companies."
                avg_pkg = "₹14 to ₹22 Lakhs CTC"
            else:
                colleges = "Jain University (Faculty of Future Tech) & Srishti Manipal Institute"
                fees = "₹3.8 to ₹5.5 Lakhs per year"
                visa_info = "Bangalore Tech Corridor campus with guaranteed internship pipeline."
                avg_pkg = "₹12 to ₹18 Lakhs CTC"

        if lang == 'te':
            return 'te', (
                f"మీ బడ్జెట్ మరియు ఛాయిస్ ఆధారంగా, {city_location} లో {course} కోసం టాప్ కాలేజీలు: {colleges}! "
                f"ట్యూషన్ ఫీజు సుమారు {fees}, మరియు సగటు శాలరీ ప్యాకేజీ {avg_pkg}. "
                f"{visa_info} "
                f"మా VibeMatch టీమ్ నేరుగా ఈ యూనివర్సిటీ అడ్మిషన్స్ డెస్క్‌తో మాట్లాడి మీ అడ్మిషన్ ప్రాసెస్ పూర్తిచేస్తుంది! "
                f"చెప్పండి {name}, మీ ఇంట్లో పేరెంట్స్ ఈ కోర్స్‌కి సపోర్ట్ చేస్తున్నారా లేక సంప్రదాయ ఇంజనీరింగ్ చేయాలంటున్నారా?"
            )
        elif lang == 'hi':
            return 'hi', (
                f"आपके बजट और पसंद के अनुसार, {city_location} में {course} के लिए बेस्ट कॉलेज हैं: {colleges}! "
                f"सालाना फीस {fees} है, और एवरेज पैकेज {avg_pkg} मिलता है। "
                f"{visa_info} "
                f"हमारी VibeMatch टीम सीधे इन कॉलेज के एडमिशन ऑफिस से टाई-अप करके आपका एडमिशन और वीजा प्रोसेस करवाती है! "
                f"क्या आपके पेरेंट्स इस नए करियर के लिए तैयार हैं या वो कन्वेंशनल डिग्री चाहते हैं?"
            )
        else:
            return 'en', (
                f"Based on your budget and preference for {city_location}, the top-tier institutions for {course} are: {colleges}! "
                f"Tuition is roughly {fees}, and the average graduate package is {avg_pkg}. "
                f"{visa_info} "
                f"Our VibeMatch Senior Admissions team has direct tie-ups with these universities to handle your application, visa, and direct admission! "
                f"Tell me {name}, are your parents supportive of this new path, or are they leaning towards traditional degrees?"
            )

    # ─────────────────────────────────────────────────────────────
    # PHASE 3: Parent Support & Direct Admission Closing
    # ─────────────────────────────────────────────────────────────
    else:
        if lang == 'te':
            return 'te', (
                f"ఏమాత్రం చింతించకండి {name}! ఇండియన్ పేరెంట్స్‌కి కెరీర్ సెక్యూరిటీ ముఖ్యం. "
                f"మా సీనియర్ అడ్మిషన్స్ కన్సల్టెంట్స్ ఈ హై-శాలరీ రికార్డులను మరియు డైరెక్ట్ కాలేజీ ఆఫర్ లెటర్‌ను మీ పేరెంట్స్‌కి క్లియర్‌గా వివరిస్తారు. "
                f"మేము నేరుగా యూనివర్సిటీతో మాట్లాడి మీ అడ్మిషన్ స్లాట్‌ను రిజర్వ్ చేస్తున్నాము. "
                f"త్వరలోనే మా టీమ్ నుండి మీకు కాల్ వస్తుంది. ఆల్ ది వెరీ బెస్ట్!"
            )
        elif lang == 'hi':
            return 'hi', (
                f"बिल्कुल चिंता मत कीजिए {name}! पेरेंट्स सिर्फ आपका फ्यूचर सिक्योर देखना चाहते हैं। "
                f"हमारे सीनियर एडमिशन कंसल्टेंट्स सीधे आपके पेरेंट्स को इन नए करियर के हाई पैकेज और कॉलेज टाई-अप्स समझाएंगे। "
                f"हम यूनिवर्सिटी के साथ मिलकर आपकी सीट और एडमिशन प्रक्रिया शुरू कर रहे हैं। ऑल द बेस्ट!"
            )
        else:
            return 'en', (
                f"Don't worry at all {name}! Parents naturally prioritize security. "
                f"Our Senior Admissions Consultants will connect directly with you and your family to present the stellar placement records, "
                f"handle the university paperwork, and lock in your direct admission. "
                f"Your profile is officially initiated with our admissions desk. Welcome to your future!"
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

        print(f"[Admissions] Reply ({lang}): {reply_text[:60]}...", flush=True)

        return web.json_response({
            'reply_text': reply_text,
            'lang': lang
        }, headers=headers)

    except Exception as e:
        print(f"[Admissions Error] {e}", flush=True)
        return web.json_response({'error': str(e)}, status=500, headers=headers)

async def main():
    app = web.Application()
    app.router.add_route('*', '/api/counselor', handle_counselor)

    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, '0.0.0.0', 8002)
    await site.start()
    print("[Server] VibeMatch Admissions Architect Engine live on port 8002", flush=True)

    while True:
        await asyncio.sleep(3600)

if __name__ == '__main__':
    asyncio.run(main())
