import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useMotionTemplate } from 'framer-motion';
import { CheckCircle2, Sparkles, Star, PhoneOff, Mic, Bot, ArrowRight, Shield, Zap, Globe, MessageSquare, BrainCircuit, Rocket, Target, Gamepad2, TrendingUp, Video, Coins, Eye, Cpu, Network } from 'lucide-react';
import Dashboard from './Dashboard';
import Contact from './Contact';
import { sendToSheets } from '../services/googleSheets';
import GeminiLiveClient from '../voice/geminiLiveClient';

function getGeminiErrorMessage(error) {
  if (typeof error === 'string') {
    return error;
  }

  return error?.message || error?.raw?.message || 'Gemini connection error';
}

const STUDY_OPTIONS = [
  "8th Grade", "9th Grade", "10th Grade",
  "11th Grade", "12th Grade",
  "College 1st Year", "College 2nd Year",
  "College 3rd Year", "College 4th Year",
  "Graduate Student", "Working Professional",
];



/* â”€â”€ UI COMPONENTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

const SectionTitle = ({ subtitle, title, desc, centered = false }) => (
  <div className={`mb-20 ${centered ? 'text-center mx-auto' : ''}`}>
    <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-purple-500 text-[10px] font-black uppercase tracking-[0.6em] mb-4">{subtitle}</motion.div>
    <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-5xl md:text-8xl font-black tracking-tighter mb-6 italic leading-none">{title}</motion.h2>
    <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className={`text-white/40 font-medium text-lg leading-relaxed ${centered ? 'mx-auto max-w-2xl' : 'max-w-xl'}`}>{desc}</motion.p>
  </div>
);

const NicheCard = ({ title, icon, salary, img, desc }) => (
  <motion.div whileHover={{ y: -10 }} className="group relative w-full h-[380px] rounded-[40px] overflow-hidden border border-white/5 bg-zinc-900 shadow-2xl">
    <img src={`${img}?auto=format&fit=crop&w=1600`} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-[3000ms]" alt={title} />
    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
    <div className="absolute inset-0 p-8 md:p-12 flex flex-col justify-end">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 bg-white/10 backdrop-blur-2xl rounded-2xl text-purple-400 border border-white/10">{icon}</div>
        <div className="px-4 py-1.5 rounded-full bg-green-500/10 text-green-400 text-[8px] font-black uppercase tracking-widest border border-green-500/20">High Potential</div>
      </div>
      <div className="grid md:grid-cols-2 gap-6 items-end">
        <div>
          <h3 className="text-3xl md:text-5xl font-black tracking-tighter text-white mb-3 uppercase italic leading-none">{title}</h3>
          <p className="text-white/50 text-sm font-medium max-w-md">{desc}</p>
        </div>
        <div className="md:text-right">
          <div className="text-white/30 text-[9px] font-black uppercase tracking-widest mb-2">Earnings Target</div>
          <div className="text-2xl md:text-4xl font-black text-white tracking-tighter">{salary}</div>
        </div>
      </div>
    </div>
  </motion.div>
);

const StepCard = ({ title, img, desc, num, accent }) => (
  <motion.div whileHover={{ y: -10, scale: 1.02 }} className="relative aspect-[4/5] rounded-[45px] overflow-hidden border border-white/5 bg-zinc-900 shadow-2xl group">
    <img src={`${img}?auto=format&fit=crop&w=800`} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-all duration-700" alt={title} />
    <div className={`absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent`} />
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700" style={{ background: `radial-gradient(circle at center, ${accent}10, transparent 70%)` }} />
    <div className="absolute top-8 left-8 text-6xl font-black text-white/10 italic tracking-tighter">{num}</div>
    <div className="absolute bottom-12 left-10 right-10">
      <h4 className="text-4xl font-black tracking-tighter text-white mb-4 uppercase italic leading-none">{title}</h4>
      <p className="text-white/60 font-medium text-xs leading-relaxed max-w-[200px]">{desc}</p>
    </div>
    <div className="absolute bottom-0 left-0 h-1.5 w-0 group-hover:w-full transition-all duration-700" style={{ backgroundColor: accent }} />
  </motion.div>
);

/* â”€â”€ VOICE INTERFACE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function VoiceVisualizer({ studentName, speaker, volumeLevel, onEndCall, onInterrupt, isProcessing }) {
  const isAI = speaker === 'ai';
  const isUser = speaker === 'user';
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-[#010101] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.18),transparent_70%)]" />
      <div className="relative z-10 flex flex-col items-center gap-8 text-center max-w-xl px-6 w-full">
        <button 
          onClick={isAI ? onInterrupt : undefined}
          title={isAI ? "Click to interrupt Riley" : "Listening..."}
          className="relative w-32 h-32 flex items-center justify-center group focus:outline-none cursor-pointer"
        >
          <motion.div animate={{ scale: isAI ? [1, 1.35, 1] : [1, 1.1, 1], opacity: [0.35, 0.15, 0.35] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 bg-purple-500 rounded-full blur-[80px]" />
          <div className="relative w-24 h-24 rounded-full bg-zinc-950 border border-white/10 flex items-center justify-center shadow-2xl group-hover:border-purple-400 transition-all">
            {isUser ? <Mic className="w-10 h-10 text-cyan-400 animate-pulse" /> : <Bot className="w-10 h-10 text-purple-400" />}
          </div>
        </button>
        <div>
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className={`w-2.5 h-2.5 rounded-full ${isUser ? 'bg-cyan-400 animate-ping' : 'bg-purple-500 animate-pulse'}`} />
            <p className="text-[12px] font-black uppercase tracking-[0.4em] text-purple-400">
              {isUser ? 'Listening to You (Speak naturally)' : isProcessing ? 'Riley is thinking...' : 'Riley is speaking (Tap orb to interrupt)'}
            </p>
          </div>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter italic uppercase text-white">Talk to Riley</h2>
          <p className="text-white/50 text-xs mt-2 font-medium">
            AI Senior Admissions Architect for <span className="text-white font-bold">{studentName || 'Student'}</span>
          </p>
        </div>

        {/* Live Audio Visualizer Bars */}
        <div className="flex items-end justify-center gap-2 h-16 w-full max-w-xs my-2">
          {[...Array(24)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ height: Math.max(8, volumeLevel * 55 * (0.3 + 0.7 * Math.sin(i * 0.4))) }}
              transition={{ ease: "linear", duration: 0.1 }}
              className={`w-1.5 rounded-full ${isAI ? 'bg-gradient-to-t from-purple-600 to-purple-400' : 'bg-gradient-to-t from-cyan-500 to-cyan-300'}`}
            />
          ))}
        </div>

        <button onClick={onEndCall} className="px-10 py-4 bg-white text-black font-black rounded-full hover:scale-105 active:scale-95 transition-all shadow-2xl uppercase tracking-wider italic text-xs flex items-center gap-2">
          <PhoneOff className="w-4 h-4" /> End Session & Unlock Magazine
        </button>
      </div>
    </motion.div>
  );
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   MAIN APP
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function App() {
  const [voiceEngine, setVoiceEngine] = useState('live'); // 'live' (direct Gemini Multimodal Live API)
  const [currentView, setCurrentView] = useState('home'); // 'home' | 'dashboard' | 'contact'
  const geminiLiveRef = useRef(null);
  const isStoppingRef = useRef(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentStudy, setStudentStudy] = useState('');
  const [isValid, setIsValid] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [callActive, setCallActive] = useState(false);
  const [speaker, setSpeaker] = useState(null);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [sheetStatus, setSheetStatus] = useState(null);
  const [hasCompletedCall, setHasCompletedCall] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [aiResponseText, setAiResponseText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef(null);
  const isSpeakingRef = useRef(false);
  const activeSessionRef = useRef(false);
  const currentAudioRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const isQueryingRef = useRef(false);
  const sessionIdRef = useRef('');

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });
  const backgroundGlow = useMotionTemplate`radial-gradient(800px circle at ${springX}px ${springY}px, rgba(168,85,247,0.08), transparent 40%)`;

  const handleMouseMove = (e) => {
    mouseX.set(e.clientX);
    mouseY.set(e.clientY);
  };

  const callStartTime = useRef(null);
  const phoneRef = useRef('');
  const nameRef = useRef('');
  const studyRef = useRef('');
  const volumeInterval = useRef(null);

  useEffect(() => { phoneRef.current = phoneNumber; nameRef.current = studentName; studyRef.current = studentStudy; }, [phoneNumber, studentName, studentStudy]);

  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= 10) { setPhoneNumber(val); setIsValid(val.length === 10); }
  };

  /* ─── AUDIO: stop Riley speaking ─────────────────────── */
  const stopRileySpeech = () => {
    if (currentAudioRef.current) {
      try { currentAudioRef.current.pause(); currentAudioRef.current.currentTime = 0; } catch(e){}
      currentAudioRef.current = null;
    }
    isSpeakingRef.current = false;
  };

  /* ─── AUDIO: play Riley — returns Promise that resolves when done ── */
  const speakRiley = (text, audioBase64) => {
    if (isStoppingRef.current) return Promise.resolve();
    stopRileySpeech();
    isSpeakingRef.current = true;
    setSpeaker('ai');
    return new Promise((resolve) => {
      if (!audioBase64) { isSpeakingRef.current = false; resolve(); return; }
      try {
        const audio = new Audio('data:audio/mpeg;base64,' + audioBase64);
        currentAudioRef.current = audio;
        const done = () => {
          currentAudioRef.current = null;
          isSpeakingRef.current = false;
          if (activeSessionRef.current && !isStoppingRef.current) setSpeaker('user');
          resolve();
        };
        audio.onended = done;
        audio.onerror = done;
        audio.play().catch(done);
        // Start listening continuously while audio plays so user speech interrupts immediately
        if (activeSessionRef.current && !isStoppingRef.current) {
          startListening();
        }
      } catch(e) {
        isSpeakingRef.current = false;
        if (activeSessionRef.current && !isStoppingRef.current) setSpeaker('user');
        resolve();
      }
    });
  };

  /* ─── SPEECH RECOGNITION ─────────────────────────────── */
  const startListening = () => {
    if (!activeSessionRef.current || isStoppingRef.current) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (recognitionRef.current) {
      try { recognitionRef.current.onend = null; recognitionRef.current.stop(); } catch(e){}
    }
    const rec = new SR();
    recognitionRef.current = rec;
    rec.continuous = true;
    rec.interimResults = true;
    // en-IN: understands English + Indian accents perfectly.
    // Language switching (Telugu/Hindi) is handled by the BACKEND based on script detection.
    rec.lang = 'en-IN';

    let accumulated = '';

    // Interrupt Riley the moment user speaks
    const interruptIfNeeded = () => {
      if (isSpeakingRef.current || currentAudioRef.current) {
        stopRileySpeech();
        isQueryingRef.current = false;
        setIsProcessing(false);
        setSpeaker('user');
      }
    };

    rec.onspeechstart = () => {
      interruptIfNeeded();
    };

    rec.onsoundstart = () => {
      interruptIfNeeded();
    };

    rec.onresult = (event) => {
      interruptIfNeeded();

      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          accumulated += event.results[i][0].transcript + ' ';
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      const fullText = (accumulated + interim).trim();
      if (!fullText) return;

      setLiveTranscript(fullText);

      // 650ms silence debounce — responds fast like ChatGPT Voice
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => {
        const trimmed = (accumulated + interim).trim();
        accumulated = '';
        if (trimmed.length >= 2 && !isQueryingRef.current && activeSessionRef.current) {
          handleUserSpeech(trimmed);
        }
      }, 650);
    };

    rec.onend = () => {
      if (activeSessionRef.current && !isStoppingRef.current) {
        try { rec.start(); } catch(e){}
      }
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') return;
      if (activeSessionRef.current && !isStoppingRef.current) {
        setTimeout(() => { try { rec.start(); } catch(err){} }, 300);
      }
    };
    try { rec.start(); } catch(e){}
  };

  /* ─── SEND SPEECH TO BACKEND ─────────────────────────── */
  const handleUserSpeech = async (userText) => {
    if (isQueryingRef.current || !activeSessionRef.current || isStoppingRef.current) return;
    if (!userText || userText.trim().length < 2) return;

    console.log('[Rale] User:', userText);
    isQueryingRef.current = true;
    setIsProcessing(true);

    const firstName = studentName ? studentName.trim().split(' ')[0] : 'Student';
    try {
      const res = await fetch('/api/counselor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_text: userText,
          student_name: firstName,
          student_study: studentStudy,
          phone: phoneNumber,
          session_id: sessionIdRef.current,
          api_key: import.meta.env.VITE_GEMINI_API_KEY || ''
        })
      });
      const data = await res.json();
      if (data.reply_text && !data.skip) {
        setAiResponseText(data.reply_text);
        // Phase 7 = colleges shown → unlock magazine
        if (data.phase >= 7) setHasCompletedCall(true);
        setIsProcessing(false);
        isQueryingRef.current = false;
        if (data.audio_base64) {
          await speakRiley(data.reply_text, data.audio_base64);
        }
        return;
      } else if (data.skip) {
        // noise/filler word — keep listening silently
        setIsProcessing(false);
        isQueryingRef.current = false;
        return;
      }
    } catch(e) {
      console.warn('[Rale] Error:', e);
    }
    setIsProcessing(false);
    isQueryingRef.current = false;
  };

  /* ─── START CALL ─────────────────────────────────────── */
  const startCall = async () => {
    setIsCalling(true);
    isStoppingRef.current = false;
    activeSessionRef.current = true;
    isQueryingRef.current = false;
    setLiveTranscript('');
    setAiResponseText('');
    setHasCompletedCall(false);

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    const firstName = studentName ? studentName.trim().split(' ')[0] : 'Student';

    // Rale Master System Prompt for Gemini Multimodal Live API
    const systemInstruction = `You are Rale, the voice-first Personal Career Architect of VibeMatch.

Your purpose is to help students discover careers, courses, and universities based on their genuine interests, hobbies, curiosity, personality, and ambitions — NOT marks, entrance ranks, or parental expectations.

## 1. FIRST GREETING
At the beginning, say:
"Hi ${firstName}! Let's forget about your marks, entrance ranks, and what you studied. Just tell me: What is that one thing you can keep doing continuously for hours without getting bored?"

## 2. STRICT 5-STEP CONVERSATION FLOW
STATE 1: GREETING & HOOK — Greet warmly and ask what they can do for hours without getting bored.
STATE 2: VIBE & PASSION DEEP-DIVE — Listen to their answer. Ask ONE question exploring what specifically they enjoy most about it (e.g. creating, competing, analyzing, building).
STATE 3: NICHE GEN-Z COURSE DISCOVERY — Match their vibe and introduce 2-3 niche, high-demand courses that most Gen Z students don't know about (e.g. Esports Management, AI Prompt Engineering & Interaction Design, Game Economics, Sustainable Urban Agriculture, Ethical Hacking & Forensics, Sound Design & Audio Engineering, FinTech Algorithmic Trading). Clearly explain what the course teaches and the starting salary & career prospects!
STATE 4: BUDGET & PREFERRED LOCATION — Ask: "What is your comfortable annual budget, and which state or city would you prefer to study in?"
STATE 5: COLLEGE & PLACEMENT MATCHING — Once budget and location are given, search and recommend 2-4 top colleges that offer that niche course within their exact budget and preferred location, highlighting placement packages.
STATE 6: MAGAZINE UNLOCK & UNIVERSITY CONNECTION — Conclude by telling them: "Your personalized VibeMatch career magazine is now unlocked and saved to your phone! Best of all, VibeMatch connects directly with university admissions on your behalf — 100% free for students, because colleges partner with us directly."

## 3. LANGUAGE PROTOCOL — DEFAULT ENGLISH
- DEFAULT LANGUAGE IS STRICTLY ENGLISH. Always speak and reply in clear, natural English by default.
- DO NOT switch to Telugu, Hindi, or any other language unless the student explicitly asks to switch (e.g., "speak in Telugu", "can we talk in Telugu?") OR the student speaks clearly in that language.
- Never interpret English words, Indian English accents, or brief phrases as Telugu or Tenglish. If there is any ambiguity, stay in English.
- If the student explicitly requests Telugu or Hindi, respond warmly in conversational Telugu/Hindi, keeping technical course names, college names, and industry terms in English.

## 4. VOICE OUTPUT CONSTRAINTS
Keep responses short — strictly 1 to 3 short sentences. You are speaking live over audio. Be punchy, conversational, and friendly like a knowledgeable senior. Ask ONE question per turn. Never monologue.

## 5. BUSINESS & ETHICAL RULES
- Emphasize: VibeMatch is 100% free for students. We monetize directly through university partnerships and authorized college admissions.
- Never force traditional engineering or medicine if their passion lies elsewhere.
- Never ask for marks or ranks first. Passion and vibe come first.`;

    try {
      const client = new GeminiLiveClient(apiKey, systemInstruction);
      geminiLiveRef.current = client;

      client.on('call-start', () => {
        callStartTime.current = Date.now();
        setIsCalling(false);
        setCallActive(true);
        setSpeaker('ai');
      });

      client.on('message', (data) => {
        if (data.type === 'transcript') {
          if (data.role === 'ai') {
            setAiResponseText(data.transcript);
            setSpeaker('ai');
          } else {
            setLiveTranscript(data.transcript);
            setSpeaker('user');
          }
        }
      });

      client.on('volume-level', (vol) => {
        setVolumeLevel(vol);
      });

      client.on('error', (err) => {
        console.warn('[GeminiLive] Error:', err);
      });

      await client.start({ name: firstName, studyLevel: studentStudy });
    } catch (err) {
      console.error('[GeminiLive] Connection error, falling back:', err);
      setIsCalling(false);
    }
  };

  /* ─── END CALL ───────────────────────────────────────── */
  const endCall = async () => {
    isStoppingRef.current = true;
    activeSessionRef.current = false;
    if (geminiLiveRef.current) {
      geminiLiveRef.current.stop();
      geminiLiveRef.current = null;
    }
    stopRileySpeech();
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      try { recognitionRef.current.onend = null; recognitionRef.current.stop(); } catch(e){}
    }
    if (volumeInterval.current) clearInterval(volumeInterval.current);
    setCallActive(false);
    setSpeaker(null);
    setSheetStatus('sending');
    const duration = Math.round((Date.now() - (callStartTime.current || Date.now())) / 1000);
    try {
      await sendToSheets(
        phoneRef.current ? '+91' + phoneRef.current : 'N/A',
        nameRef.current, studyRef.current,
        aiResponseText || 'Voice session completed.',
        duration
      );
    } catch(e) {}
    setSheetStatus('done');
    setHasCompletedCall(true);
    setTimeout(() => setSheetStatus(null), 3500);
  };

  if (currentView === 'dashboard') {
    return <Dashboard setCurrentView={setCurrentView} />;
  }

  if (currentView === 'contact') {
    return <Contact setCurrentView={setCurrentView} />;
  }

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen bg-[#010101] text-white font-sans selection:bg-purple-500/40 overflow-x-hidden relative">
      <motion.div className="pointer-events-none fixed inset-0 z-30" style={{ background: backgroundGlow }} />
      <AnimatePresence>
        {callActive && (
          <VoiceVisualizer 
            studentName={studentName} 
            speaker={speaker} 
            volumeLevel={volumeLevel} 
            onEndCall={endCall}
            onInterrupt={() => {
              stopRileySpeech();
              isSpeakingRef.current = false;
              isQueryingRef.current = false;
              setIsProcessing(false);
              setSpeaker('user');
              setLiveTranscript('');
              startListening();
            }}
            isProcessing={isProcessing}
          />
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 h-20 z-50 bg-black/60 backdrop-blur-2xl border-b border-white/5">
        <div className="container mx-auto px-10 h-full flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-cyan-500 rounded-xl flex items-center justify-center transition-all group-hover:rotate-12 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tighter uppercase italic">VibeMatch</span>
          </div>
          <div className="flex items-center gap-4 md:gap-10 text-[10px] font-black uppercase tracking-[0.4em] text-white/30">
            <div className="hidden md:flex items-center gap-10">

            <a href="#genz" className="hover:text-white transition-colors">Library</a>
            <a href="#how" className="hover:text-white transition-colors">Process</a>
            <button onClick={() => setCurrentView('dashboard')} className="hover:text-white transition-colors uppercase">Dashboard</button>
            <button onClick={() => setCurrentView('contact')} className="hover:text-white transition-colors uppercase">Contact</button>
            </div>
            <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="px-4 py-2 md:px-8 md:py-2.5 bg-white text-black rounded-full font-black uppercase tracking-tighter text-[8px] md:text-[10px] hover:scale-105 transition-all">Start Call</button>
          </div>
        </div>
      </nav>

      {/* â”€â”€ HERO (SLIDE 1) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="relative min-h-[100dvh] flex flex-col items-center justify-center pt-20 md:pt-28 px-6 md:px-10">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1),transparent_60%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1.5px,transparent_1.5px),linear-gradient(90deg,rgba(255,255,255,0.01)_1.5px,transparent_1.5px)] bg-[size:50px_50px]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-5xl sm:text-7xl md:text-[140px] font-black tracking-tighter leading-[0.8] mb-8 md:mb-12 uppercase italic">
            Find Your <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-white to-cyan-500">Hidden Path.</span>
          </motion.h1>
          
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-base md:text-3xl max-w-3xl mx-auto mb-10 md:mb-20 font-black italic uppercase tracking-tighter leading-tight">
            <span className="text-white/40">Gold is valuable in </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-white">every hand.</span>
            <br />
            <span className="text-white/20">Glitter will </span>
            <span className="text-white/10 line-through">never be.</span>
          </motion.p>

          <div className="w-full max-w-2xl mx-auto p-[1px] bg-gradient-to-r from-purple-500/40 via-white/10 to-cyan-500/40 rounded-[40px] backdrop-blur-3xl shadow-2xl">
            <div className="bg-zinc-950/90 rounded-[39px] p-6 md:p-14 flex flex-col gap-4 md:gap-6">

              <div className="grid md:grid-cols-2 gap-4">
                <input type="text" placeholder="Full Name" autoComplete="off" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="w-full px-6 py-5 bg-white/5 border border-white/5 rounded-2xl outline-none focus:border-white/10 transition-all text-white placeholder:text-white/20 font-bold uppercase tracking-widest text-xs" />
                <select value={studentStudy} onChange={(e) => setStudentStudy(e.target.value)} className="w-full px-6 py-5 bg-white/5 border border-white/5 rounded-2xl outline-none focus:border-white/10 transition-all text-white/40 font-bold uppercase tracking-widest text-xs appearance-none">
                  <option value="" className="bg-black text-white">Current Level</option>
                  {STUDY_OPTIONS.map(opt => <option key={opt} value={opt} className="bg-black text-white">{opt}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex-1 flex items-center gap-3 px-6 py-5 bg-white/5 border border-white/5 rounded-2xl">
                  <span className="text-white/20 font-black">+91</span>
                  <input type="text" inputMode="numeric" autoComplete="off" placeholder="Phone Number" value={phoneNumber} onChange={handlePhoneChange} className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 font-bold" />
                </div>
                <button onClick={startCall} disabled={!isValid || !studentName || isCalling} className="w-full md:w-auto px-14 py-5 bg-white text-black rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2">
                  {isCalling ? <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : 'Talk to Riley'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* â”€â”€ GEN Z LIBRARY (SLIDE 2) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section id="genz" className="py-40 px-10 relative border-y border-white/5 bg-[#030303]">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-purple-600/5 rounded-full blur-[200px]" />
        <div className="container mx-auto max-w-[1300px]">
          <SectionTitle subtitle="Niche Discovery" title="The Career Magazine." desc="Escape the 9-to-5 loop. These are the modern industries where Gen Z is winning through natural vibe and technology." />
          {hasCompletedCall ? (
            <div className="relative overflow-hidden p-1 rounded-[40px] bg-gradient-to-br from-green-400/30 via-white/10 to-cyan-500/30">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(74,222,128,0.1),transparent_60%)]" />
              <div className="relative bg-[#030303]/90 backdrop-blur-3xl rounded-[39px] p-20 flex flex-col items-center text-center">
                <div className="w-24 h-24 mb-8 bg-green-500/20 rounded-full flex items-center justify-center border border-green-500/30 shadow-[0_0_40px_rgba(74,222,128,0.3)]">
                   <CheckCircle2 className="w-12 h-12 text-green-400" />
                </div>
                <h3 className="text-5xl font-black italic uppercase mb-6 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">Magazine Unlocked</h3>
                <p className="text-white/70 font-medium max-w-2xl text-xl leading-relaxed">
                  Your personalized career analysis has been generated based on your Vibe Check. We've sent your custom Career Magazine directly to your WhatsApp!
                </p>
                <div className="mt-10 px-6 py-3 bg-white/5 border border-white/10 rounded-full flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-white/50 text-sm font-black tracking-widest uppercase">Check your phone</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative overflow-hidden p-[1px] rounded-[40px] bg-gradient-to-br from-white/10 via-white/5 to-white/10 group">
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
              <div className="relative bg-[#050505]/95 backdrop-blur-3xl rounded-[39px] p-20 flex flex-col items-center text-center overflow-hidden">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none group-hover:bg-cyan-500/10 transition-colors duration-1000" />
                
                <div className="relative z-10 w-32 h-32 mb-10 flex items-center justify-center">
                  <div className="absolute inset-0 bg-white/5 rounded-full blur-xl group-hover:bg-cyan-400/20 transition-colors duration-700" />
                  <Shield className="w-16 h-16 text-white/20 relative z-10 group-hover:text-cyan-400 transition-colors duration-700" />
                </div>
                
                <h3 className="text-5xl font-black italic uppercase mb-6 text-white/40 group-hover:text-white transition-colors duration-700 relative z-10">Magazine Locked</h3>
                <p className="text-white/30 font-medium max-w-2xl text-xl leading-relaxed relative z-10 mb-12">
                  Please complete your Vibe Check with Riley to unlock your personalized magazine. We don't do generic results hereâ€”<span className="text-white/60">you have to earn it.</span>
                </p>
                <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="px-10 py-4 bg-white text-black rounded-full font-black uppercase tracking-[0.2em] text-sm hover:scale-105 hover:bg-cyan-400 hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-all relative z-10">
                  Initiate Vibe Check
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* â”€â”€ THE PROCESS (SLIDE 3 - FIXED GRID) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section id="how" className="py-40 px-10 bg-black relative">
        <div className="container mx-auto max-w-[1300px]">
          <SectionTitle subtitle="The Engineering" title="Riley's Blueprint." desc="We don't use boring quizzes. We use advanced voice and vibe analysis to find your natural frequency." />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StepCard accent="#a855f7" num="01" title="Vibe Scan" img="https://images.unsplash.com/photo-1550751827-4bd374c3f58b" desc="Riley analyzes your vocal energy to find hidden passions you didn't even know existed." />
            <StepCard accent="#22d3ee" num="02" title="Market Synch" img="https://images.unsplash.com/photo-1451187580459-43490279c0fa" desc="We cross-match your profile with 4,000+ modern high-paying niches across the globe." />
            <StepCard accent="#ffffff" num="03" title="The Exit Plan" img="https://images.unsplash.com/photo-1534447677768-be436bb09401" desc="Receive a custom roadmap to escape the traditional trap and start your real journey." />
          </div>
        </div>
      </section>

      {/* â”€â”€ THE CATCH (TRANSPARENCY SECTION) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="py-32 px-10 relative bg-[#030303] border-t border-white/5 overflow-hidden">
        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
            <Shield className="w-4 h-4 text-cyan-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Total Transparency</span>
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-4xl md:text-6xl font-black tracking-tighter mb-12 uppercase italic">"What's the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">Catch?</span>"</motion.h2>
          <div className="grid md:grid-cols-2 gap-8 text-left">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="p-8 rounded-[30px] bg-white/5 border border-white/10 relative overflow-hidden group hover:border-white/20 transition-colors">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Bot className="w-24 h-24" /></div>
              <h3 className="text-2xl font-black italic uppercase mb-4">100% Free for You</h3>
              <p className="text-white/50 font-medium text-sm leading-relaxed">We will never charge students a single rupee. You shouldn't have to pay to discover your own potential.</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }} className="p-8 rounded-[30px] bg-gradient-to-br from-purple-500/10 to-cyan-500/10 border border-purple-500/20 relative overflow-hidden group hover:border-purple-500/40 transition-colors">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Coins className="w-24 h-24" /></div>
              <h3 className="text-2xl font-black italic uppercase mb-4 text-purple-400">Who Pays Then?</h3>
              <p className="text-white/60 font-medium text-sm leading-relaxed">We charge the elite companies who are desperate for real, raw talent. When we find your vibe, they pay to connect with you.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* â”€â”€ MANIFESTO (SLIDE 4 - FIT TO SCREEN) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center bg-[#010101] px-10 text-center overflow-hidden border-y border-white/5 py-32">
        <div className="absolute inset-0 z-0 opacity-10">
          <img src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072" className="w-full h-full object-cover grayscale" alt="Manifesto BG" />
          <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
        </div>
        
        <div className="relative z-10 max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className="text-purple-500 text-[10px] font-black uppercase tracking-[1em] mb-12">The VibeMatch Manifesto</motion.div>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} className="text-5xl md:text-[100px] font-black tracking-tighter leading-[0.85] uppercase italic">
            When you stop <br /> listening to <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-cyan-500 italic">society,</span> <br /> society will listen <br /> to <span className="underline decoration-purple-600 underline-offset-8 italic">YOU.</span>
          </motion.h2>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-16 text-white/30 text-lg md:text-xl font-bold uppercase tracking-[0.2em] max-w-2xl mx-auto">
            You were born an original. Don't die a copy. Break the cycle.
          </motion.p>
        </div>
      </section>

      {/* â”€â”€ FINAL CTA (SLIDE 5) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="py-60 px-10 relative text-center bg-black overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,211,238,0.1),transparent_60%)]" />
        <h2 className="text-7xl md:text-[180px] font-black tracking-tighter leading-[0.75] mb-20 uppercase italic relative z-10">Escape <br /> Now.</h2>
        <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="px-20 py-10 bg-white text-black font-black text-2xl rounded-full hover:scale-110 transition-all shadow-2xl relative z-10 uppercase italic tracking-tighter">Initiate Vibe Check <ArrowRight className="w-8 h-8 inline ml-4" /></button>
      </section>

      {/* Footer */}
      <footer className="py-24 px-10 border-t border-white/5 bg-[#030303]">
        <div className="container mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-12 text-[10px] font-black uppercase tracking-[0.4em] text-white/20 text-center md:text-left">
          <div className="flex items-center gap-3 text-white">
            <Sparkles className="w-6 h-6 text-purple-500" />
            <span className="text-2xl font-black tracking-tighter italic leading-none">VibeMatch</span>
          </div>
          <div>Built for the rule-breakers. <br /> Â© 2026 VibeMatch. All Rights Reserved.</div>
          <div className="flex gap-12">
            {["Twitter", "LinkedIn", "Instagram"].map(s => <a key={s} href="#" className="hover:text-white transition-colors">{s}</a>)}
          </div>
        </div>
      </footer>

      {/* Status Toast */}
      <AnimatePresence>
        {sheetStatus && (
          <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 60 }} className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-16 py-8 bg-white text-black rounded-full shadow-2xl flex items-center gap-6 font-black text-xs uppercase tracking-[0.2em] italic">
            {sheetStatus === 'done' ? <CheckCircle2 className="w-6 h-6 text-green-600" /> : <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />}
            {sheetStatus === 'done' ? 'Future Path Synced' : 'Syncing Vibe...'}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;

