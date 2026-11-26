// ============================================================
// F.M.R. GAME - MOTOR DE MÚSICA TÍPICA DE LA SELVA PERUANA 8-BIT
// Cumbia Amazónica / Pandilla Selvática (Guitarra + Quena + Güiro + Bajo Tumbao)
// ============================================================

class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.currentTrack = null;
    this.step = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBGM();
    } else if (this.currentTrack) {
      const track = this.currentTrack;
      this.currentTrack = null;
      this.playBGM(track);
    }
    return this.muted;
  }

  tone(freq, duration = 0.1, type = 'square', vol = 0.08, slideTo = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freq), now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  // Güiro / Maraca selvática con filtro agudo ("chucu-chucu" de cumbia amazónica!)
  guiro(duration = 0.045, vol = 0.032, accent = false) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (accent ? 1 : 0.7);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = accent ? 2600 : 3800;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  noise(duration = 0.08, vol = 0.07) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  sfxSelect() {
    this.tone(523, 0.06, 'triangle', 0.09);
    setTimeout(() => this.tone(784, 0.1, 'triangle', 0.09), 55);
  }

  sfxPocketPush() {
    this.tone(440, 0.06, 'triangle', 0.1, 660);
  }

  sfxBump() {
    this.noise(0.14, 0.12);
    this.tone(150, 0.16, 'sawtooth', 0.1, 65);
  }

  sfxGlassShatter() {
    this.noise(0.35, 0.18);
    this.tone(1200, 0.08, 'square', 0.11, 420);
    setTimeout(() => this.tone(980, 0.1, 'sawtooth', 0.1, 310), 65);
    setTimeout(() => this.noise(0.2, 0.12), 110);
  }

  sfxDiscordLeave() {
    this.tone(587, 0.08, 'sine', 0.1);
    setTimeout(() => this.tone(392, 0.12, 'sine', 0.1), 80);
  }

  sfxYape() {
    const notes = [659, 880, 1175];
    notes.forEach((n, idx) => {
      setTimeout(() => this.tone(n, 0.11, 'triangle', 0.12), idx * 70);
    });
  }

  sfxCameraShutter() {
    this.noise(0.06, 0.14);
    this.tone(1400, 0.05, 'square', 0.09, 900);
  }

  sfxSticker() {
    this.noise(0.05, 0.07);
    this.tone(520, 0.07, 'triangle', 0.09, 760);
  }

  sfxShoot() {
    this.tone(720, 0.11, 'square', 0.09, 210);
    this.noise(0.05, 0.06);
  }

  sfxPunch() {
    this.noise(0.09, 0.15);
    this.tone(210, 0.1, 'sawtooth', 0.12, 85);
  }

  sfxHadouken() {
    this.noise(0.16, 0.11);
    this.tone(320, 0.22, 'sawtooth', 0.12, 740);
  }

  sfxKO() {
    this.noise(0.4, 0.2);
    [440, 330, 220, 110].forEach((n, i) => {
      setTimeout(() => this.tone(n, 0.22, 'sawtooth', 0.14), i * 110);
    });
  }

  sfxLightning() {
    this.noise(0.45, 0.22);
    this.tone(180, 0.35, 'sawtooth', 0.14, 55);
  }

  sfxPickup() {
    this.tone(587, 0.06, 'square', 0.08);
    setTimeout(() => this.tone(880, 0.1, 'square', 0.08), 55);
  }

  sfxTackle() {
    this.noise(0.22, 0.16);
    this.tone(280, 0.25, 'sawtooth', 0.12, 90);
    setTimeout(() => this.tone(523, 0.12, 'square', 0.1), 120);
    setTimeout(() => this.tone(659, 0.18, 'square', 0.1), 220);
  }

  sfxBeatGood() {
    this.tone(660, 0.07, 'square', 0.09, 880);
  }

  sfxBeatMiss() {
    this.tone(180, 0.15, 'sawtooth', 0.09, 110);
  }

  sfxSplat() {
    this.noise(0.06, 0.07);
    this.tone(220 + Math.random() * 140, 0.07, 'sawtooth', 0.07, 120);
  }

  sfxBrick() {
    this.noise(0.04, 0.06);
    this.tone(320 + Math.random() * 80, 0.05, 'triangle', 0.08);
  }

  sfxAlert() {
    this.tone(780, 0.08, 'square', 0.12);
    setTimeout(() => this.tone(980, 0.15, 'square', 0.12), 85);
  }

  sfxHeartbreak() {
    const notes = [659, 622, 587, 523, 415, 330];
    notes.forEach((n, idx) => {
      setTimeout(() => this.tone(n, 0.18, 'sawtooth', 0.1), idx * 140);
    });
  }

  sfxWin() {
    // Fanfarria amazónica alegre!
    const notes = [523, 659, 784, 659, 880, 1046];
    notes.forEach((n, idx) => {
      setTimeout(() => this.tone(n, 0.12, 'triangle', 0.11), idx * 85);
    });
  }

  sfxLose() {
    const notes = [392, 370, 349, 311, 261];
    notes.forEach((n, idx) => {
      setTimeout(() => this.tone(n, 0.18, 'sawtooth', 0.09), idx * 130);
    });
  }

  stopBGM() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  // Reproductor de Pandilla Amazónica y Cumbia Selvática Peruana (Juaneco / Los Mirlos style!)
  playBGM(trackName) {
    this.currentTrack = trackName;
    this.stopBGM();
    if (this.muted) return;

    // Melodías pentatónicas/amazónicas alegres con bajo tumbao de cumbia peruana!
    const selvaTracks = {
      // Pandilla Selvática clásica estilo "Mujer Hilandera / Ya se ha muerto mi abuelo" (La menor / Do mayor)
      title: {
        tempo: 122,
        leadType: 'triangle',
        melody: [
          880, 0, 880, 1046, 880, 784, 659, 0,
          784, 0, 784, 880, 784, 659, 587, 0,
          659, 784, 880, 784, 659, 587, 523, 587,
          659, 0, 587, 523, 440, 0, 440, 0
        ],
        bass: [
          220, 0, 330, 262, 220, 0, 330, 220,
          196, 0, 294, 247, 196, 0, 294, 196,
          262, 0, 392, 330, 262, 0, 392, 262,
          165, 0, 247, 330, 220, 0, 220, 0
        ]
      },
      // Cumbia Amazónica Psicodélica rápida para Tingo María / Pollo (estilo "Danza de los Mirlos / Anaconda")
      moto: {
        tempo: 112,
        leadType: 'square',
        melody: [
          659, 880, 1046, 880, 988, 784, 880, 659,
          587, 784, 988, 784, 880, 659, 784, 587,
          523, 659, 880, 1046, 988, 880, 784, 659,
          659, 587, 523, 494, 440, 0, 659, 0
        ],
        bass: [
          220, 0, 262, 330, 220, 0, 262, 330,
          196, 0, 247, 294, 196, 0, 247, 294,
          175, 0, 220, 262, 165, 0, 196, 247,
          220, 0, 330, 262, 220, 0, 165, 0
        ]
      },
      // Pandilla festiva de fiesta / Banco de la Nación / Sillas / Pollo
      pollo: {
        tempo: 108,
        leadType: 'square',
        melody: [
          784, 784, 880, 1046, 880, 784, 659, 784,
          659, 659, 784, 880, 784, 659, 587, 659,
          523, 659, 784, 880, 1046, 880, 784, 659,
          587, 659, 587, 494, 523, 0, 523, 0
        ],
        bass: [
          262, 0, 330, 392, 262, 0, 330, 392,
          220, 0, 262, 330, 220, 0, 262, 330,
          175, 0, 220, 262, 196, 0, 247, 294,
          262, 0, 392, 330, 262, 0, 196, 0
        ]
      },
      // Cumbia selvática sabrosa (Makis / Clase / Discord / Obra)
      selva_chill: {
        tempo: 128,
        leadType: 'triangle',
        melody: [
          659, 0, 784, 880, 0, 784, 659, 587,
          523, 0, 659, 784, 0, 659, 587, 523,
          587, 0, 659, 784, 659, 587, 494, 587,
          440, 0, 523, 659, 440, 0, 0, 0
        ],
        bass: [
          220, 0, 330, 262, 220, 0, 330, 262,
          262, 0, 392, 330, 262, 0, 392, 330,
          196, 0, 294, 247, 165, 0, 247, 196,
          220, 0, 330, 262, 220, 0, 165, 0
        ]
      },
      // Cumbia Amazónica Guerrera / Street Fighter Boss vs EL DIABLO!
      boss: {
        tempo: 102,
        leadType: 'sawtooth',
        melody: [
          440, 440, 523, 659, 622, 587, 523, 440,
          392, 392, 494, 587, 523, 494, 440, 392,
          523, 659, 880, 831, 784, 659, 622, 587,
          659, 587, 523, 494, 440, 0, 880, 0
        ],
        bass: [
          110, 0, 165, 220, 110, 0, 165, 220,
          98, 0, 147, 196, 98, 0, 147, 196,
          131, 0, 196, 262, 123, 0, 185, 247,
          110, 0, 220, 165, 110, 0, 110, 0
        ]
      }
    };

    const alias = {
      title: 'title',
      moto: 'moto',
      pollo: 'pollo',
      sillas: 'pollo',
      makis: 'selva_chill',
      clase: 'selva_chill',
      discord: 'selva_chill',
      obra: 'selva_chill',
      duelo: 'boss',
      boss: 'boss'
    };

    const track = selvaTracks[alias[trackName] || 'title'];
    this.step = 0;

    this.bgmTimer = setInterval(() => {
      if (this.muted) return;
      const idx = this.step % track.melody.length;
      const n = track.melody[idx];
      const b = track.bass[idx];
      const dur = (track.tempo / 1000) * 0.85;

      // Melodía de Quena / Guitarra Amazónica
      if (n > 0) {
        this.tone(n, dur, track.leadType, track.leadType === 'sawtooth' ? 0.032 : 0.048);
      }

      // Bajo Tumbao de Cumbia Peruana
      if (b > 0) {
        this.tone(b, dur * 0.95, 'triangle', 0.065);
      }

      // Güiro / Maracas selváticas ("chucu-chucu-chucu")
      if (this.step % 2 === 1) {
        this.guiro(0.055, 0.034, true);
      } else if (this.step % 4 === 2) {
        this.guiro(0.03, 0.02, false);
      }

      this.step++;
    }, track.tempo);
  }
}

window.audio = new RetroAudio();
