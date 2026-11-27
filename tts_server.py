import asyncio
import io
import json
import re
import base64
from aiohttp import web
import edge_tts

def detect_language(text):
    if not text:
        return 'te'
    # Telugu detection (Telugu unicode range or common transliterations)
    if re.search(r'[\u0C00-\u0C7F]', text) or re.search(r'\b(naku|nenu|ante|istam|enti|cheyali|bagundi|chala|garu|eppudu|telugu|peru|harish|namaste|chaduvutunnanu)\b', text, re.I):
        return 'te'
    # Hindi detection
    if re.search(r'[\u0900-\u097F]', text) or re.search(r'\b(mujhe|mera|pasand|hai|kya|karna|accha|kaise|batao|hindi|namaste|naam)\b', text, re.I):
        return 'hi'
    # Malayalam
    if re.search(r'[\u0D00-\u0D7F]', text) or re.search(r'\b(enikku|aanu|ishtam|cheyyan|engane|malayalam)\b', text, re.I):
        return 'ml'
    # Kannada
    if re.search(r'[\u0C80-\u0CFF]', text) or re.search(r'\b(nanage|beku|hege|kannada|housdu)\b', text, re.I):
        return 'kn'
    # Tamil
    if re.search(r'[\u0B80-\u0BFF]', text) or re.search(r'\b(enakku|epdi|tamil|vanakkam)\b', text, re.I):
        return 'ta'
    # If English words dominate
    if re.search(r'\b(i|my|you|what|how|why|is|are|job|coding|computer|want|like|study|career)\b', text, re.I):
        return 'en'
    return 'te'

def get_voice_for_lang(lang):
    voices = {
        'te': 'te-IN-ShrutiNeural',
        'hi': 'hi-IN-SwaraNeural',
        'ml': 'ml-IN-SobhanaNeural',
        'kn': 'kn-IN-SapnaNeural',
        'ta': 'ta-IN-PallaviNeural',
        'en': 'en-IN-NeerjaExpressiveNeural'
    }
    return voices.get(lang, 'te-IN-ShrutiNeural')

