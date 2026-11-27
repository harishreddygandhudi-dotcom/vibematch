class BrowserLiveClient {
  constructor(apiKey, systemPrompt) {
    this.apiKey = apiKey;
    this.systemInstruction = systemPrompt;
    this.listeners = {};
    this.isStopping = false;
    this.recognition = null;
    this.synthesis = window.speechSynthesis;
    this.utterance = null;
    this.messageHistory = [];
    this.isListening = false;
  }

  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }

  trigger(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  }

  async start(variableValues) {
    this.isStopping = false;
    
    if (variableValues.studyLevel) {
      this.systemInstruction = `Student's Current Course/Level: ${variableValues.studyLevel}. ` + this.systemInstruction;
    }
    
    this.messageHistory = [];

    // Initialize Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-IN'; // Better for Indian accents and Hinglish

      this.recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        if (transcript.trim().length > 0) {
           this.handleUserMessage(transcript);
        }
      };

      this.recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
      };
      
      this.recognition.onend = () => {
        if (!this.isStopping && this.isListening) {
           try { this.recognition.start(); } catch(e){}
        }
      };
    } else {
      console.warn("SpeechRecognition not supported in this browser.");
    }

    // Trigger ready
    setTimeout(() => {
      this.trigger('call-start');
      this.trigger('message', { role: 'ai', type: 'transcript', transcriptType: 'final', transcript: "Hi! I'm Riley. How can I help you today?" });
      this.speak("Hi! I'm Riley. How can I help you today?");
      this.startMicInput();
    }, 500);
  }

  async handleUserMessage(text) {
    if (this.isStopping) return;
    
    // Interrupt AI if speaking
    if (this.synthesis.speaking) {
      this.synthesis.cancel();
      this.trigger('message', { role: 'ai', type: 'transcript', transcript: '[Interrupted]', transcriptType: 'final' });
    }

    this.trigger('message', { role: 'user', type: 'transcript', transcriptType: 'final', transcript: text });
    this.messageHistory.push({ role: 'user', content: text });

    try {
      const messages = [
        { role: 'system', content: this.systemInstruction },
        ...this.messageHistory
      ];

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: messages,
          temperature: 0.7,
          max_tokens: 150
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);

      const aiText = data.choices[0].message.content;
      this.messageHistory.push({ role: 'assistant', content: aiText });
      
      this.trigger('message', { role: 'ai', type: 'transcript', transcriptType: 'final', transcript: aiText });
      this.speak(aiText);
    } catch (err) {
      console.error(err);
      this.trigger('error', {message: err.message});
    }
  }

  speak(text) {
    if (this.isStopping) return;
    
    // Pause listening while speaking to prevent feedback loop
    if (this.recognition && this.isListening) {
       this.recognition.stop();
    }

    this.utterance = new SpeechSynthesisUtterance(text);
    
    // Find best female voice
    const voices = this.synthesis.getVoices();
    // Try to find an Indian female voice for better Hinglish pronunciation
    let bestVoice = voices.find(v => (v.lang === 'en-IN' || v.lang === 'hi-IN') && (v.name.includes('Female') || v.name.includes('Rishi') || !v.name.includes('Male')));
    if (!bestVoice) bestVoice = voices.find(v => v.name.includes('Female') || v.name.includes('Zira') || v.name.includes('Google US English'));
    if (bestVoice) this.utterance.voice = bestVoice;
    
    this.utterance.rate = 1.05;
    this.utterance.pitch = 1.1;

    this.utterance.onend = () => {
      // Resume listening
      if (!this.isStopping && this.isListening && this.recognition) {
        try { this.recognition.start(); } catch(e){}
      }
    };

    this.synthesis.speak(this.utterance);
  }

  startMicInput() {
    this.isListening = true;
    if (this.recognition) {
      try { this.recognition.start(); } catch(e){}
    }
  }

  stopAllAudioPlayback() {
    this.synthesis.cancel();
  }

  stop() {
    this.isStopping = true;
    this.isListening = false;
    this.synthesis.cancel();
    if (this.recognition) {
      try { this.recognition.stop(); } catch(e){}
    }
    this.trigger('call-end');
  }
}

export default BrowserLiveClient;
