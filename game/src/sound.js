// Emberline sound: a tiny WebAudio synth — card whooshes, hits, mends,
// combo chimes and win/lose flourishes. No audio files, starts on first tap.

export class SoundSynth {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  wake() {
    if (!this.context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context && this.context.state === 'suspended') this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, { type = 'sine', dur = 0.18, gain = 0.16, slide = 0, delay = 0 } = {}) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const amp = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), start + dur);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp).connect(this.context.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  noise({ dur = 0.16, gain = 0.12, from = 900, to = 240, delay = 0 } = {}) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + delay;
    const length = Math.max(1, Math.floor(this.context.sampleRate * dur));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + dur);
    const amp = this.context.createGain();
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    source.connect(filter).connect(amp).connect(this.context.destination);
    source.start(start);
  }

  play(name) {
    if (!this.context || this.muted) return;
    switch (name) {
      case 'deal': this.noise({ dur: 0.1, gain: 0.05, from: 1600, to: 700 }); break;
      case 'play': this.noise({ dur: 0.18, gain: 0.13, from: 700, to: 1900 }); break;
      case 'hit': this.tone(150, { type: 'triangle', dur: 0.22, gain: 0.3, slide: -80 });
        this.noise({ dur: 0.14, gain: 0.16, from: 500, to: 140 }); break;
      case 'blocked': this.tone(420, { type: 'square', dur: 0.1, gain: 0.07, slide: -120 }); break;
      case 'guard': this.tone(330, { type: 'triangle', dur: 0.2, gain: 0.14, slide: 140 }); break;
      case 'heal': [523, 659, 784].forEach((f, i) => this.tone(f, { dur: 0.24, gain: 0.1, delay: i * 0.07 })); break;
      case 'snuff': this.noise({ dur: 0.24, gain: 0.18, from: 2400, to: 500 });
        this.tone(880, { dur: 0.16, gain: 0.08, slide: -520, delay: 0.03 }); break;
      case 'resonance': [660, 880].forEach((f, i) => this.tone(f, { type: 'triangle', dur: 0.2, gain: 0.13, delay: i * 0.06 })); break;
      case 'weave': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, { type: 'triangle', dur: 0.26, gain: 0.12, delay: i * 0.075 })); break;
      case 'denied': this.tone(190, { type: 'square', dur: 0.12, gain: 0.08, slide: -50 }); break;
      case 'turn': this.tone(392, { type: 'triangle', dur: 0.16, gain: 0.1 }); break;
      case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) =>
        this.tone(f, { type: 'triangle', dur: 0.42, gain: 0.15, delay: i * 0.13 })); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) =>
        this.tone(f, { type: 'triangle', dur: 0.44, gain: 0.14, delay: i * 0.17 })); break;
      default: break;
    }
  }
}
