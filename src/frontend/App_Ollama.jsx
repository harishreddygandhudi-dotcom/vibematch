import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useMotionTemplate } from 'framer-motion';
import { CheckCircle2, Sparkles, Star, PhoneOff, Mic, Bot, ArrowRight, Shield, Zap, Globe, MessageSquare, BrainCircuit, Rocket, Target, Gamepad2, TrendingUp, Video, Coins, Eye, Cpu, Network } from 'lucide-react';
import Dashboard from './Dashboard';
import Contact from './Contact';
import { sendToSheets } from '../services/googleSheets';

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
function VoiceVisualizer({ studentName, speaker, volumeLevel, onEndCall }) {
  const isAI = speaker === 'ai';
  const isUser = speaker === 'user';
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-[#010101] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.15),transparent_70%)]" />
      <div className="relative z-10 flex flex-col items-center gap-12 text-center">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <motion.div animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.1, 0.3] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 bg-purple-500 rounded-full blur-[80px]" />
          <div className="relative w-24 h-24 rounded-full bg-zinc-950 border border-white/10 flex items-center justify-center shadow-2xl">
            {isUser ? <Mic className="w-10 h-10 text-cyan-400" /> : <Bot className="w-10 h-10 text-purple-400" />}
          </div>
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-purple-500 mb-4 animate-pulse">Vibe Link Active</p>
          <h2 className="text-6xl font-black tracking-tighter italic uppercase">Talk to Riley</h2>
        </div>
        <div className="flex items-end gap-2 h-20">
          {[...Array(20)].map((_, i) => (
            <motion.div key={i} animate={{ height: 10 + (volumeLevel * 80 * Math.random()) }} className={`w-1 rounded-full ${isAI ? 'bg-purple-500' : 'bg-cyan-400'}`} />
          ))}
        </div>
        <button onClick={onEndCall} className="px-12 py-5 bg-white text-black font-black rounded-full hover:scale-105 transition-all shadow-2xl uppercase tracking-tighter italic text-xs">End Session</button>
      </div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN APP - OLLAMA ONLY (NO GEMINI)
══════════════════════════════════════════════════════════ */
function App() {
  const [currentView, setCurrentView] = useState('home');
  const ollamaClientRef = useRef(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentStudy, setStudentStudy] = useState('');
  const [isValid, setIsValid] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [callActive, setCallActive] = useState(false);
  const [speaker, setSpeaker] = useState(null);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [hasCompletedCall, setHasCompletedCall] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [userInput, setUserInput] = useState('');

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
  const conversationLog = useRef([]);
  const phoneRef = useRef('');
  const nameRef = useRef('');
  const studyRef = useRef('');

  useEffect(() => { 
    phoneRef.current = phoneNumber; 
    nameRef.current = studentName; 
    studyRef.current = studentStudy; 
  }, [phoneNumber, studentName, studentStudy]);

  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= 10) { 
      setPhoneNumber(val); 
      setIsValid(val.length === 10); 
    }
  };

  // ============ OLLAMA CONVERSATION ============
  const startCall = async () => {
    if (!isValid || !studentName || isCalling) return;

    setIsCalling(true);
    callStartTime.current = Date.now();
    conversationLog.current = [];
    setChatMessages([]);

    try {
      // Check if Ollama is running
      const healthCheck = await fetch('http://localhost:11434/api/tags', {
        method: 'GET',
      }).catch(() => null);

      if (!healthCheck || !healthCheck.ok) {
        alert('❌ Ollama is not running!\n\nPlease start Ollama first:\nollama serve');
        setIsCalling(false);
        return;
      }

      setCallActive(true);
      setSpeaker('ai');

      // Initial greeting from Riley
      const initialResponse = `Hey ${studentName}! I'm Riley. So like, what's one thing you absolutely love doing when you have free time? Gaming, music, art, coding? Tell me!`;
      setChatMessages([{ role: 'ai', text: initialResponse }]);
      conversationLog.current.push(`Riley: ${initialResponse}`);
      setSpeaker(null);

      setIsCalling(false);
    } catch (err) {
      console.error('Error:', err);
      alert('Error starting call: ' + err.message);
      setCallActive(false);
      setIsCalling(false);
    }
  };

  const sendMessage = async (e) => {
    e?.preventDefault();
    if (!userInput.trim() || !callActive) return;

    const userText = userInput;
    setUserInput('');

    // Add user message
    setChatMessages(prev => [...prev, { role: 'user', text: userText }]);
    conversationLog.current.push(`Student: ${userText}`);
    setSpeaker('user');

    try {
      // Call Ollama
      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'mistral',
          prompt: `You are Riley, a cool career counselor. Keep responses SHORT (1-2 sentences). Sound casual (use "bro", "yeah", "like"). Help discover hidden careers.\n\nStudent: ${userText}\n\nRiley:`,
          stream: false,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error('Ollama error');
      }

      const data = await response.json();
      const rileyResponse = data.response?.trim() || 'Sorry, I didn\'t catch that!';

      // Add Riley message
      setChatMessages(prev => [...prev, { role: 'ai', text: rileyResponse }]);
      conversationLog.current.push(`Riley: ${rileyResponse}`);
      setSpeaker('ai');

    } catch (err) {
      console.error('Error:', err);
      setChatMessages(prev => [...prev, { role: 'ai', text: '❌ Ollama error. Check if it\'s running!' }]);
      setCallActive(false);
    }
  };

  const endCall = async () => {
    setCallActive(false);
    const duration = Math.round((Date.now() - (callStartTime.current || Date.now())) / 1000);

    // Save data
    try {
      await sendToSheets(
        phoneRef.current ? `+91${phoneRef.current}` : 'N/A',
        nameRef.current,
        studyRef.current,
        conversationLog.current.join('\n'),
        duration
      );
    } catch (err) {
      console.error('Save error:', err);
    }

    setHasCompletedCall(true);
    setTimeout(() => setHasCompletedCall(false), 3000);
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#010101] overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.15),transparent_70%)]" />
            <div className="relative z-10 w-full h-full flex flex-col">
              {/* Chat area */}
              <div className="flex-1 overflow-y-auto p-8 space-y-6">
                {chatMessages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-md p-4 rounded-2xl ${
                        msg.role === 'user'
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/10 border border-white/20 text-white/90'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Input area */}
              <div className="p-8 border-t border-white/10">
                <form onSubmit={sendMessage} className="flex gap-3">
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Type your response..."
                    className="flex-1 px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-white/30 outline-none focus:border-white/30 transition"
                  />
                  <button
                    type="submit"
                    className="px-8 py-4 bg-purple-600 rounded-2xl font-bold hover:bg-purple-700 transition"
                  >
                    Send
                  </button>
                  <button
                    type="button"
                    onClick={endCall}
                    className="px-8 py-4 bg-red-600 rounded-2xl font-bold hover:bg-red-700 transition"
                  >
                    End
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 h-20 z-50 bg-black/60 backdrop-blur-2xl border-b border-white/5">
        <div className="container mx-auto px-10 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-cyan-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.3)]">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tighter uppercase italic">VibeMatch</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="px-8 py-2 bg-white text-black rounded-full font-black uppercase tracking-tighter text-xs hover:scale-105 transition-all">Start Call</button>
          </div>
        </div>
      </nav>

      {/* ── HERO (SLIDE 1) ────────────────────────────────── */}
      <section className="relative min-h-[100dvh] flex flex-col items-center justify-center pt-20 md:pt-28 px-6 md:px-10">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1),transparent_60%)]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-5xl sm:text-7xl md:text-[140px] font-black tracking-tighter leading-[0.8] mb-8 md:mb-12 uppercase italic">
            Find Your <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-white to-cyan-500">Hidden Path.</span>
          </motion.h1>
          
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-base md:text-3xl max-w-3xl mx-auto mb-10 md:mb-20 font-black italic uppercase tracking-tighter leading-tight">
            Talk to Riley. Discover careers. Find your college.
          </motion.p>

          <div className="w-full max-w-2xl mx-auto p-[1px] bg-gradient-to-r from-purple-500/40 via-white/10 to-cyan-500/40 rounded-[40px] backdrop-blur-3xl shadow-2xl">
            <div className="bg-zinc-950/90 rounded-[39px] p-6 md:p-14 flex flex-col gap-4 md:gap-6">

              <div className="grid md:grid-cols-2 gap-4">
                <input type="text" placeholder="Full Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="w-full px-6 py-5 bg-white/5 border border-white/5 rounded-2xl outline-none focus:border-white/10 transition-all text-white placeholder:text-white/20 font-bold uppercase tracking-widest text-xs" />
                <select value={studentStudy} onChange={(e) => setStudentStudy(e.target.value)} className="w-full px-6 py-5 bg-white/5 border border-white/5 rounded-2xl outline-none focus:border-white/10 transition-all text-white/40 font-bold uppercase tracking-widest text-xs">
                  <option value="" className="bg-black text-white">Current Level</option>
                  {STUDY_OPTIONS.map(opt => <option key={opt} value={opt} className="bg-black text-white">{opt}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex-1 flex items-center gap-3 px-6 py-5 bg-white/5 border border-white/5 rounded-2xl">
                  <span className="text-white/20 font-black">+91</span>
                  <input type="text" placeholder="Phone Number" value={phoneNumber} onChange={handlePhoneChange} className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 font-bold" />
                </div>
                <button onClick={startCall} disabled={!isValid || !studentName || isCalling || callActive} className="w-full md:w-auto px-14 py-5 bg-white text-black rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                  {isCalling ? <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : 'Talk to Riley'}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 p-6 bg-green-500/10 border border-green-500/30 rounded-2xl max-w-2xl mx-auto">
            <p className="text-green-400 text-sm">
              ✅ <strong>Ollama Local</strong> - No API keys needed. No Gemini. Just local AI.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 px-10 border-t border-white/5 bg-[#030303]">
        <div className="container mx-auto max-w-6xl text-center text-white/30 text-sm">
          <p>Powered by Ollama • Local AI • No APIs</p>
          <p className="mt-4 text-white/20">© 2026 VibeMatch. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
