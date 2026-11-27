class GeminiLiveClient {
  constructor(apiKey, systemInstruction) {
    this.apiKey = apiKey;
    this.systemInstruction = systemInstruction;
    this.ws = null;
    this.audioContext = null;
    this.mediaStream = null;
    this.audioProcessor = null;
    this.activeSources = [];
    this.nextPlayTime = 0;
    this.listeners = {};
    this.reconnectDelay = 1000;
    this.maxReconnectAttempts = 3;
    this.reconnectAttempts = 0;
    this.pendingReconnect = null;
    this.isStopping = false;
    this.pendingStartArgs = null;
  }

  on(event, callback) {
    this.listeners[event] = callback;
  }

  trigger(event, data) {
    if (this.listeners[event]) {
      this.listeners[event](data);
    }
  }

  normalizeError(error) {
    if (error instanceof Error) {
      return {
        message: error.message,
        raw: error,
        code: error.status || error.code,
        status: error.status || error.code,
      };
    }

    if (typeof error === 'string') {
      return {
        message: error,
        raw: error,
        code: /429|rate.?limit|RESOURCE_EXHAUSTED/i.test(error) ? 429 : undefined,
        status: /429|rate.?limit|RESOURCE_EXHAUSTED/i.test(error) ? 'RESOURCE_EXHAUSTED' : undefined,
      };
    }

    const message = error?.message || error?.error?.message || error?.reason || 'Unknown Gemini error';
    const code = error?.code ?? error?.error?.code ?? (message.match(/429/) ? 429 : undefined);
    const status = error?.status ?? error?.error?.status ?? (code === 429 ? 'RESOURCE_EXHAUSTED' : undefined);

    return {
      message,
      raw: error,
      code,
      status,
    };
  }

  isRateLimitError(error) {
    const normalized = this.normalizeError(error);
    return normalized.code === 429 || normalized.status === 'RESOURCE_EXHAUSTED' || /429|rate.?limit|RESOURCE_EXHAUSTED/i.test(normalized.message);
  }

  cleanupConnection() {
    if (this.pendingReconnect) {
      clearTimeout(this.pendingReconnect);
      this.pendingReconnect = null;
    }

    if (this.ws) {
      if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
        this.ws.close();
      }
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onerror = null;
      this.ws.onclose = null;
      this.ws = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }

    if (this.audioProcessor) {
      this.audioProcessor.disconnect();
      this.audioProcessor = null;
    }

    this.stopAllAudioPlayback();

    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
  }

  async connect(variableValues = {}) {
    this.pendingStartArgs = variableValues;
    this.isStopping = false;

    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
    }

    this.nextPlayTime = 0;
    this.activeSources = [];

    let instruction = this.systemInstruction;
    if (variableValues.name) {
      instruction = `Student's Name: ${variableValues.name}. ` + instruction;
    }
    if (variableValues.studyLevel) {
      instruction = `Student's Current Course/Level: ${variableValues.studyLevel}. ` + instruction;
    }

    const isApiKey = this.apiKey.startsWith('AIza');
    const authParam = isApiKey ? `key=${this.apiKey}` : `access_token=${this.apiKey}`;
    const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?${authParam}`;
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      const setupMsg = {
        setup: {
          model: 'models/gemini-2.0-flash',
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: 'Fenrir'
                }
              }
            }
          },
          systemInstruction: {
            parts: [{ text: instruction }]
          }
        }
      };
      this.ws.send(JSON.stringify(setupMsg));
      this.reconnectAttempts = 0;
      this.trigger('call-start');
    };

    this.ws.onmessage = async (event) => {
      let data = event.data;
      if (typeof Blob !== 'undefined' && data instanceof Blob) {
        data = await data.text();
      } else if (typeof ArrayBuffer !== 'undefined' && data instanceof ArrayBuffer) {
        data = new TextDecoder().decode(data);
      }
      let msg = JSON.parse(data);
      if (Array.isArray(msg) && msg.length > 0 && msg[0].error) {
        msg = msg[0];
      }

      if (msg.error) {
        const normalizedError = this.normalizeError(msg.error);
        if (this.isRateLimitError(normalizedError)) {
          this.scheduleReconnect(variableValues, normalizedError);
          return;
        }
        this.cleanupConnection();
        this.trigger('error', normalizedError);
        return;
      }

      if (msg.setupComplete) {
        console.log('Gemini Live Setup Completed!');
        this.startMicInput();
        
        // Trigger Riley to speak first
        const initialMessage = {
          clientContent: {
            turns: [
              {
                role: 'user',
                parts: [{ text: "Hello! I am ready." }]
              }
            ],
            turnComplete: true
          }
        };
        this.ws.send(JSON.stringify(initialMessage));
        return;
      }

      if (msg.serverContent) {
        const modelTurn = msg.serverContent.modelTurn;

        if (msg.serverContent.interrupted) {
          console.log('Gemini interrupted by user speech!');
          this.stopAllAudioPlayback();
          this.trigger('message', { role: 'ai', type: 'transcript', transcript: '[Interrupted]', transcriptType: 'final' });
          return;
        }

        if (modelTurn && modelTurn.parts) {
          for (const part of modelTurn.parts) {
            if (part.text) {
              this.trigger('message', {
                role: 'ai',
                type: 'transcript',
                transcriptType: 'final',
                transcript: part.text
              });
            }

            if (part.inlineData && part.inlineData.data) {
              const base64Audio = part.inlineData.data;
              const rawPCM = this.base64ToArrayBuffer(base64Audio);
              const float32Samples = this.pcm16ToFloat32(rawPCM);
              this.playAudioChunk(float32Samples);
            }
          }
        }
      }
    };

    this.ws.onerror = (err) => {
      const normalizedError = this.normalizeError(err);
      console.error('Gemini WebSocket error:', normalizedError);

      if (this.isRateLimitError(normalizedError)) {
        this.scheduleReconnect(variableValues, normalizedError);
        return;
      }

      this.cleanupConnection();
      this.trigger('error', normalizedError);
    };

    this.ws.onclose = (event) => {
      const normalizedError = this.normalizeError({ message: event.reason || 'WebSocket closed', code: event.code, status: event.code });
      console.log('Gemini WebSocket closed.', normalizedError);

      if (this.isRateLimitError(normalizedError) && !this.isStopping) {
        this.scheduleReconnect(variableValues, normalizedError);
        return;
      }

      this.cleanupConnection();
      if (!this.isStopping) {
        this.trigger('error', normalizedError);
      }
    };
  }

  scheduleReconnect(variableValues, error) {
    if (this.isStopping) {
      return;
    }

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.cleanupConnection();
      this.trigger('error', {
        ...this.normalizeError(error),
        message: 'Gemini rate limit exceeded after automatic retries. Please wait and try again.'
      });
      return;
    }

    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts += 1;
    console.warn(`Gemini rate limit hit. Retrying in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}).`);
    this.cleanupConnection();

    this.pendingReconnect = setTimeout(() => {
      this.pendingReconnect = null;
      this.connect(variableValues).catch((retryError) => {
        console.error('Gemini reconnect failed:', retryError);
        this.cleanupConnection();
        this.trigger('error', this.normalizeError(retryError));
      });
    }, delay);
  }

  async start(variableValues = {}) {
    this.reconnectAttempts = 0;
    this.pendingStartArgs = variableValues;
    await this.connect(variableValues);
  }

  async startMicInput() {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = this.audioContext.createMediaStreamSource(this.mediaStream);
      
      this.audioProcessor = this.audioContext.createScriptProcessor(2048, 1, 1);
      
      this.audioProcessor.onaudioprocess = (e) => {
        const inputFloat32 = e.inputBuffer.getChannelData(0);
        
        const volume = this.getVolumeLevel(inputFloat32);
        this.trigger('volume-level', volume);

        const pcm16 = this.float32ToPCM16(inputFloat32);
        const base64PCM = this.arrayBufferToBase64(pcm16);

        const inputMessage = {
          realtimeInput: {
            mediaChunks: [{
              mimeType: 'audio/pcm;rate=16000',
              data: base64PCM
            }]
          }
        };

        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify(inputMessage));
        }
      };

      source.connect(this.audioProcessor);
      this.audioProcessor.connect(this.audioContext.destination);
    } catch (err) {
      console.error('Failed to acquire mic access:', err);
      this.trigger('error', err);
    }
  }

  playAudioChunk(float32Samples) {
    if (!this.audioContext) return;
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    const sampleRate = 24000;
    const buffer = this.audioContext.createBuffer(1, float32Samples.length, sampleRate);
    buffer.copyToChannel(float32Samples, 0);

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audioContext.destination);

    this.activeSources.push(source);
    
    const currentTime = this.audioContext.currentTime;
    if (this.nextPlayTime < currentTime) {
      this.nextPlayTime = currentTime;
    }

    source.start(this.nextPlayTime);
    this.nextPlayTime += buffer.duration;

    const volume = this.getVolumeLevel(float32Samples);
    this.trigger('volume-level', volume * 1.5);

    source.onended = () => {
      const index = this.activeSources.indexOf(source);
      if (index > -1) {
        this.activeSources.splice(index, 1);
      }
    };
  }

  stopAllAudioPlayback() {
    this.activeSources.forEach(source => {
      source.stop();
    });
    this.activeSources = [];
    this.nextPlayTime = 0;
  }

  stop() {
    this.isStopping = true;
    this.cleanupConnection();
    this.trigger('call-end');
  }

  float32ToPCM16(float32Array) {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    let offset = 0;
    for (let i = 0; i < float32Array.length; i++, offset += 2) {
      let s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return new Uint8Array(buffer);
  }

  arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  base64ToArrayBuffer(base64) {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }

  pcm16ToFloat32(arrayBuffer) {
    const int16Array = new Int16Array(arrayBuffer);
    const float32Array = new Float32Array(int16Array.length);
    for (let i = 0; i < int16Array.length; i++) {
      float32Array[i] = int16Array[i] / 32768.0;
    }
    return float32Array;
  }

  getVolumeLevel(float32Samples) {
    let sum = 0;
    for (let i = 0; i < float32Samples.length; i++) {
      sum += float32Samples[i] * float32Samples[i];
    }
    const rms = Math.sqrt(sum / float32Samples.length);
    return Math.min(1, rms * 8);
  }
}
export default GeminiLiveClient;
