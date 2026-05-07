/**
 * RAFIQ AI - Full Electron Voice Assistant
 * Uses: Web Audio API + Whisper.cpp (Offline) + Windows TTS
 */

class RafiqAI {
  constructor() {
    this.state = 'idle';
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.isElectron = typeof process !== 'undefined' && process.versions?.electron;
    
    this.els = {
      screenContent: document.getElementById('screenContent'),
      avatarEmoji: document.getElementById('avatarEmoji'),
      emojiSvg: document.getElementById('emojiSvg'),
      statusText: document.getElementById('statusText'),
      micButton: document.getElementById('micButton'),
      waveformContainer: document.getElementById('waveformContainer'),
      responseArea: document.getElementById('responseArea'),
      responseText: document.getElementById('responseText'),
      ledRing: document.getElementById('ledRing'),
      bottomLight: document.getElementById('bottomLight')
    };

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupWindowControls();
    this.setState('idle');
    
    // Check if Whisper is available
    this.checkWhisperStatus();
  }

  async checkWhisperStatus() {
    if (this.isElectron && window.electronAPI) {
      console.log('Electron detected - Using Whisper.cpp');
      this.els.statusText.textContent = 'Ready! Tap microphone to speak.';
    } else {
      console.log('Browser mode - Limited functionality');
      this.els.statusText.textContent = 'Running in browser mode.';
    }
  }

  // ===== SVG Emoji Templates =====
  getEmojiSVG(type) {
    const svgs = {
      idle: `
        <defs>
          <radialGradient id="faceGrad" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stop-color="#4FC3F7"/>
            <stop offset="100%" stop-color="#0288D1"/>
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle cx="50" cy="50" r="45" fill="url(#faceGrad)" filter="url(#glow)"/>
        <circle cx="35" cy="42" r="5" fill="white" opacity="0.9"/>
        <circle cx="65" cy="42" r="5" fill="white" opacity="0.9"/>
        <path d="M 30 60 Q 50 75 70 60" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
      `,
      
      listening: `
        <defs>
          <radialGradient id="faceGrad" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stop-color="#69F0AE"/>
            <stop offset="100%" stop-color="#00C853"/>
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle cx="50" cy="50" r="45" fill="url(#faceGrad)" filter="url(#glow)"/>
        <path d="M 10 50 Q 5 40 15 35" stroke="#69F0AE" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8">
          <animate attributeName="d" values="M 10 50 Q 5 40 15 35;M 10 50 Q 0 35 15 30;M 10 50 Q 5 40 15 35" dur="1s" repeatCount="indefinite"/>
        </path>
        <path d="M 90 50 Q 95 40 85 35" stroke="#69F0AE" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8">
          <animate attributeName="d" values="M 90 50 Q 95 40 85 35;M 90 50 Q 100 35 85 30;M 90 50 Q 95 40 85 35" dur="1s" repeatCount="indefinite"/>
        </path>
        <circle cx="35" cy="42" r="5" fill="white" opacity="0.9"/>
        <circle cx="65" cy="42" r="5" fill="white" opacity="0.9"/>
        <path d="M 30 60 Q 50 75 70 60" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="50" r="55" stroke="#69F0AE" stroke-width="1" fill="none" opacity="0.3">
          <animate attributeName="r" values="55;65;55" dur="2s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.3;0;0.3" dur="2s" repeatCount="indefinite"/>
        </circle>
      `,
      
      thinking: `
        <defs>
          <radialGradient id="faceGrad" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stop-color="#FFF176"/>
            <stop offset="100%" stop-color="#FFD600"/>
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle cx="50" cy="50" r="45" fill="url(#faceGrad)" filter="url(#glow)"/>
        <ellipse cx="35" cy="38" rx="6" ry="4" fill="white" opacity="0.9"/>
        <ellipse cx="65" cy="38" rx="6" ry="4" fill="white" opacity="0.9"/>
        <circle cx="37" cy="38" r="2" fill="#333"/>
        <circle cx="67" cy="38" r="2" fill="#333"/>
        <g opacity="0.9">
          <circle cx="85" cy="25" r="3" fill="white" opacity="0.6">
            <animate attributeName="r" values="3;4;3" dur="1.5s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.6;1;0.6" dur="1.5s" repeatCount="indefinite"/>
          </circle>
          <circle cx="92" cy="18" r="5" fill="white" opacity="0.4">
            <animate attributeName="r" values="5;6;5" dur="1.5s" repeatCount="indefinite" begin="0.3s"/>
            <animate attributeName="opacity" values="0.4;0.8;0.4" dur="1.5s" repeatCount="indefinite" begin="0.3s"/>
          </circle>
          <circle cx="100" cy="10" r="7" fill="white" opacity="0.2">
            <animate attributeName="r" values="7;8;7" dur="1.5s" repeatCount="indefinite" begin="0.6s"/>
            <animate attributeName="opacity" values="0.2;0.5;0.2" dur="1.5s" repeatCount="indefinite" begin="0.6s"/>
          </circle>
        </g>
        <line x1="40" y1="65" x2="60" y2="65" stroke="white" stroke-width="3" stroke-linecap="round"/>
      `,
      
      speaking: `
        <defs>
          <radialGradient id="faceGrad" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stop-color="#FF80AB"/>
            <stop offset="100%" stop-color="#F50057"/>
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle cx="50" cy="50" r="45" fill="url(#faceGrad)" filter="url(#glow)"/>
        <path d="M 28 42 Q 35 35 42 42" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M 58 42 Q 65 35 72 42" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
        <ellipse cx="50" cy="65" rx="12" ry="8" fill="white" opacity="0.9">
          <animate attributeName="ry" values="8;12;6;10;8" dur="0.4s" repeatCount="indefinite"/>
        </ellipse>
        <ellipse cx="50" cy="68" rx="8" ry="4" fill="#F50057" opacity="0.3">
          <animate attributeName="ry" values="4;6;3;5;4" dur="0.4s" repeatCount="indefinite"/>
        </ellipse>
        <circle cx="25" cy="55" r="6" fill="white" opacity="0.2"/>
        <circle cx="75" cy="55" r="6" fill="white" opacity="0.2"/>
      `
    };
    
    return svgs[type] || svgs.idle;
  }

