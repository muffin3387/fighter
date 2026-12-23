// ============================================================================
// SKY LEGENDS 3D - PROCEDURAL WEB AUDIO ENGINE (sound.js)
// ============================================================================
(function (global) {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.running = false;

      this.engOsc1 = null;
      this.engOsc2 = null;
      this.engOsc3 = null;
      this.engFilter = null;
      this.engGain = null;

      this.windSrc = null;
      this.windFilter = null;
      this.windGain = null;

      this.sirenOsc1 = null;
      this.sirenOsc2 = null;
      this.sirenFilter = null;
      this.sirenGain = null;

      this.noiseBuffer = null;
      this.lastFlakSoundTime = 0;
      this.lastAaSoundTime = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this._createNoiseBuffer();
    }

    _createNoiseBuffer() {
      if (!this.ctx || this.noiseBuffer) return;
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.ctx && this.running && this.muted) {
        const t = this.ctx.currentTime;
        this.engGain.gain.setTargetAtTime(0, t, 0.05);
        this.windGain.gain.setTargetAtTime(0, t, 0.05);
        this.sirenGain.gain.setTargetAtTime(0, t, 0.05);
      }
      return this.muted;
    }

    startEngine(specOrHeavy) {
      this.init();
      if (!this.ctx || this.running) return;
      this._createNoiseBuffer();

      const id = (specOrHeavy && specOrHeavy.id) ? specOrHeavy.id : '';
      const isQuad = (id === 'b29' || id === 'g5n2');
      const isHeavy = isQuad || specOrHeavy === true;

      this.engOsc1 = this.ctx.createOscillator();
      this.engOsc2 = this.ctx.createOscillator();
      this.engOsc3 = this.ctx.createOscillator();
      this.engFilter = this.ctx.createBiquadFilter();
      this.engGain = this.ctx.createGain();

      this.engOsc1.type = 'sawtooth';
      this.engOsc2.type = 'triangle';
      this.engOsc3.type = 'sawtooth';

      const base = isQuad ? 34 : 56;
      this.engOsc1.frequency.value = base;
      this.engOsc2.frequency.value = base * 2.01;
      this.engOsc3.frequency.value = isQuad ? base * 1.016 : base * 0.5;

      this.engFilter.type = 'lowpass';
      this.engFilter.frequency.value = isHeavy ? 200 : 260;
      this.engFilter.Q.value = 1.4;
      this.engGain.gain.value = this.muted ? 0 : 0.055;

      this.engOsc1.connect(this.engFilter);
      this.engOsc2.connect(this.engFilter);
      this.engOsc3.connect(this.engFilter);
      this.engFilter.connect(this.engGain);
      this.engGain.connect(this.ctx.destination);

      this.engOsc1.start();
      this.engOsc2.start();
      this.engOsc3.start();

      this.windSrc = this.ctx.createBufferSource();
      this.windSrc.buffer = this.noiseBuffer;
      this.windSrc.loop = true;

      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.value = 380;
      this.windFilter.Q.value = 0.8;

      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0;

      this.windSrc.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.ctx.destination);
      this.windSrc.start();

      this.sirenOsc1 = this.ctx.createOscillator();
      this.sirenOsc2 = this.ctx.createOscillator();
      this.sirenFilter = this.ctx.createBiquadFilter();
      this.sirenGain = this.ctx.createGain();

      this.sirenOsc1.type = 'sawtooth';
      this.sirenOsc2.type = 'sawtooth';
      this.sirenOsc1.frequency.value = 340;
      this.sirenOsc2.frequency.value = 350;

      this.sirenFilter.type = 'bandpass';
      this.sirenFilter.frequency.value = 820;
      this.sirenFilter.Q.value = 2.6;

      this.sirenGain.gain.value = 0;

      this.sirenOsc1.connect(this.sirenFilter);
      this.sirenOsc2.connect(this.sirenFilter);
      this.sirenFilter.connect(this.sirenGain);
      this.sirenGain.connect(this.ctx.destination);

      this.sirenOsc1.start();
      this.sirenOsc2.start();

      this.running = true;
    }

    updateEngine(throttle, speedRatio, specOrHeavy, diveSirenIntensity = 0) {
      if (!this.running || !this.ctx) return;
      const t = this.ctx.currentTime;
      const id = (specOrHeavy && specOrHeavy.id) ? specOrHeavy.id : '';
      const isQuad = (id === 'b29' || id === 'g5n2');
      const isHeavy = isQuad || specOrHeavy === true;

      const base = (isQuad ? 28 : 44) + throttle * 42 + speedRatio * 18;
      this.engOsc1.frequency.setTargetAtTime(base, t, 0.08);
      this.engOsc2.frequency.setTargetAtTime(base * 2.01, t, 0.08);
      this.engOsc3.frequency.setTargetAtTime(isQuad ? base * 1.016 : base * 0.5, t, 0.08);

      this.engFilter.frequency.setTargetAtTime((isHeavy ? 145 : 185) + throttle * 310, t, 0.08);
      this.engGain.gain.setTargetAtTime(this.muted ? 0 : (0.040 + throttle * 0.042), t, 0.08);

      const wGain = this.muted ? 0 : Math.max(0, (speedRatio - 0.35) * 0.045);
      this.windFilter.frequency.setTargetAtTime(260 + speedRatio * 750, t, 0.1);
      this.windGain.gain.setTargetAtTime(wGain, t, 0.1);

      if (this.sirenOsc1 && this.sirenGain) {
        const active = !this.muted && diveSirenIntensity > 0.05;
        const sGain = active ? diveSirenIntensity * 0.085 : 0;
        const sFreq = 260 + diveSirenIntensity * 620;
        this.sirenOsc1.frequency.setTargetAtTime(sFreq, t, 0.10);
        this.sirenOsc2.frequency.setTargetAtTime(sFreq * 1.024, t, 0.10);
        this.sirenFilter.frequency.setTargetAtTime(sFreq * 1.45, t, 0.10);
        this.sirenGain.gain.setTargetAtTime(sGain, t, 0.10);
      }
    }

    stopEngine() {
      if (!this.running) return;
      try {
        this.engOsc1.stop();
        this.engOsc2.stop();
        this.engOsc3.stop();
        this.windSrc.stop();
        this.sirenOsc1.stop();
        this.sirenOsc2.stop();
      } catch (e) {}
      this.running = false;
    }

    playGun(caliberOrCannon) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const is20 = caliberOrCannon === '20mm' || caliberOrCannon === true;
      const is12 = caliberOrCannon === '12.7mm';

      const dur = is20 ? 0.095 : is12 ? 0.08 : 0.06;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.28));

      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = is20 ? 440 : is12 ? 680 : 1080;
      filter.Q.value = is20 ? 1.0 : 1.3;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(is20 ? 0.15 : is12 ? 0.12 : 0.085, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      noise.connect(filter); filter.connect(gain); gain.connect(this.ctx.destination);
      noise.start(t);

      if (is20 || is12) {
        const thump = this.ctx.createOscillator(), tg = this.ctx.createGain();
        thump.type = 'sine'; thump.frequency.setValueAtTime(is20 ? 165 : 130, t);
        thump.frequency.exponentialRampToValueAtTime(40, t + 0.08);
        tg.gain.setValueAtTime(is20 ? 0.17 : 0.10, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        thump.connect(tg); tg.connect(this.ctx.destination);
        thump.start(t); thump.stop(t + 0.08);
      }
    }

    // Heavy Carrier 5-inch / 12.7cm Flak Skyburst Sound (Deep Thump + Shrapnel Crackle)
    playFlakBurst(proximity = 0.5) {
      if (this.muted || !this.ctx || proximity <= 0.05) return;
      const t = this.ctx.currentTime;
      if (t - this.lastFlakSoundTime < 0.14) return;
      this.lastFlakSoundTime = t;

      const dur = 0.34;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));

      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320 + proximity * 680, t);
      filter.frequency.exponentialRampToValueAtTime(90, t + dur);

      const g = this.ctx.createGain();
      const vol = Math.min(0.18, proximity * 0.18);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      src.connect(filter); filter.connect(g); g.connect(this.ctx.destination);
      src.start(t);

      const sub = this.ctx.createOscillator(), sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(115 + proximity * 45, t);
      sub.frequency.exponentialRampToValueAtTime(36, t + 0.18);
      sg.gain.setValueAtTime(vol * 0.9, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      sub.connect(sg); sg.connect(this.ctx.destination);
      sub.start(t); sub.stop(t + 0.19);
    }

    // Carrier 40mm Bofors / 25mm Rhythmic Autocannon Fire
    playAaFire(proximity = 0.5) {
      if (this.muted || !this.ctx || proximity <= 0.1) return;
      const t = this.ctx.currentTime;
      if (t - this.lastAaSoundTime < 0.09) return;
      this.lastAaSoundTime = t;

      const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210 + Math.random() * 35, t);
      osc.frequency.exponentialRampToValueAtTime(62, t + 0.065);
      g.gain.setValueAtTime(proximity * 0.055, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.07);
    }

    playBombDrop() {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(680, t); osc.frequency.exponentialRampToValueAtTime(210, t + 0.75);
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.75);
    }

    playHitConfirm(isCrit) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isCrit ? 1280 : 880, t);
      osc.frequency.exponentialRampToValueAtTime(isCrit ? 1820 : 620, t + 0.06);
      g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.07);
    }

    playExplosion(isBig = false) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const dur = isBig ? 0.95 : 0.55;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(isBig ? 340 : 440, t);
      f.frequency.exponentialRampToValueAtTime(45, t + dur * 0.92);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(isBig ? 0.36 : 0.26, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.95);
      src.connect(f); f.connect(g); g.connect(this.ctx.destination);
      src.start(t);
    }

    playAlarm(type) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
      if (type === 'fire') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, t); osc.frequency.setValueAtTime(660, t + 0.09);
        g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.20);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(t); osc.stop(t + 0.20);
      } else {
        osc.type = 'triangle'; osc.frequency.setValueAtTime(520, t);
        g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(t); osc.stop(t + 0.12);
      }
    }

    playTone(freq, dur = 0.12) {
      this.init();
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + dur);
    }
  }

  global.SkyAudio = new SoundEngine();
})(window);