def generate_career_guidance(user_text, student_name, student_study):
    lang = detect_language(user_text)
    lower = user_text.lower()
    name = (student_name or 'హరీష్').split()[0]

    # 1. Greetings & Introductions
    if re.search(r'(హలో|హాయ్|పేరు|నమస్తే|hello|hi|hey|name|namaste)', lower):
        if lang == 'te':
            return lang, f"నమస్తే {name} గారు! నేను మీ AI కెరీర్ గైడ్ రాలీని. మీరు ప్రస్తుతం ఏం చదువుతున్నారు? మీకు కోడింగ్, AI లేదా బిజినెస్‌లో ఏ రంగంలో కెరీర్ చేయాలని ఉంది?"
        elif lang == 'hi':
            return lang, f"नमस्ते {name}! मैं आपकी AI करियर काउंसलर राइली हूँ। आप अभी क्या पढ़ रहे हैं? आपको कोडिंग, AI या किस फील्ड में करियर बनाना है?"
        else:
            return lang, f"Hello {name}! I am Riley, your personal AI career advisor. What are you studying right now, and what domain are you most curious about?"

    # 2. Artificial Intelligence / ML / Prompt Engineering
    if re.search(r'(ai|artificial intelligence|prompt|machine learning|ఏఐ|ఆర్టిఫిషియల్|మెషిన్ లెర్నింగ్)', lower):
        if lang == 'te':
            return lang, f"AI రంగంలో ప్రస్తుతం అత్యధిక ఉద్యోగ అవకాశాలు ఉన్నాయి {name}! ప్రాంప్ట్ ఇంజనీరింగ్, పైథాన్ మరియు LLM ఫ్రేమ్‌వర్క్స్‌పై లైవ్ ప్రాజెక్ట్స్ చేస్తే ప్రారంభంలోనే 15 నుండి 25 లక్షల వరకు ప్యాకేజీ సాధించవచ్చు. మీరు AI ప్రాజెక్ట్స్ ఏమైనా చేశారా?"
        elif lang == 'hi':
            return lang, f"AI फील्ड में बहुत शानदार करियर अवसर हैं {name}! प्रॉम्प्ट इंजीनियरिंग और Python सीखकर आप 15 से 25 लाख तक का पैकेज पा सकते हैं। क्या आपने कभी AI टूल्स यूज़ किए हैं?"
        else:
            return lang, f"AI and Prompt Architecture are explosive career paths right now, {name}! Building real LLM applications with Python can open doors to top-tier compensation. Have you built any AI projects yet?"

    # 3. Coding / Software Engineering / Web Dev / App Dev
    if re.search(r'(code|coding|software|developer|dev|కోడింగ్|సాఫ్ట్‌వేర్|కంప్యూటర్|యాప్|వెబ్|web|app)', lower):
        if lang == 'te':
            return lang, f"చాలా మంచి నిర్ణయం {name}! సాఫ్ట్‌వేర్ డెవలప్‌మెంట్‌లో ఫుల్‌స్టాక్ మరియు క్లౌడ్ టెక్నాలజీలకు ప్రపంచవ్యాప్తంగా విపరీతమైన డిమాండ్ ఉంది. మీరు Python లేదా JavaScript ప్రాక్టీస్ చేస్తున్నారా?"
        elif lang == 'hi':
            return lang, f"बहुत बढ़िया डिसीजन {name}! सॉफ्टवेयर डेवलपमेंट में फुल-स्टैक और क्लाउड इंजीनियर्स की बहुत ज्यादा मांग है। क्या आप अभी Python या Web Dev सीख रहे हैं?"
        else:
            return lang, f"Software engineering offers incredible leverage {name}! Full-stack and cloud architects have massive global demand. Are you focusing on Python or JavaScript web technologies right now?"

    # 4. Studies / College / Inter / Engineering / 10th Guidance
    if re.search(r'(ఇంటర్|డిగ్రీ|కాలేజ్|స్కూల్|10th|inter|degree|college|school|engineering|ఇంజనీరింగ్|చదువు|స్టడీ)', lower):
        if lang == 'te':
            return lang, f"మీ అకడమిక్ స్టేజ్ కెరీర్ నిర్మించడానికి సరైన సమయం {name}! చదువుతో పాటుగా GitHub ప్రొఫైల్ మరియు ప్రాక్టికల్ స్కిల్స్ పెంచుకుంటే క్యాంపస్ సెలక్షన్‌లో మొదటి వరుసలో ఉంటారు. మీకు టెక్నికల్ ఫీల్డ్ ఇష్టమా లేదా మేనేజ్‌మెంట్ వైపు ఆసక్తి ఉందా?"
        elif lang == 'hi':
            return lang, f"आपकी पढ़ाई के साथ-साथ प्रैक्टिकल स्किल्स सीखना बहुत जरूरी है {name}! अगर आप अभी से प्रोजेक्ट्स और प्रॉब्लम सॉल्विंग शुरू करेंगे तो कॉलेज खत्म होते ही टॉप जॉब मिलेगी। आपका इंटरेस्ट किसमें है?"
        else:
            return lang, f"Your academic phase is the perfect time to build strong foundations {name}! Alongside your coursework, building real projects and sharing them on GitHub will set you far ahead of the curve. What track excites you most?"

    # 5. Jobs / Placements / Salary / Resume Guidance
    if re.search(r'(job|placement|salary|interview|resume|ప్యాకేజీ|జాబ్|ఉద్యోగం|ప్లేస్‌మెంట్|ఇంటర్వ్యూ|రెజ్యూమ్)', lower):
        if lang == 'te':
            return lang, f"టాప్ కంపెనీలలో మంచి ప్యాకేజీ రావాలంటే రెజ్యూమ్‌లో కనీసం 2 బలమైన లైవ్ ప్రాజెక్ట్స్, LeetCode డేటా స్ట్రక్చర్స్ మరియు కమ్యూనికేషన్ స్కిల్స్ కీలకం {name}. మీరు ఇంటర్వ్యూ ప్రిపరేషన్ మొదలుపెట్టారా?"
        elif lang == 'hi':
            return lang, f"बढ़िया पैकेज वाली जॉब क्रैक करने के लिए मजबूत रिज्यूमे, 2 लाइव प्रोजेक्ट्स और डेटा स्ट्रक्चर्स बहुत जरूरी हैं {name}। क्या आपका रिज्यूमे तैयार है?"
        else:
            return lang, f"To land high-paying offers, top recruiters look for 2 strong deployed projects, data structures mastery, and clear communication {name}. Have you started building your portfolio?"

    # 6. Creative / Gaming / Design
    if re.search(r'(game|gaming|design|ui|ux|గేమింగ్|డిజైన్|క్రియేటివ్|గేమ్)', lower):
        if lang == 'te':
            return lang, f"గేమింగ్ మరియు UI/UX డిజైన్ రంగంలో అపారమైన అవకాశాలు ఉన్నాయి {name}! Figma, Unreal Engine లేదా Unity నేర్చుకుంటే గ్లోబల్ ప్రాజెక్ట్స్‌లో పనిచేయవచ్చు. మీకు విజువల్ డిజైనింగ్ ఇష్టమా లేక గేమింగ్ లాజిక్ ఇష్టమా?"
        elif lang == 'hi':
            return lang, f"गेमिंग और UI/UX डिजाइन बहुत क्रिएटिव और हाई-पेइंग करियर हैं {name}! क्या आपको विजुअल डिजाइनिंग में इंटरेस्ट है?"
        else:
            return lang, f"Creative tech like UI/UX and Game Development is an incredible niche {name}! Tools like Figma, Unity, and Unreal let you build engaging experiences. Do you prefer visual arts or game logic?"

    # 7. Doubts / Confusion / What to do
    if re.search(r'(ఏం చేయాలి|కన్ఫ్యూజన్|డౌట్|సలహా|doubt|confused|help|suggest|road map|రోడ్‌మ్యాప్|ఏమిటి|ఎలా)', lower):
        if lang == 'te':
            return lang, f"కంగారు పడకండి {name}! ఏ రంగంలోనైనా సరే ప్రారంభంలో బేసిక్ కోడింగ్ లేదా డిజిటల్ స్కిల్స్ నేర్చుకుంటే దారి స్పష్టంగా కనిపిస్తుంది. మీ ఆసక్తుల ఆధారంగా నేను మీకు స్టెప్ బై స్టెప్ రోడ్‌మ్యాప్ ఇస్తాను. మీకు కంప్యూటర్స్ ఇష్టమా?"
        elif lang == 'hi':
            return lang, f"चिंता मत कीजिए {name}! शुरुआत में बेसिक कोडिंग और डिजिटल स्किल्स सीखकर आप अपनी राह आसान बना सकते हैं। मैं आपको पूरा करियर रोडमैप दूँगी।"
        else:
            return lang, f"Don't worry at all {name}! Career clarity comes through building and exploring. I'm here to give you a customized step-by-step roadmap tailored directly to your personality and goals."

    # 8. Default supportive career guidance response
    if lang == 'te':
        return lang, f"చాలా సంతోషం {name} గారు! మీ ఆలోచనలు చాలా బాగున్నాయి. మీ నైపుణ్యాలకు సరిపోయే హై-గ్రోత్ కెరీర్ పాత్‌ను ఎంచుకోవడానికి నేను సహాయం చేస్తాను. మీకు టెక్నాలజీ వైపు ఆసక్తి ఉందా లేక క్రియేటివ్ రంగం వైపు ఆసక్తి ఉందా?"
    elif lang == 'hi':
        return lang, f"बहुत खूब {name}! आपके विचार बहुत अच्छे हैं। आपके टैलेंट के हिसाब से सबसे बेस्ट करियर चुनने में मैं आपकी पूरी मदद करूँगी। आपको टेक फील्ड पसंद है या बिजनेस?"
    else:
        return lang, f"That sounds wonderful {name}! With your curiosity, you can achieve great milestones. I'll help you chart out the optimal roadmap. Tell me, do you lean more towards technical challenges or creative innovation?"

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

        print(f"[Counselor] Received user input: {user_text}")

        lang, reply_text = generate_career_guidance(user_text, student_name, student_study)
        voice = get_voice_for_lang(lang)

        print(f"[Counselor] Lang: {lang}, Voice: {voice}, Replying: {reply_text[:50]}...")

        # Generate neural audio with edge-tts
        communicate = edge_tts.Communicate(reply_text, voice)
        mp3_fp = io.BytesIO()
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                mp3_fp.write(chunk["data"])

        mp3_fp.seek(0)
        audio_bytes = mp3_fp.read()
        audio_b64 = base64.b64encode(audio_bytes).decode('utf-8')

        return web.json_response({
            'reply_text': reply_text,
            'audio_base64': audio_b64,
            'lang': lang,
            'voice': voice
        }, headers=headers)

    except Exception as e:
        print(f"[Counselor Error] {e}")
        return web.json_response({'error': str(e)}, status=500, headers=headers)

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

        lang_code = detect_language(text)
        voice = get_voice_for_lang(lang_code)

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
    app.router.add_route('*', '/api/counselor', handle_counselor)
    app.router.add_route('*', '/api/tts', handle_tts)
    app.router.add_route('*', '/v1/audio/speech', handle_tts)

    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, '0.0.0.0', 8002)
    await site.start()
    print("[Server] AI Career Counselor & Neural Voice Server live on port 8002", flush=True)

    while True:
        await asyncio.sleep(3600)

if __name__ == '__main__':
    asyncio.run(main())