  // ===== Audio Recording =====
  async startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      });
      
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        await this.processAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      this.mediaRecorder.start(100); // Collect every 100ms
      this.setState('listening');
      this.els.waveformContainer.classList.add('active');

      // Auto stop after 5 seconds (or manual stop)
      this.recordingTimeout = setTimeout(() => {
        if (this.mediaRecorder?.state === 'recording') {
          this.stopRecording();
        }
      }, 5000);

    } catch (err) {
      console.error('Mic error:', err);
      this.els.statusText.textContent = 'Microphone access denied!';
      this.resetToIdle();
    }
  }

  stopRecording() {
    if (this.recordingTimeout) {
      clearTimeout(this.recordingTimeout);
    }
    if (this.mediaRecorder?.state === 'recording') {
      this.mediaRecorder.stop();
    }
  }

  async processAudio(audioBlob) {
    this.setState('thinking');
    this.els.waveformContainer.classList.remove('active');

    if (this.isElectron && window.electronAPI) {
      // Save audio and send to Whisper
      await this.processWithWhisper(audioBlob);
    } else {
      // Browser mode: simulate
      await this.simulateResponse();
    }
  }

  async processWithWhisper(audioBlob) {
    try {
      // Convert blob to file and save temporarily
      const arrayBuffer = await audioBlob.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      // Save to temp file
      const tempPath = `C:\\Users\\${process.env.USERNAME}\\AppData\\Local\\Temp\\rafiq_audio.wav`;
      require('fs').writeFileSync(tempPath, buffer);

      // Send to Whisper via IPC
      const result = await window.electronAPI.transcribeAudio(tempPath);
      
      if (result.error) {
        console.error('Transcription error:', result.error);
        this.els.statusText.textContent = 'Error understanding audio';
        this.resetToIdle();
        return;
      }

      if (result.text) {
        this.handleUserInput(result.text);
      } else {
        this.els.statusText.textContent = 'Could not understand. Try again.';
        this.resetToIdle();
      }

    } catch (error) {
      console.error('Processing error:', error);
      this.resetToIdle();
    }
  }

  async simulateResponse() {
    // Demo mode for browser
    await this.delay(1500);
    const demoTexts = ['مرحبا', 'كيف حالك', 'ما هو الوقت', 'شكراً'];
    const randomText = demoTexts[Math.floor(Math.random() * demoTexts.length)];
    this.handleUserInput(randomText);
  }

  // ===== Event Listeners =====
  setupEventListeners() {
    this.els.micButton.addEventListener('click', () => {
      if (this.state === 'idle') {
        this.startRecording();
      } else if (this.state === 'listening') {
        this.stopRecording();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        this.els.micButton.click();
      }
    });
  }

  setupWindowControls() {
    if (window.electronAPI) {
      document.querySelector('.tb-btn.minimize')?.addEventListener('click', () => {
        window.electronAPI.minimize();
      });
      document.querySelector('.tb-btn.maximize')?.addEventListener('click', () => {
        window.electronAPI.maximize();
      });
      document.querySelector('.tb-btn.close')?.addEventListener('click', () => {
        window.electronAPI.close();
      });
    }
  }

  // ===== State Management =====
  setState(newState) {
    this.els.screenContent.classList.remove(`state-${this.state}`);
    this.state = newState;
    this.els.screenContent.classList.add(`state-${newState}`);
    this.updateEmoji(newState);

    switch (newState) {
      case 'idle':
        this.els.statusText.textContent = 'How can I assist you today?';
        this.els.micButton.classList.remove('listening');
        this.els.ledRing.classList.remove('active');
        this.els.bottomLight.classList.remove('active');
        this.els.responseArea.classList.remove('active');
        break;
      case 'listening':
        this.els.statusText.textContent = 'Listening...';
        this.els.micButton.classList.add('listening');
        this.els.ledRing.classList.add('active');
        this.els.bottomLight.classList.add('active');
        break;
      case 'thinking':
        this.els.statusText.textContent = 'Thinking...';
        this.els.micButton.classList.remove('listening');
        this.els.ledRing.classList.add('active');
        break;
      case 'speaking':
        this.els.statusText.textContent = 'Speaking...';
        this.els.ledRing.classList.add('active');
        this.els.bottomLight.classList.add('active');
        break;
    }

    this.els.avatarEmoji.classList.remove('bounce');
    void this.els.avatarEmoji.offsetWidth;
    this.els.avatarEmoji.classList.add('bounce');
  }

  updateEmoji(state) {
    this.els.emojiSvg.innerHTML = this.getEmojiSVG(state);
  }

  resetToIdle() {
    this.setState('idle');
  }

  // ===== Process User Input =====
  async handleUserInput(text) {
    this.setState('thinking');
    await this.delay(1500);
    const response = this.generateResponse(text);
    this.setState('speaking');
    this.displayResponse(response);
    await this.speakResponse(response);
  }

  generateResponse(input) {
    const lower = input.toLowerCase();
    
    if (lower.includes('مرحبا') || lower.includes('hello') || lower.includes('hi') || lower.includes('صباح') || lower.includes('مساء')) {
      return 'مرحباً! أنا رفيق، مساعدك الذكي. كيف يمكنني مساعدتك اليوم؟';
    }
    if (lower.includes('كيف حالك') || lower.includes('how are you') || lower.includes('اخبارك')) {
      return 'أنا بخير، شكراً لسؤالك! أنا هنا لمساعدتك في أي وقت.';
    }
    if (lower.includes('الوقت') || lower.includes('time') || lower.includes('ساعة')) {
      const now = new Date();
      return `الوقت الآن ${now.toLocaleTimeString('ar-SA')}.`;
    }
    if (lower.includes('التاريخ') || lower.includes('date') || lower.includes('يوم')) {
      const now = new Date();
      return `اليوم ${now.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.`;
    }
    if (lower.includes('شكرا') || lower.includes('thanks') || lower.includes('thank you') || lower.includes('متشكر')) {
      return 'العفو! سعيد بمساعدتك. هل تحتاج شيئاً آخر؟';
    }
    if (lower.includes('وداعا') || lower.includes('bye') || lower.includes('goodbye') || lower.includes('مع السلامة')) {
      return 'مع السلامة! أتمنى لك يوماً جميلاً. سأكون هنا إذا احتجتني.';
    }
    if (lower.includes('اسمك') || lower.includes('name') || lower.includes('مين')) {
      return 'أنا رفيق، مساعدك الذكي الشخصي. سعيد بمعرفتك!';
    }
    if (lower.includes('طقس') || lower.includes('weather') || lower.includes('جو')) {
      return 'للأسف لا أستطيع الوصول لبيانات الطقس حالياً. يمكنك التحقق من تطبيق الطقس على جهازك.';
    }
    
    return `فهمت أنك قلت: "${input}". أنا أتعلم كل يوم لأقدم لك أفضل تجربة ممكنة. هل يمكنك توضيح أكثر؟`;
  }

  displayResponse(text) {
    this.els.responseArea.classList.add('active');
    this.els.responseText.textContent = '';
    this.els.responseText.classList.add('typing');

    let i = 0;
    const typeChar = () => {
      if (i < text.length) {
        this.els.responseText.textContent += text.charAt(i);
        i++;
        setTimeout(typeChar, 30);
      } else {
        this.els.responseText.classList.remove('typing');
      }
    };
    typeChar();
  }

  async speakResponse(text) {
    if (this.isElectron && window.electronAPI) {
      // Use Windows TTS via Electron
      try {
        await window.electronAPI.speakText(text);
      } catch (error) {
        console.error('TTS error:', error);
      }
    } else if (window.speechSynthesis) {
      // Use Web Speech API in browser
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      const voices = window.speechSynthesis.getVoices();
      const arVoice = voices.find(v => v.lang.includes('ar'));
      if (arVoice) utterance.voice = arVoice;
      
      utterance.onend = () => {
        setTimeout(() => this.resetToIdle(), 1000);
      };
      
      window.speechSynthesis.speak(utterance);
      return;
    }
    
    // Fallback: wait then reset
    setTimeout(() => this.resetToIdle(), 3000);
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const rafiq = new RafiqAI();
});