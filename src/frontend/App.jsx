import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useMotionTemplate } from 'framer-motion';
import { CheckCircle2, Sparkles, Star, PhoneOff, Mic, Bot, ArrowRight, Shield, Zap, Globe, MessageSquare, BrainCircuit, Rocket, Target, Gamepad2, TrendingUp, Video, Coins, Eye, Cpu, Network } from 'lucide-react';
import Dashboard from './Dashboard';
import Contact from './Contact';
import { sendToSheets } from '../services/googleSheets';
import { Room, RoomEvent } from 'livekit-client';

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



/* ── UI COMPONENTS ────────────────────────────────── */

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

/* ── VOICE INTERFACE ───────────────────────────────── */
function VoiceVisualizer({ studentName, speaker, volumeLevel, onEndCall, onInterrupt, transcript, aiResponse, isProcessing }) {
  const isAI = speaker === 'ai';
  const isUser = speaker === 'user';
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-[#010101] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.18),transparent_70%)]" />
      <div className="relative z-10 flex flex-col items-center gap-6 text-center max-w-xl px-6 w-full">
        <button 
          onClick={isAI ? onInterrupt : undefined}
          title={isAI ? "Click to interrupt Riley" : "Listening..."}
          className="relative w-28 h-28 flex items-center justify-center group focus:outline-none"
        >
          <motion.div animate={{ scale: isAI ? [1, 1.35, 1] : [1, 1.1, 1], opacity: [0.35, 0.15, 0.35] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 bg-purple-500 rounded-full blur-[80px]" />
          <div className="relative w-20 h-20 rounded-full bg-zinc-950 border border-white/10 flex items-center justify-center shadow-2xl group-hover:border-purple-400 transition-all cursor-pointer">
            {isUser ? <Mic className="w-9 h-9 text-cyan-400 animate-pulse" /> : <Bot className="w-9 h-9 text-purple-400" />}
          </div>
        </button>
        <div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isUser ? 'bg-cyan-400 animate-ping' : 'bg-purple-500 animate-pulse'}`} />
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-purple-400">
              {isUser ? 'Listening to You (Speak your answer)' : isProcessing ? 'Riley is thinking...' : 'Riley is speaking (Tap orb to interrupt)'}
            </p>
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter italic uppercase text-white">Talk to Riley</h2>
          <p className="text-white/50 text-xs mt-1 font-medium">
            AI Career Advisor for <span className="text-white font-bold">{studentName || 'Student'}</span> • Multilingual Voice
          </p>
        </div>

        {/* Live Audio Visualizer Bars */}
        <div className="flex items-end justify-center gap-1.5 h-14 w-full max-w-xs">
          {[...Array(24)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ height: Math.max(8, volumeLevel * 50 * (0.3 + 0.7 * Math.sin(i * 0.4))) }}
              transition={{ ease: "linear", duration: 0.1 }}
              className={`w-1 rounded-full ${isAI ? 'bg-gradient-to-t from-purple-600 to-purple-400' : 'bg-gradient-to-t from-cyan-500 to-cyan-300'}`}
            />
          ))}
        </div>

        {/* Live Conversation Transcript Box */}
        <div className="w-full bg-zinc-950/90 border border-white/10 rounded-2xl p-5 text-left text-xs max-h-40 overflow-y-auto space-y-2.5 backdrop-blur-xl shadow-2xl">
          {transcript && (
            <div className="text-cyan-300">
              <span className="font-bold text-cyan-400 uppercase tracking-wider text-[10px]">You: </span>
              {transcript}
            </div>
          )}
          {aiResponse && (
            <div className="text-white/95 leading-relaxed font-medium">
              <span className="font-bold text-purple-400 uppercase tracking-wider text-[10px]">Riley: </span>
              {aiResponse}
            </div>
          )}
          {!transcript && !aiResponse && (
            <div className="text-white/40 italic text-center py-2">
              Speak naturally in Telugu, Hindi, English, or your mother tongue. Ask doubts or share your goals anytime!
            </div>
          )}
        </div>

        <button onClick={onEndCall} className="px-10 py-3.5 bg-white text-black font-black rounded-full hover:scale-105 active:scale-95 transition-all shadow-2xl uppercase tracking-wider italic text-xs flex items-center gap-2">
          <PhoneOff className="w-4 h-4" /> End Session & Unlock Magazine
        </button>
      </div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════════════════ */
function App() {
  const [currentView, setCurrentView] = useState('home');
  const roomRef = useRef(null);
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
  const [selectedLang, setSelectedLang] = useState('te-IN');
  const recognitionRef = useRef(null);
  const isSpeakingRef = useRef(false);
  const activeSessionRef = useRef(false);
  const currentAudioRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const isQueryingRef = useRef(false);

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

  const getSmartMultilingualReply = (userText, firstName) => {
    const lower = userText.toLowerCase();
    // 1. Greetings
    if (lower.includes('hello') || lower.includes('hi') || lower.includes('హలో') || lower.includes('హాయ్') || lower.includes('నమస్తే')) {
      return `నమస్తే ${firstName} గారు! నేను మీ పర్సనల్ AI కెరీర్ గైడ్ రాలీని. చదువు సంగతి కాసేపు పక్కన పెడితే... మీ ఖాళీ సమయంలో మీకు ఏ హాబీస్ అంటే ఇష్టం? గేమింగ్, రీల్స్/వీడియో ఎడిటింగ్, లేదా కొత్త టెక్నాలజీలు ఎక్స్‌ప్లోర్ చేయడమా?`;
    }
    // 2. Gaming / Video
    if (lower.includes('game') || lower.includes('gaming') || lower.includes('వీడియో') || lower.includes('గేమింగ్')) {
      return `చాలా అద్భుతం ${firstName}! గేమింగ్ అంటే చాలామంది కేవలం టైమ్‌పాస్ అనుకుంటారు. కానీ గేమింగ్ మైండ్‌సెట్ ఉన్నవారికి Game Development, Unreal Engine 3D Design, మరియు Game Logic Programming లో నెలకు లక్షల్లో ప్యాకేజీలు ఉంటాయి! మీకు గేమ్స్ ఆడటం మాత్రమే ఇష్టమా లేక గేమ్స్ ఎలా కోడ్ చేస్తారో తెలుసుకోవాలనుందా?`;
    }
    // 3. Creative / Art
    if (lower.includes('art') || lower.includes('design') || lower.includes('editing') || lower.includes('డిజైన్')) {
      return `క్రియేటివిటీ అనేది ఒక సూపర్ పవర్ ${firstName}! మీ విజువల్ ఆర్ట్ మరియు ఎడిటింగ్ నైపుణ్యాలకు UI/UX డిజైన్, మోషన్ గ్రాఫిక్స్, మరియు AI మీడియాలో విపరీతమైన డిమాండ్ ఉంది. ఇందులో పెద్దగా మ్యాథ్స్ అవసరం లేకుండానే హై-శాలరీ సాధించవచ్చు. మీకు మొబైల్ యాప్ డిజైన్స్ చేయడం ఇష్టమా లేక యానిమేషన్ ఇష్టమా?`;
    }
    // 4. Tech / Coding
    if (lower.includes('code') || lower.includes('ai') || lower.includes('software') || lower.includes('కోడింగ్')) {
      return `చాలా మంచి నిర్ణయం ${firstName}! కోడింగ్ పట్ల మీకు సహజమైన ఆసక్తి ఉంటే, AI ప్రాంప్ట్ ఇంజనీరింగ్ మరియు ఫుల్‌స్టాక్ డెవలప్‌మెంట్‌లో గ్లోబల్ అవకాశాలు ఉన్నాయి. మీరు ప్రాక్టికల్ గా చిన్న చిన్న వెబ్‌సైట్స్ లేదా యాప్స్ తయారు చేయడం ప్రారంభించారా?`;
    }
    return `చాలా ఆసక్తికరమైన సమాధానం ${firstName} గారు! మీ ఆసక్తుల ఆధారంగా భవిష్యత్తులో అత్యధిక అవకాశాలు ఉన్న కెరీర్ రోడ్‌మ్యాప్‌ను నేను తయారుచేస్తాను. మీకు టెక్నాలజీ రంగం ఇష్టమా లేక క్రియేటివ్ రంగం ఇష్టమా?`;
  };

  const stopRileySpeech = () => {
    if (currentAudioRef.current) {
      try {
        currentAudioRef.current.pause();
        currentAudioRef.current.currentTime = 0;
      } catch(e){}
      currentAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch(e){}
    }
    isSpeakingRef.current = false;
  };

  const speakRiley = async (text) => {
    if (isStoppingRef.current) return;

    // Immediately stop mic listening while Riley is talking to prevent acoustic feedback
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e){}
    }
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

    stopRileySpeech();
    isSpeakingRef.current = true;
    setSpeaker('ai');

    const onPlaybackComplete = () => {
      currentAudioRef.current = null;
      // 350ms buffer for room reverb to decay before mic opens
      setTimeout(() => {
        isSpeakingRef.current = false;
        if (activeSessionRef.current && !isStoppingRef.current) {
          setSpeaker('user');
          setLiveTranscript('');
          startListening();
        }
      }, 350);
    };

    // Attempt high-quality native neural TTS server first (edge-tts on port 8002)
    let playedNeuralAudio = false;
    try {
      const ttsRes = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (ttsRes.ok) {
        const audioBlob = await ttsRes.blob();
        if (audioBlob.size > 200) {
          const audioUrl = URL.createObjectURL(audioBlob);
          const audio = new Audio(audioUrl);
          currentAudioRef.current = audio;

          audio.onended = onPlaybackComplete;
          audio.onerror = onPlaybackComplete;

          await audio.play();
          playedNeuralAudio = true;
        }
      }
    } catch (err) {
      console.warn("Neural TTS server offline, using browser voice fallback:", err);
    }

    if (playedNeuralAudio) return;

    // Fallback: Browser Web SpeechSynthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      if (/[\u0C00-\u0C7F]/.test(text)) utterance.lang = 'te-IN';
      else if (/[\u0900-\u097F]/.test(text)) utterance.lang = 'hi-IN';
      else if (/[\u0D00-\u0D7F]/.test(text)) utterance.lang = 'ml-IN';
      else utterance.lang = 'en-IN';

      const voices = window.speechSynthesis.getVoices();
      let preferred = voices.find(v => v.lang.startsWith(utterance.lang.slice(0, 2)));
      if (!preferred) {
        preferred = voices.find(v => v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Female'));
      }
      if (preferred) utterance.voice = preferred;

      utterance.rate = 1.0;
      utterance.pitch = 1.05;

      utterance.onend = onPlaybackComplete;
      utterance.onerror = onPlaybackComplete;

      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    if (typeof window === 'undefined') return;
    if (!activeSessionRef.current || isStoppingRef.current || isSpeakingRef.current) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e){}
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = selectedLang || 'te-IN';

    let currentFinal = '';

    recognition.onresult = (event) => {
      // 🌟 ACOUSTIC FEEDBACK PREVENTION: Ignore any mic input if Riley is currently speaking!
      if (isSpeakingRef.current) {
        return;
      }

      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          currentFinal += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      const activeText = (currentFinal + " " + interim).trim();
      if (activeText.length > 0) {
        setLiveTranscript(activeText);

        // 🌟 AUTOMATIC SPEECH COMPLETION TRIGGER
        // When user pauses for 1 second, automatically deliver response!
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          if (activeText.length > 1 && !isQueryingRef.current && !isSpeakingRef.current) {
            currentFinal = '';
            handleUserSpeech(activeText);
          }
        }, 1100);
      }
    };

    recognition.onend = () => {
      if (activeSessionRef.current && !isStoppingRef.current && !isSpeakingRef.current) {
        // Keep listening continuously
        try { recognition.start(); } catch(e){}
      }
    };

    recognition.onerror = (err) => {
      if (activeSessionRef.current && !isStoppingRef.current && !isSpeakingRef.current) {
        setTimeout(() => {
          try { recognition.start(); } catch(e){}
        }, 400);
      }
    };

    try {
      recognition.start();
    } catch(err){}
  };

  const handleUserSpeech = async (userText) => {
    if (isQueryingRef.current || !activeSessionRef.current || isStoppingRef.current) return;
    isQueryingRef.current = true;
    setIsProcessing(true);
    setSpeaker('ai');

    // Immediately stop mic recognition while processing & before speaking
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e){}
    }
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

    const firstName = studentName ? studentName.trim().split(' ')[0] : 'హరీష్';
    let reply = '';
    let playedAudio = false;

    // 1. Query dedicated AI Career Counselor & Neural Voice Engine
    try {
      const res = await fetch('/api/counselor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_text: userText,
          student_name: firstName,
          student_study: studentStudy
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.reply_text) {
          reply = data.reply_text;
          setAiResponseText(reply);
          setIsProcessing(false);

          if (data.audio_base64) {
            stopRileySpeech();
            const audio = new Audio("data:audio/mpeg;base64," + data.audio_base64);
            currentAudioRef.current = audio;
            isSpeakingRef.current = true;
            setSpeaker('ai');

            const onComplete = () => {
              currentAudioRef.current = null;
              setTimeout(() => {
                isSpeakingRef.current = false;
                isQueryingRef.current = false;
                if (activeSessionRef.current && !isStoppingRef.current) {
                  setSpeaker('user');
                  setLiveTranscript('');
                  startListening();
                }
              }, 350);
            };

            audio.onended = onComplete;
            audio.onerror = onComplete;

            await audio.play();
            playedAudio = true;
          }
        }
      }
    } catch (e) {
      console.warn("Counselor service offline, falling back to local heuristic:", e);
    }

    if (!reply) {
      reply = getSmartMultilingualReply(userText, firstName);
      setAiResponseText(reply);
      setIsProcessing(false);
    }

    if (!playedAudio) {
      await speakRiley(reply);
      isQueryingRef.current = false;
    }
  };

  const startCall = async () => {
    setIsCalling(true);
    isStoppingRef.current = false;
    activeSessionRef.current = true;
    isQueryingRef.current = false;
    setLiveTranscript('');
    setAiResponseText('');

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
      }
    } catch (err) {
      console.warn("Mic permission prompt:", err);
    }

    callStartTime.current = Date.now();
    setIsCalling(false);
    setCallActive(true);
    setSpeaker('ai');

    const firstName = studentName ? studentName.trim().split(' ')[0] : 'హరీష్';
    // Natural pro career mentor greeting asking about hobbies first
    const greeting = `నమస్తే ${firstName} గారు! నేను మీ పర్సనల్ AI కెరీర్ గైడ్ రాలీని. చదువు మరియు మార్కుల సంగతి కాసేపు పక్కన పెడితే... మీ ఖాళీ సమయంలో మీకు ఏ హాబీస్ అంటే ఎక్కువ ఇష్టం? ఉదాహరణకు గేమింగ్, వీడియోలు తీయడం, డిజైనింగ్, లేదా కంప్యూటర్స్ తో ప్రయోగాలు చేయడమా?`;
    setAiResponseText(greeting);

    // Start listening immediately for user interruptions/questions
    startListening();

    if (volumeInterval.current) clearInterval(volumeInterval.current);
    volumeInterval.current = setInterval(() => {
      setVolumeLevel(Math.random() * 0.7 + 0.3);
    }, 120);

    setTimeout(() => {
      speakRiley(greeting);
    }, 300);
  };

  const endCall = async () => {
    isStoppingRef.current = true;
    activeSessionRef.current = false;
    stopRileySpeech();

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e){}
    }
    if (volumeInterval.current) clearInterval(volumeInterval.current);

    setCallActive(false);
    setSpeaker(null);
    setSheetStatus('sending');
    const duration = Math.round((Date.now() - (callStartTime.current || Date.now())) / 1000);
    try {
      await sendToSheets(
        phoneRef.current ? `+91${phoneRef.current}` : 'N/A',
        nameRef.current,
        studyRef.current,
        aiResponseText || "Voice session completed.",
        duration
      );
    } catch (e) {
      console.warn("Sheet update skipped:", e);
    }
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
              setSpeaker('user');
              setLiveTranscript('');
              startListening();
            }}
            transcript={liveTranscript}
            aiResponse={aiResponseText}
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

      {/* ── HERO (SLIDE 1) ────────────────────────────────── */}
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

      {/* ── GEN Z LIBRARY (SLIDE 2) ────────────────────────── */}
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
                  Please complete your Vibe Check with Riley to unlock your personalized magazine. We don't do generic results here—<span className="text-white/60">you have to earn it.</span>
                </p>
                <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="px-10 py-4 bg-white text-black rounded-full font-black uppercase tracking-[0.2em] text-sm hover:scale-105 hover:bg-cyan-400 hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-all relative z-10">
                  Initiate Vibe Check
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── THE PROCESS (SLIDE 3 - FIXED GRID) ──────────────── */}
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

      {/* ── THE CATCH (TRANSPARENCY SECTION) ──────────────── */}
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

      {/* ── MANIFESTO (SLIDE 4 - FIT TO SCREEN) ─────────────── */}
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

      {/* ── FINAL CTA (SLIDE 5) ────────────────────────────── */}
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
          <div>Built for the rule-breakers. <br /> © 2026 VibeMatch. All Rights Reserved.</div>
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

