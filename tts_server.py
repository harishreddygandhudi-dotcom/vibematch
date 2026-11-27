import asyncio
import io
import json
import re
import base64
from aiohttp import web
import edge_tts

# In-memory session history for interactive multi-turn career guidance
SESSION_HISTORIES = {}

def detect_language(text):
    if not text:
        return 'te'
    # Telugu detection (Telugu script or Roman Telugu keywords)
    if re.search(r'[\u0C00-\u0C7F]', text) or re.search(r'\b(naku|nenu|ante|istam|enti|cheyali|bagundi|chala|garu|eppudu|telugu|peru|harish|namaste|chaduvutunnanu|gaming|game|games|video|hobbies|art|music)\b', text, re.I):
        return 'te'
    # Hindi detection
    if re.search(r'[\u0900-\u097F]', text) or re.search(r'\b(mujhe|mera|pasand|hai|kya|karna|accha|kaise|batao|hindi|namaste|naam|hobbies)\b', text, re.I):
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
    # English keywords
    if re.search(r'\b(i|my|you|what|how|why|is|are|job|coding|computer|want|like|study|career|gaming|design|drawing|video|hobbies)\b', text, re.I):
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

def generate_pro_career_counselor_reply(user_text, student_name, student_study, turn_count=1):
    lang = detect_language(user_text)
    lower = user_text.lower()
    name = (student_name or 'హరీష్').split()[0]
    study = student_study or 'కాలేజ్'

    # 1. Greetings & Introductions - Pro mentor starts with warm rapport & hobbies exploration
    if re.search(r'(హలో|హాయ్|పేరు|నమస్తే|hello|hi|hey|name|namaste)', lower) and len(lower.split()) <= 6:
        if lang == 'te':
            return lang, f"నమస్తే {name} గారు! నేను మీ పర్సనల్ AI కెరీర్ గైడ్ రాలీని. చదువు మరియు మార్కుల సంగతి కాసేపు పక్కన పెడితే... మీ ఖాళీ సమయంలో మీకు ఏ హాబీస్ అంటే ఎక్కువ ఇష్టం? ఉదాహరణకు గేమింగ్, వీడియోలు తీయడం, డిజైనింగ్, లేదా కంప్యూటర్స్ తో ప్రయోగాలు చేయడమా?"
        elif lang == 'hi':
            return lang, f"नमस्ते {name}! मैं आपकी AI करियर गाइड राइली हूँ। पढ़ाई को एक तरफ रखते हुए... खाली समय में आपकी क्या हॉबीज हैं? क्या आपको गेमिंग, वीडियो एडिटिंग, या टेक्नोलॉजी पसंद है?"
        else:
            return lang, f"Hello {name}! I am Riley, your dedicated career mentor. Putting academics aside for a moment... what are your favorite hobbies and things you love doing in your free time? Like gaming, video editing, design, or exploring gadgets?"

    # 2. Gaming / Video Games / Entertainment Hobbies
    if re.search(r'(game|gaming|games|pubg|freefire|videogame|వీడియో గేమ్|గేమింగ్|గేమ్స్|ఆటలు)', lower):
        if lang == 'te':
            return lang, f"చాలా అద్భుతం {name}! గేమింగ్ అంటే చాలామంది కేవలం టైమ్‌పాస్ అనుకుంటారు. కానీ గేమింగ్ మైండ్‌సెట్ ఉన్నవారికి Game Development, Unreal Engine 3D Design, మరియు Game Logic Programming లో అంతర్జాతీయంగా నెలకు లక్షల్లో ప్యాకేజీలు ఉంటాయి! మీకు గేమ్స్ కేవలం ఆడటం మాత్రమే ఇష్టమా లేక వాటిని ఎలా తయారుచేస్తారో నేర్చుకోవాలనుందా?"
        elif lang == 'hi':
            return lang, f"शानदार {name}! गेमिंग सिर्फ टाइमपास नहीं, बल्कि Game Development और 3D Design में करोड़ों का स्कोप है। क्या आपको गेम्स खेलना पसंद है या गेम बनाना सीखना चाहते हैं?"
        else:
            return lang, f"That's awesome {name}! Gaming is not just leisure—it maps directly into high-paying tracks like Game Development, Unity/Unreal 3D Environments, and Interactive Systems. Do you prefer playing, or do you want to build your own game worlds?"

    # 3. Creative / Video Editing / Content / Art / Design Hobbies
    if re.search(r'(video|editing|youtube|reels|photos|camera|art|drawing|design|వీడియో|ఎడిటింగ్|ఆర్ట్|డ్రాయింగ్|డిజైన్)', lower):
        if lang == 'te':
            return lang, f"క్రియేటివిటీ అనేది ఒక సూపర్ పవర్ {name}! మీ విజువల్ ఆర్ట్ మరియు ఎడిటింగ్ నైపుణ్యాలకు UI/UX డిజైన్, మోషన్ గ్రాఫిక్స్, మరియు AI క్రియేటివ్ మీడియాలో విపరీతమైన డిమాండ్ ఉంది. ఇందులో పెద్దగా మ్యాథ్స్ అవసరం లేకుండానే డిజైనింగ్ ద్వారా హై-శాలరీ సాధించవచ్చు. మీకు మొబైల్ యాప్ డిజైన్స్ చేయడం ఇష్టమా లేక యానిమేషన్ ఇష్టమా?"
        elif lang == 'hi':
            return lang, f"क्रिएटिविटी एक बहुत बड़ी ताकत है {name}! UI/UX डिजाइन और मोशन ग्राफिक्स में बिना कठिन कोडिंग के भी बहुत बेहतरीन पैकेजेस मिलते हैं। क्या आपको ऐप डिजाइन पसंद है या वीडियो एनीमेशन?"
        else:
            return lang, f"Creativity is your superpower {name}! Visual design and editing translate directly into high-demand careers like UI/UX Product Design, Motion Arts, and Creative AI Direction. Do you enjoy crafting clean app interfaces or dynamic motion?"

    # 4. Coding / Computers / Technology
    if re.search(r'(code|coding|software|computer|python|java|tech|కోడింగ్|సాఫ్ట్‌వేర్|కంప్యూటర్|పైథాన్|లాజిక్)', lower):
        if lang == 'te':
            return lang, f"ఎక్సలెంట్ ఛాయిస్ {name}! కోడింగ్ పట్ల మీకు సహజమైన ఆసక్తి ఉంటే, AI ప్రాంప్ట్ ఇంజనీరింగ్ మరియు ఫుల్‌స్టాక్ డెవలప్‌మెంట్‌లో గ్లోబల్ అవకాశాలు ఉన్నాయి. మీరు ప్రాక్టికల్ గా చిన్న చిన్న వెబ్‌సైట్స్ లేదా యాప్స్ తయారు చేయడం ప్రారంభించారా, లేక బేసిక్స్ నేర్చుకుంటున్నారా?"
        elif lang == 'hi':
            return lang, f"बहुत बढ़िया चॉइस {name}! अगर आपको कोडिंग पसंद है, तो AI Prompt Engineering और Full-Stack Development में टॉप नौकरियां हैं। क्या आप अभी शुरुआत कर रहे हैं या कोई लैंग्वेज सीख रहे हैं?"
        else:
            return lang, f"Brilliant path {name}! With a natural interest in tech, emerging fields like Full-Stack Development and AI Prompt Architecture offer limitless opportunities. Have you tried building small websites or apps yet?"

    # 5. Artificial Intelligence / Machine Learning / Future Tech
    if re.search(r'(ai|artificial intelligence|robot|robotics|ఏఐ|ఆర్టిఫిషియల్|రోబోటిక్స్)', lower):
        if lang == 'te':
            return lang, f"భవిష్యత్తు మొత్తం AI చుట్టూనే తిరుగుతోంది {name}! AI ఇంజనీరింగ్, డేటా సైన్స్ మరియు ప్రాంప్ట్ ఆర్కిటెక్చర్‌లో కొత్త టెక్నాలజీలు నేర్చుకుంటే ప్రారంభంలోనే టాప్ ప్యాకేజీలు అందుకోవచ్చు. మీకు AI మోడల్స్‌తో కొత్త విషయాలు సృష్టించడం ఇష్టమా లేక డేటా రీసెర్చ్ ఇష్టమా?"
        elif lang == 'hi':
            return lang, f"भविष्य पूरी तरह AI का है {name}! AI टूल्स और डेटा साइंस सीखकर आप सबसे आगे रह सकते हैं। क्या आप AI से नए प्रोजेक्ट्स बनाना चाहते हैं?"
        else:
            return lang, f"AI is transforming every industry {name}! Getting into Prompt Architecture, Applied AI, and Data Science puts you ahead of 99% of peers. Do you lean towards creating AI tools, or solving real-world data problems?"

    # 6. Doubts / Confusion / "Don't know what to do"
    if re.search(r'(తెలీదు|అర్థం కాలేదు|కన్ఫ్యూజ్|డోంట్ నో|confused|dont know|not sure|help|సలహా)', lower):
        if lang == 'te':
            return lang, f"కంగారు పడకండి {name}, ప్రతీ ఒక్కరూ మొదట్లో ఇలాంటి కన్ఫ్యూజన్‌లోనే ఉంటారు! మిమ్మల్ని సులభంగా అర్థం చేసుకోవడానికి ఒక ప్రశ్న: మీకు రోజంతా కంప్యూటర్ స్క్రీన్ ముందు కూర్చుని సమస్యలు పరిష్కరించడం ఇష్టమా, లేక మనుషులతో మాట్లాడి మేనేజ్ చేయడం ఇష్టమా?"
        elif lang == 'hi':
            return lang, f"परेशान मत होइए {name}, करियर चुनते समय ऐसा होना स्वाभाविक है! मुझे बस इतना बताइए: क्या आपको कंप्यूटर पर काम करना पसंद है या लोगों से बातचीत और मैनेजमेंट पसंद है?"
        else:
            return lang, f"No stress at all {name}, career clarity comes through open conversations! Let me ask you one simple question: do you enjoy sitting at a computer solving technical puzzles, or do you prefer collaborating and communicating with people?"

    # 7. Studies / College / Inter / Engineering
    if re.search(r'(ఇంటర్|డిగ్రీ|కాలేజ్|స్కూల్|10th|inter|degree|college|engineering|చదువు|marks)', lower):
        if lang == 'te':
            return lang, f"మీ అకడమిక్ ప్రయాణంలో ఈ దశ చాలా విలువైంది {name}. కేవలం కాలేజీ మార్కులకే పరిమితం కాకుండా, మీ రెజ్యూమ్‌లో ప్రాక్టికల్ ప్రాజెక్ట్స్ మరియు సర్టిఫికేషన్స్ ఉంటే క్యాంపస్ ఇంటర్వ్యూలలో సులభంగా ఉద్యోగం సాధించవచ్చు. మీ ఆలోచనలో ఏదైనా డ్రీమ్ కంపెనీ ఉందా?"
        elif lang == 'hi':
            return lang, f"कॉलेज की पढ़ाई के साथ-साथ प्रैक्टिकल स्किल्स होना बेहद जरूरी है {name}। क्या आपके दिमाग में कोई ड्रीम जॉब या कंपनी है?"
        else:
            return lang, f"Your academic phase is the springboard for your career {name}! Building a portfolio of real projects alongside your classes will set you miles apart. Do you have a specific dream role or company in mind?"

    # 8. High Salary / Jobs / Packages / Wealth
    if re.search(r'(job|salary|package|money|డబ్బులు|జీతం|ప్యాకేజీ|ఉద్యోగం|జాబ్)', lower):
        if lang == 'te':
            return lang, f"హై-శాలరీ ప్యాకేజీలు సాధించాలంటే ప్రస్తుతం మార్కెట్లో డిమాండ్ ఉన్న Cloud, DevOps, AI, లేదా Product Design లో ప్రాక్టికల్ స్కిల్స్ నేర్చుకోవాలి {name}. LeetCode ప్రాబ్లమ్ సాల్వింగ్ మరియు గిట్‌హబ్ ప్రొఫైల్ ఉంటే స్టార్టింగ్‌లోనే 12 నుండి 20 లక్షల ప్యాకేజీ సాధ్యమవుతుంది. మీరు ఇంటర్వ్యూ ప్రిపరేషన్ ఎప్పుడు మొదలుపెడదామనుకుంటున్నారు?"
        elif lang == 'hi':
            return lang, f"हाई पैकेज के लिए Cloud, AI और Product Design सबसे बेस्ट रास्ते हैं {name}। अगर आप 2 अच्छे प्रोजेक्ट्स बना लेते हैं तो बहुत शानदार सैलरी मिल सकती है।"
        else:
            return lang, f"Top compensation packages go to problem-solvers in AI, Cloud Engineering, and Product Architecture {name}. Combining coding fundamentals with real deployed projects routinely lands 15+ LPA entry roles. Are you ready to start building your portfolio?"

    # 9. Natural multi-turn supportive guidance
    if lang == 'te':
        return lang, f"చాలా ఆసక్తికరమైన సమాధానం {name} గారు! మీ ఆలోచనలు వింటుంటే మీలో మంచి నేర్చుకునే తపన కనిపిస్తోంది. మీ లక్ష్యాన్ని చేరుకోవడానికి స్టెప్-బై-స్టెప్ రోడ్‌మ్యాప్, ఫ్రీ కోర్సులు మరియు లైవ్ ప్రాజెక్ట్స్ ఎలా చేయాలో నేను ప్లాన్ చేసిస్తాను. మీకు దీనిపై పూర్తి వివరాలు కావాలా?"
    elif lang == 'hi':
        return lang, f"बहुत खूब {name}! आपकी बातों से आपका पैशन साफ दिखता है। आपके करियर के लिए एक पूरा स्टेप-बाय-स्टेप रोडमैप मैं तैयार करूँगी। क्या आप इसके बारे में और जानना चाहते हैं?"
    else:
        return lang, f"That's a fantastic perspective {name}! Your unique interests can be carved into an exceptional, rewarding career. I will map out the exact free learning roadmaps, skills, and portfolio projects for you. What would you like to explore next?"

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
        session_id = data.get('session_id', 'default')

        print(f"[Counselor] Received user input: {user_text}", flush=True)

        # Track turn count for pro-mentorship progression
        if session_id not in SESSION_HISTORIES:
            SESSION_HISTORIES[session_id] = []
        SESSION_HISTORIES[session_id].append({'role': 'user', 'text': user_text})
        turn = len(SESSION_HISTORIES[session_id])

        lang, reply_text = generate_pro_career_counselor_reply(user_text, student_name, student_study, turn)
        SESSION_HISTORIES[session_id].append({'role': 'assistant', 'text': reply_text})

        voice = get_voice_for_lang(lang)
        print(f"[Counselor] Turn: {turn}, Lang: {lang}, Voice: {voice}", flush=True)

        # Generate edge-tts studio neural audio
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
        print(f"[Counselor Error] {e}", flush=True)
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
        print(f"[TTS Server Error] {e}", flush=True)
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
    print("[Server] Pro Career Counselor & Neural Voice Engine active on port 8002", flush=True)

    while True:
        await asyncio.sleep(3600)

if __name__ == '__main__':
    asyncio.run(main())
