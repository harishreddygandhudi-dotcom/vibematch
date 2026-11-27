# 🎯 VibeMatch (Riley AI) · Hackathon Round 2 Pitch Deck

> **Autonomous Gen-Z Career & College Counselor**  
> *Format: Executive Text Deck (Optimized for Round 2 Evaluation)*  
> *PDF Version: Generated as `PITCH_DECK.pdf`*

---

## 1. Problem and Solution

### The Problem
- **Mass Disorientation:** Over **250 million students** globally struggle to decide what to study and pursue after school or college.
- **Outdated & Costly Counseling:** Traditional career counselors charge **$150 to $300 per hour**, rely on rigid multiple-choice personality quizzes, and predominantly push legacy 9-to-5 corporate or traditional engineering tracks.
- **The Modern Career Blindspot:** Lucrative, rapidly growing fields—such as **AI Prompt Engineering, Esports Ecosystems, Web3/DeFi Protocol Architecture, and Creative Tech**—are completely absent from school curricula and conventional career guidance.

### The Solution: VibeMatch & Riley
- **Real-Time Voice AI:** Students initiate a quick 3-minute voice conversation with **Riley**, an empathetic, sharp AI counselor fine-tuned for youth communication dynamics.
- **Natural Vibe & Skill Extraction:** Riley actively listens, detects underlying passions, analyzes communication cadence, and maps user energy to modern industry niches.
- **Personalized Career Magazine:** When the call ends, Riley automatically compiles a custom digital *Career Magazine* sent straight to the user's WhatsApp—featuring earnings targets, skill roadmaps, and immediate actionable steps.

---

## 2. Who It Is For & Market Size

### Target Users
- **Primary Audience:** High school students (grades 9–12), undergraduate/graduate college students, and early-career jobseekers (ages 15–24).
- **Core User Persona:** Digital natives seeking purposeful, lucrative, non-traditional careers where natural enthusiasm and digital fluency translate to immediate impact.

### Market Opportunity
| Tier | Size / Valuation | Description |
| :--- | :--- | :--- |
| **TAM** (Total Addressable Market) | **$105 Billion+** | Global EdTech, career counseling, and college admissions preparation spanning 1.2B+ students. |
| **SAM** (Serviceable Addressable Market) | **65 Million Students** | English and regional language-fluent, smartphone-connected students in India and emerging markets. |
| **SOM** (Serviceable Obtainable Market) | **500,000 Active Users** | Target adoption within 18 months through viral student community activations, campus ambassadors, and tech-creator collaborations. |

---

## 3. What It Depends On & Resilience Plan

### Core Technical Dependencies
1. **Speech-to-Text (STT):** Faster-Whisper (self-hosted CPU/GPU) with Web Speech API as a client-side zero-latency fallback.
2. **LLM Engine:** Local Ollama Qwen 2.5 (0.5B / 7B) for self-hosted execution; Groq Llama 3.3 for high-speed cloud inference.
3. **Text-to-Speech (TTS):** Silero TTS (local offline speech engine) and browser-native SpeechSynthesis.
4. **Real-Time Transport:** LiveKit WebRTC server for ultra-low latency, bi-directional audio streaming.

### Contingency & Cost-Resilience Strategy
- **If Cloud APIs Become Costly:**  
  VibeMatch is built from the ground up to run on **100% self-hosted, open-weight models** (Ollama + Faster-Whisper + Silero). The entire pipeline can run on a single commodity VPS or GPU instance with **$0.00 per-token cloud costs**.
- **If Cloud Services Suffer Downtime:**  
  The architecture implements an automatic 3-tier fallback hierarchy:
  1. *Tier 1 (Cloud):* LiveKit WebRTC + Groq Llama 3.3.
  2. *Tier 2 (Self-Hosted):* Local Relay Agent + Ollama daemon.
  3. *Tier 3 (Browser Standalone):* Browser Web Speech API & Client-side dialogue engine.  
  *Result: The application never crashes and starts cleanly without any secret keys.*

---

## 4. Launch Plan & Go-To-Market

### Phase 1: Campus Ambassador Flywheel (Months 1–3)
- Launch across **50 university clubs, student societies, and tech communities** via a "3-Minute Vibe Check Challenge".
- Viral incentive: Students receive their custom Career Magazine on WhatsApp, which they can share on Instagram Stories and LinkedIn to compare scores with peers.

### Phase 2: Creator & Influencer Partnerships (Months 4–6)
- Collaborate with Gen-Z career content creators, podcasters, and coding influencers on YouTube and Instagram.
- Influencers host interactive sessions where Riley "roasts and unlocks" their career trajectory live on stream.

### Phase 3: B2B Talent Pipeline Monetization (Months 7–12)
- **100% Free for Students:** Zero paywalls for youth exploring their career paths.
- **B2B Revenue:** High-growth startups, tech companies, and creative studios pay to access pre-vetted, high-fit candidate pools matched by Riley’s assessment algorithms.
