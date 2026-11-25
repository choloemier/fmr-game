// ============================================================
// F.M.R. GAME - 8-BIT CHIPTUNE SYNTH & SFX ENGINE (8 STAGES)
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
    this.tone(523, 0.07, 'square', 0.08);
    setTimeout(() => this.tone(784, 0.11, 'square', 0.08), 60);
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
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, idx) => {
      setTimeout(() => this.tone(n, 0.14, 'square', 0.09), idx * 100);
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

  playBGM(trackName) {
    this.currentTrack = trackName;
    this.stopBGM();
    if (this.muted) return;

    const tracks = {
      title: {
        tempo: 165,
        notes: [262, 330, 392, 523, 392, 330, 294, 349, 440, 523, 440, 349, 247, 330, 392, 494]
      },
      moto: {
        tempo: 135,
        notes: [220, 220, 330, 294, 262, 220, 196, 247, 220, 220, 392, 349, 330, 294, 262, 247]
      },
      pollo: {
        tempo: 115,
        notes: [330, 392, 440, 330, 494, 440, 392, 330, 294, 349, 440, 294, 523, 494, 440, 392]
      },
      makis: {
        tempo: 150,
        notes: [196, 233, 262, 277, 262, 233, 196, 175, 196, 233, 294, 277, 262, 233, 220, 196]
      },
      clase: {
        tempo: 175,
        notes: [262, 0, 330, 0, 392, 330, 294, 0, 262, 0, 349, 0, 330, 294, 247, 0]
      },
      discord: {
        tempo: 130,
        notes: [294, 349, 440, 349, 294, 440, 523, 440, 262, 330, 392, 330, 247, 294, 392, 330]
      },
      sillas: {
        tempo: 140,
        notes: [262, 330, 392, 330, 440, 392, 330, 294, 262, 330, 392, 523, 494, 440, 392, 330]
      },
      obra: {
        tempo: 185,
        notes: [220, 0, 262, 0, 247, 0, 196, 0, 220, 262, 330, 0, 294, 0, 247, 0]
      },
      duelo: {
        tempo: 110,
        notes: [220, 262, 330, 440, 392, 330, 294, 262, 247, 294, 349, 494, 440, 392, 330, 247]
      }
    };

    const track = tracks[trackName] || tracks.title;
    this.step = 0;
    this.bgmTimer = setInterval(() => {
      if (this.muted) return;
      const n = track.notes[this.step % track.notes.length];
      if (n > 0) {
        this.tone(n, (track.tempo / 1000) * 0.85, 'square', 0.032);
        if (this.step % 4 === 0) {
          this.tone(n / 2, (track.tempo / 1000) * 0.9, 'triangle', 0.045);
        }
      }
      this.step++;
    }, track.tempo);
  }
}

window.audio = new RetroAudio();
