// Realistic Bioacoustic Animal Voice & Room Foley Synthesizer for www.biddyboo.co.uk (V1.4)
// Uses Source-Filter Vocal Tract Modeling (glottal harmonic source + breath turbulence +
// dynamic multi-formant vowel resonators + warm living-room early reflections).
// Zero external audio files — runs natively in any browser on file:// or HTTPS!
//
// Distinct individual voices:
//   - Rani   (Queen Tortie):   Clear silky expressive female meow, assertive scold meow, velvety purr
//   - Raja   (Playful Tabby):  Inquisitive trilled chirrup ("prrr-ip?"), perky meow, bird chatter, startled yelp
//   - Billie (Old Black Tom):  Deep gravelly baritone tomcat mrow, calm warning grumble, deep engine purr
//   - Milo   (Chihuahua):      Crisp percussive small-dog barks (non-squeaky!), excited yip-arf, startled yelp, soft whimper

(function (global) {

class SoundFx {
  constructor() {
    this.enabled = false;
    this.ctx = null;
    this._buses = new WeakMap();
    this._lastAutoTime = new Map();
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) this._ensureCtx();
    return this.enabled;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Build (and cache per AudioContext / OfflineAudioContext) our warm acoustic bus:
  //   Master Input -> Gentle Warm Lowpass (5.6kHz) -> Soft Compressor -> Dry + Subtle Living-Room Reverb -> Destination
  _getBus(ctx) {
    let bus = this._buses.get(ctx);
    if (bus) return bus;

    const sampleRate = ctx.sampleRate || 44100;

    // 1. Pre-generated 2-second white noise buffer (reused for breath, purrs, bark transients & foley)
    const noiseLen = Math.floor(sampleRate * 2.0);
    const noiseBuf = ctx.createBuffer(1, noiseLen, sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      nd[i] = Math.random() * 2 - 1;
    }

    // 2. Pre-generated smooth pink/brown-tilted breath buffer (softer, organic airflow texture)
    const pinkBuf = ctx.createBuffer(1, noiseLen, sampleRate);
    const pd = pinkBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < noiseLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.16;
      b6 = white * 0.115926;
    }

    // 3. Soft realistic mammalian glottal PeriodicWave (rich warm lower harmonics, gentle natural rolloff)
    // Sounds vastly warmer and more organic than raw sawtooth/triangle!
    const numH = 24;
    const real = new Float32Array(numH);
    const imag = new Float32Array(numH);
    for (let k = 1; k < numH; k++) {
      // Natural LF-model glottal spectrum (~ -10 to -12 dB/octave decay with slight phase richness)
      imag[k] = Math.pow(k, -1.28) * (k === 1 ? 1.0 : (k === 2 ? 0.92 : 0.82));
      real[k] = (k % 2 === 0 ? 0.12 : -0.08) * Math.pow(k, -1.4);
    }
    const glottalWave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });

    // Slightly brighter/raspier glottal wave for barks & gravelly tomcat vocals
    const rReal = new Float32Array(numH);
    const rImag = new Float32Array(numH);
    for (let k = 1; k < numH; k++) {
      rImag[k] = Math.pow(k, -0.98) * (1 + 0.12 * Math.sin(k * 1.3));
      rReal[k] = 0.14 * Math.pow(k, -1.15);
    }
    const barkWave = ctx.createPeriodicWave(rReal, rImag, { disableNormalization: false });

    // 4. Tiny cozy wooden-floor living room impulse response (0.14s soft warm decay)
    const irLen = Math.floor(sampleRate * 0.14);
    const irBuf = ctx.createBuffer(2, irLen, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const chData = irBuf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < irLen; i++) {
        const t = i / irLen;
        const env = Math.pow(1 - t, 3.2);
        const raw = (Math.random() * 2 - 1) * env;
        lp = lp * 0.72 + raw * 0.28; // warm muffled room walls/sofa absorption
        chData[i] = lp * 0.45;
      }
      // Subtle crisp floor/wall early taps
      const t1 = Math.floor(sampleRate * (0.008 + ch * 0.002));
      const t2 = Math.floor(sampleRate * (0.019 + ch * 0.003));
      if (t1 < irLen) chData[t1] += 0.28;
      if (t2 < irLen) chData[t2] += 0.15;
    }

    // 5. Master acoustic chain
    const input = ctx.createGain();
    input.gain.value = 0.92;

    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 5400;
    warmth.Q.value = 0.55;

    const dcBlock = ctx.createBiquadFilter();
    dcBlock.type = 'highpass';
    dcBlock.frequency.value = 34;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.004;
    comp.release.value = 0.12;

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.92;

    const convolver = ctx.createConvolver();
    convolver.buffer = irBuf;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.14;

    input.connect(dcBlock);
    dcBlock.connect(warmth);
    warmth.connect(comp);
    comp.connect(dryGain).connect(ctx.destination);
    comp.connect(convolver).connect(wetGain).connect(ctx.destination);

    bus = { input, noiseBuf, pinkBuf, glottalWave, barkWave };
    this._buses.set(ctx, bus);
    return bus;
  }

  // Resolve target AudioContext (supports live playback AND offline verification rendering!)
  _resolve(opts = {}) {
    if (opts && opts.ctx) {
      return { ctx: opts.ctx, now: opts.time ?? opts.ctx.currentTime, bus: this._getBus(opts.ctx) };
    }
    if (!this.enabled) return null;
    const ctx = this._ensureCtx();
    if (!ctx) return null;
    return { ctx, now: ctx.currentTime, bus: this._getBus(ctx) };
  }

  // Prevent autonomous chatter from overlapping chaotically (user clicks pass forced: true)
  _allowVoice(key, minGapSec, opts) {
    if (opts && opts.ctx) return true;
    const now = performance.now() / 1000;
    if (opts && opts.forced) {
      this._lastAutoTime.set(key, now);
      return true;
    }
    const prev = this._lastAutoTime.get(key) || 0;
    if (now - prev < minGapSec) return false;
    this._lastAutoTime.set(key, now);
    return true;
  }

  // Helper: schedule a smooth multi-point exponential curve on an AudioParam
  _scheduleCurve(param, now, points) {
    param.setValueAtTime(Math.max(0.0001, points[0][1]), now + points[0][0]);
    for (let i = 1; i < points.length; i++) {
      const [t, val] = points[i];
      param.exponentialRampToValueAtTime(Math.max(0.0001, val), now + t);
    }
  }

  // Helper: schedule linear multi-point gain envelope
  _scheduleLinear(param, now, points) {
    param.setValueAtTime(points[0][1], now + points[0][0]);
    for (let i = 1; i < points.length; i++) {
      param.linearRampToValueAtTime(points[i][1], now + points[i][0]);
    }
  }

  // Core vocal-tract synthesizer: routes glottal excitation + breath airflow through
  // 3 parallel dynamic formant resonators (F1 mouth opening, F2 vowel front/back, F3 timbre/nasality)
  _synthVocalTract(env, cfg) {
    const { ctx, now, bus } = env;
    const dur = cfg.dur;
    const end = now + dur + 0.04;
    const detuneJit = cfg.jitter ?? (0.96 + Math.random() * 0.08);

    // Master voice output envelope
    const voiceOut = ctx.createGain();
    this._scheduleLinear(voiceOut.gain, now, cfg.ampCurve);
    voiceOut.connect(bus.input);

    // 1. Primary glottal vocal cord oscillator
    const srcMix = ctx.createGain();
    srcMix.gain.value = 1.0;

    const osc = ctx.createOscillator();
    osc.setPeriodicWave(cfg.roughWave ? bus.barkWave : bus.glottalWave);
    this._scheduleCurve(
      osc.frequency,
      now,
      cfg.pitchCurve.map(([t, f]) => [t, f * detuneJit])
    );

    // Organic pitch vibrato / micro-warble (makes vocals feel alive, never robotic!)
    if (cfg.vibratoHz && cfg.vibratoDepth) {
      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      vib.frequency.setValueAtTime(cfg.vibratoHz, now);
      vibG.gain.setValueAtTime(cfg.vibratoDepth, now);
      vib.connect(vibG).connect(osc.frequency);
      vib.start(now);
      vib.stop(end);
    }

    // Optional feline trill or canine bark-rasp amplitude modulation
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(cfg.voiceLevel ?? 1.0, now);
    if (cfg.trillHz && cfg.trillDepth) {
      const trill = ctx.createOscillator();
      const trillG = ctx.createGain();
      trill.type = 'sine';
      trill.frequency.setValueAtTime(cfg.trillHz, now);
      trillG.gain.setValueAtTime(cfg.trillDepth, now);
      if (cfg.trillEnd) {
        trillG.gain.setValueAtTime(cfg.trillDepth, now + Math.max(0.01, cfg.trillEnd - 0.03));
        trillG.gain.linearRampToValueAtTime(0.0, now + cfg.trillEnd);
      }
      trill.connect(trillG).connect(oscGain.gain);
      trill.start(now);
      trill.stop(end);
    }

    osc.connect(oscGain).connect(srcMix);
    osc.start(now);
    osc.stop(end);

    // Optional sub-octave chest body warmth (especially lovely for Billie & barks!)
    if (cfg.subLevel && cfg.subLevel > 0) {
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      this._scheduleCurve(
        sub.frequency,
        now,
        cfg.pitchCurve.map(([t, f]) => [t, f * 0.5 * detuneJit])
      );
      const subG = ctx.createGain();
      subG.gain.value = cfg.subLevel;
      sub.connect(subG).connect(srcMix);
      sub.start(now);
      sub.stop(end);
    }

    // 2. Breathy glottal aspiration noise (pink noise filtered to match throat/muzzle airflow)
    if (cfg.breathLevel && cfg.breathLevel > 0) {
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = cfg.whiteBreath ? bus.noiseBuf : bus.pinkBuf;
      nSrc.loop = true;

      const nFilt = ctx.createBiquadFilter();
      nFilt.type = 'bandpass';
      nFilt.frequency.setValueAtTime(cfg.breathFreq || 1600, now);
      nFilt.Q.value = cfg.breathQ || 0.9;

      const nGain = ctx.createGain();
      if (cfg.breathCurve) {
        this._scheduleLinear(nGain.gain, now, cfg.breathCurve);
      } else {
        nGain.gain.setValueAtTime(cfg.breathLevel, now);
      }

      nSrc.connect(nFilt).connect(nGain).connect(srcMix);
      nSrc.start(now, Math.random() * 1.2);
      nSrc.stop(end);
    }

    // 3. Parallel 3-Formant Vocal Tract Bank (F1, F2, F3)
    for (const fm of cfg.formants) {
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.Q.value = fm.q;
      this._scheduleCurve(filt.frequency, now, fm.curve);

      const fGain = ctx.createGain();
      fGain.gain.value = fm.gain;

      srcMix.connect(filt).connect(fGain).connect(voiceOut);
    }

    // Optional slight direct low-passed chest fundamental bleed (gives natural body!)
    if (cfg.chestBleed) {
      const chestLp = ctx.createBiquadFilter();
      chestLp.type = 'lowpass';
      chestLp.frequency.value = cfg.chestFreq || 480;
      const chestG = ctx.createGain();
      chestG.gain.value = cfg.chestBleed;
      srcMix.connect(chestLp).connect(chestG).connect(voiceOut);
    }
  }

  // =========================================================================
  // 1. INDIVIDUAL CAT MEOWS (Rani, Raja, Billie — each unmistakably unique!)
  // =========================================================================
  playMeow(who = 'rani', opts = {}) {
    // Back-compat: if a legacy numeric pitch was passed, infer character gracefully
    if (typeof who === 'number') {
      who = who >= 650 ? 'rani' : (who < 420 ? 'billie' : 'raja');
    }
    if (!this._allowVoice(`meow_${who}`, 0.55, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;

    if (who === 'billie') {
      // BILLIE: Low, warm, slightly gravelly old-tomcat baritone "mrr-ow..." (~0.38s)
      this._synthVocalTract(env, {
        dur: 0.38,
        roughWave: true,
        pitchCurve: [
          [0.00, 220],
          [0.08, 275],
          [0.18, 260],
          [0.36, 195],
        ],
        ampCurve: [
          [0.00, 0.00],
          [0.05, 0.24],
          [0.16, 0.30],
          [0.29, 0.20],
          [0.38, 0.00],
        ],
        vibratoHz: 4.5,
        vibratoDepth: 5.5,
        trillHz: 29,
        trillDepth: 0.28,
        trillEnd: 0.14, // slight warm tomcat throat rumble on onset!
        subLevel: 0.22,
        breathLevel: 0.22,
        breathFreq: 1100,
        breathQ: 0.8,
        chestBleed: 0.28,
        chestFreq: 380,
        formants: [
          // Deeper, longer vocal tract -> lower F1/F2 formants!
          { q: 3.4, gain: 1.45, curve: [[0.00, 360], [0.11, 660], [0.24, 520], [0.38, 340]] },
          { q: 4.2, gain: 0.95, curve: [[0.00, 960], [0.12, 1480], [0.25, 1080], [0.38, 860]] },
          { q: 5.0, gain: 0.35, curve: [[0.00, 2200], [0.14, 2450], [0.38, 2050]] },
        ],
      });
      return;
    }

    if (who === 'raja') {
      // RAJA: Short, perky, curious male tabby "mrrow?" with subtle upward tail (~0.33s)
      this._synthVocalTract(env, {
        dur: 0.33,
        pitchCurve: [
          [0.00, 385],
          [0.09, 495],
          [0.21, 445],
          [0.31, 470],
        ],
        ampCurve: [
          [0.00, 0.00],
          [0.04, 0.22],
          [0.14, 0.27],
          [0.26, 0.18],
          [0.33, 0.00],
        ],
        vibratoHz: 6.2,
        vibratoDepth: 7,
        trillHz: 28,
        trillDepth: 0.35,
        trillEnd: 0.11, // playful tabby rolling "mrr-" onset
        subLevel: 0.08,
        breathLevel: 0.24,
        breathFreq: 1750,
        breathQ: 0.9,
        chestBleed: 0.18,
        chestFreq: 520,
        formants: [
          { q: 3.8, gain: 1.40, curve: [[0.00, 420], [0.10, 820], [0.22, 620], [0.33, 460]] },
          { q: 4.5, gain: 1.05, curve: [[0.00, 1250], [0.11, 1980], [0.24, 1280], [0.33, 1120]] },
          { q: 5.5, gain: 0.40, curve: [[0.00, 2750], [0.14, 3050], [0.33, 2650]] },
        ],
      });
      return;
    }

    // RANI (default): Silky, expressive, unmistakable regal female feline "Mee-aow!" (~0.42s)
    this._synthVocalTract(env, {
      dur: 0.42,
      pitchCurve: [
        [0.00, 465],
        [0.07, 545],
        [0.15, 595],
        [0.28, 515],
        [0.40, 420],
      ],
      ampCurve: [
        [0.00, 0.00],
        [0.045, 0.20],
        [0.14, 0.30],
        [0.28, 0.22],
        [0.42, 0.00],
      ],
      vibratoHz: 5.8,
      vibratoDepth: 8.5,
      subLevel: 0.06,
      breathLevel: 0.26,
      breathFreq: 2100,
      breathQ: 0.95,
      chestBleed: 0.16,
      chestFreq: 560,
      formants: [
        // Classic feline "mm -> ee -> aa -> oow" mouth glide!
        { q: 4.0, gain: 1.45, curve: [[0.00, 410], [0.09, 680], [0.18, 920], [0.32, 560], [0.42, 390]] },
        { q: 4.8, gain: 1.15, curve: [[0.00, 1320], [0.10, 2180], [0.20, 1740], [0.34, 1120], [0.42, 980]] },
        { q: 5.5, gain: 0.42, curve: [[0.00, 2900], [0.14, 3300], [0.42, 2750]] },
      ],
    });
  }

  // RANI'S LOUD SCOLDING MEOW ("MEOW!!!" — sends Milo bolting under the sofa!)
  playLoudMeow(who = 'rani', opts = {}) {
    if (!this._allowVoice(`loud_${who}`, 0.4, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;

    this._synthVocalTract(env, {
      dur: 0.46,
      roughWave: true,
      pitchCurve: [
        [0.00, 520],
        [0.07, 680],
        [0.19, 645],
        [0.34, 525],
        [0.45, 445],
      ],
      ampCurve: [
        [0.00, 0.00],
        [0.03, 0.34],
        [0.18, 0.38],
        [0.34, 0.26],
        [0.46, 0.00],
      ],
      vibratoHz: 6.8,
      vibratoDepth: 11,
      trillHz: 34,
      trillDepth: 0.22,
      trillEnd: 0.16, // assertive feline scold edge
      subLevel: 0.10,
      breathLevel: 0.32,
      breathFreq: 2250,
      breathQ: 0.85,
      chestBleed: 0.18,
      chestFreq: 620,
      formants: [
        { q: 3.6, gain: 1.55, curve: [[0.00, 480], [0.09, 1020], [0.22, 940], [0.38, 560], [0.46, 420]] },
        { q: 4.4, gain: 1.25, curve: [[0.00, 1450], [0.10, 2320], [0.24, 1820], [0.40, 1180], [0.46, 1020]] },
        { q: 5.2, gain: 0.48, curve: [[0.00, 3000], [0.14, 3450], [0.46, 2850]] },
      ],
    });
  }

  // =========================================================================
  // 2. RAJA'S SIGNATURE PLAYFUL CAT TRILL / CHIRRUP ("prrr-ip?!") & CHATTER
  // =========================================================================
  playChirp(who = 'raja', opts = {}) {
    if (!this._allowVoice(`chirp_${who}`, 0.4, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;

    // Classic affectionate/playful cat trill ("mrrr-ip?!") — short, musical, utterly cat-like!
    const base = who === 'rani' ? 460 : (who === 'billie' ? 270 : 385);
    this._synthVocalTract(env, {
      dur: 0.28,
      pitchCurve: [
        [0.00, base * 0.90],
        [0.12, base * 1.12],
        [0.24, base * 1.46],
        [0.28, base * 1.38],
      ],
      ampCurve: [
        [0.00, 0.00],
        [0.04, 0.24],
        [0.18, 0.28],
        [0.28, 0.00],
      ],
      trillHz: 27,
      trillDepth: 0.48,
      trillEnd: 0.17, // purring tongue roll opening into bright questioning "ip!"
      subLevel: 0.08,
      breathLevel: 0.22,
      breathFreq: 1800,
      breathQ: 1.0,
      chestBleed: 0.22,
      chestFreq: 540,
      formants: [
        { q: 4.0, gain: 1.45, curve: [[0.00, 380], [0.15, 620], [0.26, 860]] },
        { q: 4.8, gain: 1.05, curve: [[0.00, 1180], [0.16, 1750], [0.26, 2150]] },
        { q: 5.5, gain: 0.35, curve: [[0.00, 2600], [0.26, 3000]] },
      ],
    });
  }

  // RAJA'S BIRDWATCHING "EK-EK-EK" CHATTER!
  playChatter(opts = {}) {
    if (!this._allowVoice('chatter', 1.2, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const offsets = [0, 0.105, 0.215];
    offsets.forEach((off, idx) => {
      const subEnv = { ctx: env.ctx, now: env.now + off, bus: env.bus };
      const f0 = 490 + idx * 25;
      this._synthVocalTract(subEnv, {
        dur: 0.068,
        roughWave: true,
        jitter: 1.0,
        pitchCurve: [[0.00, f0], [0.03, f0 * 1.15], [0.065, f0 * 0.85]],
        ampCurve: [[0.00, 0.00], [0.012, 0.20], [0.045, 0.14], [0.068, 0.00]],
        breathLevel: 0.35,
        breathFreq: 2100,
        breathQ: 1.2,
        formants: [
          { q: 4.5, gain: 1.3, curve: [[0.00, 750], [0.065, 620]] },
          { q: 5.0, gain: 1.1, curve: [[0.00, 1950], [0.065, 1600]] },
        ],
      });
    });
  }

  // RAJA'S STARTLED CAT SPOOK YELP ("mr-EK!!" — realistic startled cat, NOT a cartoon spring!)
  playSpook(who = 'raja', opts = {}) {
    if (!this._allowVoice(`spook_${who}`, 0.35, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;

    // 1. Sudden startled feline "mr-EK!" vocal jump
    this._synthVocalTract(env, {
      dur: 0.22,
      roughWave: true,
      pitchCurve: [
        [0.00, 410],
        [0.045, 690],
        [0.12, 620],
        [0.21, 460],
      ],
      ampCurve: [
        [0.00, 0.00],
        [0.018, 0.30],
        [0.09, 0.25],
        [0.22, 0.00],
      ],
      trillHz: 34,
      trillDepth: 0.22,
      trillEnd: 0.07,
      breathLevel: 0.42,
      whiteBreath: true,
      breathFreq: 2200,
      breathQ: 0.9,
      breathCurve: [[0.00, 0.0], [0.015, 0.45], [0.08, 0.16], [0.22, 0.0]],
      formants: [
        { q: 3.5, gain: 1.4, curve: [[0.00, 620], [0.05, 1020], [0.21, 640]] },
        { q: 4.2, gain: 1.1, curve: [[0.00, 1550], [0.06, 2280], [0.21, 1450]] },
        { q: 5.0, gain: 0.4, curve: [[0.00, 2900], [0.21, 2600]] },
      ],
    });

    // 2. Soft quick paw-launch floor thump (makes the vertical jump feel physical!)
    const { ctx, now, bus } = env;
    const thump = ctx.createOscillator();
    const tG = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(145, now);
    thump.frequency.exponentialRampToValueAtTime(52, now + 0.065);
    tG.gain.setValueAtTime(0.16, now);
    tG.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    thump.connect(tG).connect(bus.input);
    thump.start(now);
    thump.stop(now + 0.08);
  }

  // Backward-compatible alias for playBoing -> now plays Raja's realistic spook yelp!
  playBoing(opts = {}) {
    this.playSpook('raja', opts);
  }

  // =========================================================================
  // 3. BILLIE'S STOIC TOMCAT WARNING GRUMBLE ("HMPH." — warding Milo off!)
  // =========================================================================
  playGrumble(who = 'billie', opts = {}) {
    if (!this._allowVoice(`grumble_${who}`, 0.5, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;

    // Deep, calm, authoritative closed-mouth tomcat "mrr-mmph" (~0.34s)
    this._synthVocalTract(env, {
      dur: 0.34,
      roughWave: true,
      pitchCurve: [
        [0.00, 158],
        [0.08, 188],
        [0.20, 165],
        [0.33, 132],
      ],
      ampCurve: [
        [0.00, 0.00],
        [0.05, 0.28],
        [0.20, 0.26],
        [0.34, 0.00],
      ],
      trillHz: 26,
      trillDepth: 0.34,
      subLevel: 0.35,
      breathLevel: 0.20,
      breathFreq: 680,
      breathQ: 0.8,
      chestBleed: 0.42,
      chestFreq: 310,
      formants: [
        { q: 3.0, gain: 1.35, curve: [[0.00, 290], [0.12, 410], [0.33, 280]] },
        { q: 3.8, gain: 0.72, curve: [[0.00, 820], [0.14, 980], [0.33, 740]] },
      ],
    });
  }

  // =========================================================================
  // 4. REALISTIC BREATHY CAT PURRS (Rani silky, Raja light, Billie deep engine!)
  // =========================================================================
  playPurr(who = 'rani', opts = {}) {
    if (!this._allowVoice(`purr_${who}`, 0.5, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    // Individual purr physics:
    //   Billie: big chunky 21.5 Hz deep chest rumble
    //   Rani:   warm velvety 25 Hz purr
    //   Raja:   light nimble 27.5 Hz purr
    const profile = who === 'billie'
      ? { rate: 21.5, chestF: 92, throatF: 215, level: 0.36, dur: 0.84 }
      : (who === 'raja'
        ? { rate: 27.5, chestF: 128, throatF: 310, level: 0.28, dur: 0.72 }
        : { rate: 24.8, chestF: 112, throatF: 265, level: 0.31, dur: 0.78 });

    const dur = profile.dur;
    const end = now + dur + 0.05;

    // Real cat purrs have a gentle inhale phase (~48%) + softer deeper exhale phase (~52%)!
    const breathEnv = ctx.createGain();
    this._scheduleLinear(breathEnv.gain, now, [
      [0.00, 0.00],
      [0.09, profile.level],
      [0.34, profile.level * 0.92],
      [0.42, profile.level * 0.28], // tiny natural breath turn!
      [0.52, profile.level * 0.82],
      [dur - 0.14, profile.level * 0.60],
      [dur, 0.00],
    ]);
    breathEnv.connect(bus.input);

    // Diaphragmatic pulse-train AM gate (21–27 Hz gentle rhythmic pulsation, NEVER buzz!)
    const pulseGate = ctx.createGain();
    pulseGate.gain.setValueAtTime(0.55, now);

    const pulseLfo = ctx.createOscillator();
    pulseLfo.type = 'sine';
    pulseLfo.frequency.setValueAtTime(profile.rate, now);
    pulseLfo.frequency.linearRampToValueAtTime(profile.rate * 0.93, now + dur);

    const pulseDepth = ctx.createGain();
    pulseDepth.gain.value = 0.44;
    pulseLfo.connect(pulseDepth).connect(pulseGate.gain);
    pulseLfo.start(now);
    pulseLfo.stop(end);
    pulseGate.connect(breathEnv);

    // Layer A: Soft warm pink breath texture filtered through feline chest & throat cavities
    const nSrc = ctx.createBufferSource();
    nSrc.buffer = bus.pinkBuf;
    nSrc.loop = true;

    const chestBand = ctx.createBiquadFilter();
    chestBand.type = 'bandpass';
    chestBand.frequency.setValueAtTime(profile.chestF, now);
    chestBand.Q.value = 1.6;
    const chestG = ctx.createGain();
    chestG.gain.value = 2.4;

    const throatBand = ctx.createBiquadFilter();
    throatBand.type = 'bandpass';
    throatBand.frequency.setValueAtTime(profile.throatF, now);
    throatBand.frequency.linearRampToValueAtTime(profile.throatF * 0.88, now + dur);
    throatBand.Q.value = 1.9;
    const throatG = ctx.createGain();
    throatG.gain.value = 1.35;

    nSrc.connect(chestBand).connect(chestG).connect(pulseGate);
    nSrc.connect(throatBand).connect(throatG).connect(pulseGate);
    nSrc.start(now, Math.random() * 1.0);
    nSrc.stop(end);

    // Layer B: Soft low warm vocal-fold fundamental rumble (keeps purr audible on phone speakers!)
    const rumble = ctx.createOscillator();
    rumble.type = 'triangle';
    rumble.frequency.setValueAtTime(profile.rate * 2.0, now);
    rumble.frequency.linearRampToValueAtTime(profile.rate * 1.85, now + dur);

    const rumbleLp = ctx.createBiquadFilter();
    rumbleLp.type = 'lowpass';
    rumbleLp.frequency.value = 190;
    const rumbleG = ctx.createGain();
    rumbleG.gain.value = who === 'billie' ? 0.52 : 0.36;

    rumble.connect(rumbleLp).connect(rumbleG).connect(pulseGate);
    rumble.start(now);
    rumble.stop(end);
  }

  // =========================================================================
  // 5. MILO THE CHIHUAHUA'S REALISTIC SMALL-DOG VOICES (Zero Squeakiness!)
  // =========================================================================

  // Internal single realistic small-dog bark pulse ("Arf!" / "Ruff!" / "Yip!")
  _triggerSingleBark(env, offset, pitchScale = 1.0, energy = 1.0) {
    const subEnv = { ctx: env.ctx, now: env.now + offset, bus: env.bus };
    const { ctx, now, bus } = subEnv;
    const dur = 0.125;

    // 1. Percussive canine vocal-tract burst (short, punchy, breathy & resonant!)
    // True small-dog bark F0 sits around 340-480 Hz (NOT shrill 900 Hz!) with rich F1/F2 bark formants
    const f0 = 370 * pitchScale;
    this._synthVocalTract(subEnv, {
      dur,
      roughWave: true,
      jitter: 0.97 + Math.random() * 0.06,
      pitchCurve: [
        [0.000, f0 * 0.78],
        [0.022, f0 * 1.24],
        [0.065, f0 * 0.96],
        [0.120, f0 * 0.58],
      ],
      ampCurve: [
        [0.000, 0.00],
        [0.011, 0.36 * energy],
        [0.045, 0.30 * energy],
        [0.095, 0.11 * energy],
        [0.125, 0.00],
      ],
      trillHz: 46,
      trillDepth: 0.25, // crisp canine vocal cord grit/rasp!
      subLevel: 0.18,
      breathLevel: 0.58,
      whiteBreath: true,
      breathFreq: 1450,
      breathQ: 0.75,
      breathCurve: [
        [0.000, 0.00],
        [0.008, 0.85], // explosive "b/r" muzzle puff!
        [0.040, 0.45],
        [0.115, 0.00],
      ],
      chestBleed: 0.26,
      chestFreq: 480,
      formants: [
        // Canine bark mouth cavity ("a-r-f"): snappy opening then closing!
        { q: 2.8, gain: 1.50, curve: [[0.00, 620], [0.028, 960], [0.115, 580]] },
        { q: 3.4, gain: 1.10, curve: [[0.00, 1420], [0.032, 1860], [0.115, 1180]] },
        { q: 4.0, gain: 0.42, curve: [[0.00, 2650], [0.035, 3100], [0.115, 2200]] },
      ],
    });

    // 2. Tiny explosive lip/chest thump on the bark attack (gives authentic dog punch!)
    const punch = ctx.createOscillator();
    const pGain = ctx.createGain();
    punch.type = 'sine';
    punch.frequency.setValueAtTime(215 * pitchScale, now);
    punch.frequency.exponentialRampToValueAtTime(88, now + 0.045);
    pGain.gain.setValueAtTime(0.18 * energy, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
    punch.connect(pGain).connect(bus.input);
    punch.start(now);
    punch.stop(now + 0.06);
  }

  // MILO'S SIGNATURE ENERGETIC SMALL-DOG BARK ("Arf! Arf!")
  playBark(opts = {}) {
    if (!this._allowVoice('milo_bark', 0.45, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const count = opts.count ?? (Math.random() < 0.72 ? 2 : 1);
    this._triggerSingleBark(env, 0, 0.96 + Math.random() * 0.08, 0.95);
    if (count >= 2) {
      this._triggerSingleBark(env, 0.165, 1.08 + Math.random() * 0.08, 1.0);
    }
  }

  // MILO'S EXCITED PARTY-TRICK / PLAYTIME HAPPY BARK ("Yip-arf!" + tiny collar bell tint!)
  playHappyBark(opts = {}) {
    if (!this._allowVoice('milo_happy', 0.4, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;

    this._triggerSingleBark(env, 0, 1.08, 0.92);
    this._triggerSingleBark(env, 0.145, 1.18, 1.0);

    // Subtle delicate jingle of Milo's little green collar bell as he waves on 2 legs!
    const { ctx, now, bus } = env;
    [3380, 4520].forEach((freq, i) => {
      const bell = ctx.createOscillator();
      const bG = ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq, now + 0.03 + i * 0.012);
      bG.gain.setValueAtTime(0.0001, now + 0.03);
      bG.gain.linearRampToValueAtTime(0.016, now + 0.045);
      bG.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      bell.connect(bG).connect(bus.input);
      bell.start(now + 0.03);
      bell.stop(now + 0.24);
    });
  }

  // MILO'S STARTLED SMALL-DOG YELP ("YIPE!!" when Queen Rani roars MEOW!!!)
  playYelp(opts = {}) {
    if (!this._allowVoice('milo_yelp', 0.3, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;

    // Genuine crisp Chihuahua startled yelp: rapid rising-peaking-falling vocal cry (~0.21s)
    this._synthVocalTract(env, {
      dur: 0.21,
      roughWave: false,
      pitchCurve: [
        [0.000, 450],
        [0.045, 760],
        [0.105, 690],
        [0.195, 430],
      ],
      ampCurve: [
        [0.000, 0.00],
        [0.018, 0.30],
        [0.085, 0.25],
        [0.210, 0.00],
      ],
      vibratoHz: 9.0,
      vibratoDepth: 10,
      breathLevel: 0.34,
      breathFreq: 2150,
      breathQ: 1.0,
      chestBleed: 0.14,
      chestFreq: 600,
      formants: [
        { q: 3.6, gain: 1.45, curve: [[0.00, 680], [0.05, 1080], [0.20, 660]] },
        { q: 4.5, gain: 1.15, curve: [[0.00, 1650], [0.06, 2320], [0.20, 1480]] },
        { q: 5.0, gain: 0.38, curve: [[0.00, 3000], [0.20, 2600]] },
      ],
    });
  }

  // MILO'S SOFT NERVOUS WHIMPER (peeking under the sofa or backing away from Billie!)
  playWhimper(opts = {}) {
    if (!this._allowVoice('milo_whimper', 0.5, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;

    // Short endearing quiet nasal dog whine ("mmm-hnn...") (~0.26s)
    this._synthVocalTract(env, {
      dur: 0.26,
      roughWave: false,
      pitchCurve: [
        [0.00, 420],
        [0.10, 505],
        [0.24, 385],
      ],
      ampCurve: [
        [0.00, 0.00],
        [0.05, 0.16],
        [0.15, 0.17],
        [0.26, 0.00],
      ],
      vibratoHz: 7.5,
      vibratoDepth: 8,
      breathLevel: 0.18,
      breathFreq: 1650,
      breathQ: 1.4,
      chestBleed: 0.15,
      chestFreq: 480,
      formants: [
        { q: 5.5, gain: 1.35, curve: [[0.00, 520], [0.11, 640], [0.25, 480]] },
        { q: 6.0, gain: 0.85, curve: [[0.00, 1380], [0.11, 1620], [0.25, 1280]] },
      ],
    });
  }

  // Backward-compatible alias
  playYap(opts = {}) {
    this.playBark(opts);
  }

  // =========================================================================
  // 6. WARM REALISTIC ROOM FOLEY (Tennis Ball, Paw Bap, Mug Clink, Cat Flap)
  // =========================================================================

  // Milo's lime-yellow tennis ball bounce (warm hollow rubber thump + gentle muted toy puff!)
  playBallBounce(opts = {}) {
    if (!this._allowVoice('ball', 0.12, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    // Hollow rubber tennis-ball floor bounce thump
    const thud = ctx.createOscillator();
    const thudG = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(195, now);
    thud.frequency.exponentialRampToValueAtTime(84, now + 0.085);
    thudG.gain.setValueAtTime(0.24, now);
    thudG.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    thud.connect(thudG).connect(bus.input);
    thud.start(now);
    thud.stop(now + 0.10);

    // Subtle muffled fuzzy-ball air pop (warm mid-range, zero shrill whistle!)
    const pop = ctx.createOscillator();
    const popLp = ctx.createBiquadFilter();
    const popG = ctx.createGain();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(640, now + 0.01);
    pop.frequency.exponentialRampToValueAtTime(860, now + 0.045);
    pop.frequency.exponentialRampToValueAtTime(590, now + 0.09);
    popLp.type = 'lowpass';
    popLp.frequency.value = 1400;
    popG.gain.setValueAtTime(0.001, now + 0.01);
    popG.gain.linearRampToValueAtTime(0.055, now + 0.03);
    popG.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    pop.connect(popLp).connect(popG).connect(bus.input);
    pop.start(now + 0.01);
    pop.stop(now + 0.105);
  }

  // Backward-compatible alias
  playSqueak(opts = {}) {
    this.playBallBounce(opts);
  }

  // Soft padded paw swat / wooden knock
  playBap(opts = {}) {
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    // Soft padded paw slap transient
    const nSrc = ctx.createBufferSource();
    nSrc.buffer = bus.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(750, now);
    bp.Q.value = 1.2;
    const nG = ctx.createGain();
    nG.gain.setValueAtTime(0.18, now);
    nG.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    nSrc.connect(bp).connect(nG).connect(bus.input);
    nSrc.start(now, Math.random() * 0.5);
    nSrc.stop(now + 0.055);

    // Warm hollow wood tap body
    const wood = ctx.createOscillator();
    const wG = ctx.createGain();
    wood.type = 'triangle';
    wood.frequency.setValueAtTime(255, now);
    wood.frequency.exponentialRampToValueAtTime(98, now + 0.065);
    wG.gain.setValueAtTime(0.16, now);
    wG.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    wood.connect(wG).connect(bus.input);
    wood.start(now);
    wood.stop(now + 0.085);
  }

  // Realistic ceramic mug/item clink
  playClink(opts = {}) {
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [1240, 2140, 3290].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.006);
      const peak = i === 0 ? 0.075 : (i === 1 ? 0.05 : 0.025);
      gain.gain.setValueAtTime(peak, now + i * 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.14 + (2 - i) * 0.04);
      osc.connect(gain).connect(bus.input);
      osc.start(now + i * 0.006);
      osc.stop(now + 0.24);
    });
  }

  // Realistic swinging plastic cat-flap double click-clack!
  playFlap(opts = {}) {
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [0, 0.11].forEach((off, idx) => {
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = bus.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(idx === 0 ? 520 : 420, now + off);
      bp.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.16 : 0.11, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.055);
      nSrc.connect(bp).connect(g).connect(bus.input);
      nSrc.start(now + off, Math.random() * 0.5);
      nSrc.stop(now + off + 0.065);
    });
  }

  // =========================================================================
  // 7. KANDY'S HOUSEHOLD FOLEY (Front/Back Door Latch, Coffee, Sink, Keyboard)
  // =========================================================================

  // Realistic door handle click + warm wooden door swing open!
  playDoorOpen(opts = {}) {
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    // Crisp brass latch click
    const click = ctx.createOscillator();
    const cG = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(920, now);
    click.frequency.exponentialRampToValueAtTime(280, now + 0.03);
    cG.gain.setValueAtTime(0.16, now);
    cG.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    click.connect(cG).connect(bus.input);
    click.start(now);
    click.stop(now + 0.042);

    // Gentle soft air whoosh as door swings wide
    const air = ctx.createBufferSource();
    air.buffer = bus.pinkBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(360, now + 0.04);
    lp.frequency.exponentialRampToValueAtTime(520, now + 0.24);
    lp.Q.value = 1.4;
    const aG = ctx.createGain();
    aG.gain.setValueAtTime(0.001, now + 0.04);
    aG.gain.linearRampToValueAtTime(0.14, now + 0.12);
    aG.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    air.connect(lp).connect(aG).connect(bus.input);
    air.start(now + 0.04, Math.random() * 0.6);
    air.stop(now + 0.30);
  }

  // Soft wooden door click-shut!
  playDoorClose(opts = {}) {
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const thud = ctx.createOscillator();
    const tG = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(145, now);
    thud.frequency.exponentialRampToValueAtTime(58, now + 0.075);
    tG.gain.setValueAtTime(0.20, now);
    tG.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    thud.connect(tG).connect(bus.input);
    thud.start(now);
    thud.stop(now + 0.095);

    const latch = ctx.createOscillator();
    const lG = ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(760, now + 0.025);
    latch.frequency.exponentialRampToValueAtTime(340, now + 0.05);
    lG.gain.setValueAtTime(0.09, now + 0.025);
    lG.gain.exponentialRampToValueAtTime(0.001, now + 0.056);
    latch.connect(lG).connect(bus.input);
    latch.start(now + 0.025);
    latch.stop(now + 0.065);
  }

  // Warm kitchen coffee pour / espresso trickle
  playCoffeeBrew(opts = {}) {
    if (!this._allowVoice('coffee', 1.2, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const nSrc = ctx.createBufferSource();
    nSrc.buffer = bus.pinkBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.frequency.exponentialRampToValueAtTime(1480, now + 0.42);
    bp.Q.value = 2.0;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.08);
    g.gain.linearRampToValueAtTime(0.12, now + 0.34);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    nSrc.connect(bp).connect(g).connect(bus.input);
    nSrc.start(now, Math.random() * 0.8);
    nSrc.stop(now + 0.48);
  }

  // Gentle soapy water splash at kitchen sink
  playWaterSplash(opts = {}) {
    if (!this._allowVoice('sink', 1.2, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const nSrc = ctx.createBufferSource();
    nSrc.buffer = bus.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, now);
    bp.frequency.exponentialRampToValueAtTime(980, now + 0.28);
    bp.Q.value = 1.3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.095, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
    nSrc.connect(bp).connect(g).connect(bus.input);
    nSrc.start(now, Math.random() * 0.8);
    nSrc.stop(now + 0.32);
  }

  // Crisp subtle PC keyboard typing clicks
  playKeyClick(opts = {}) {
    if (!this._allowVoice('keys', 0.9, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [0, 0.075, 0.145].forEach((off) => {
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = bus.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200 + Math.random() * 600, now + off);
      bp.Q.value = 2.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.055, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.024);
      nSrc.connect(bp).connect(g).connect(bus.input);
      nSrc.start(now + off, Math.random() * 0.6);
      nSrc.stop(now + off + 0.03);
    });
  }

  // Cheerful holographic sparkle chime when double-clicking a wall portal (e.g. Marvel Card Vault!)
  playPortalOpen(opts = {}) {
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [1046.5, 1318.5, 1568.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      gain.gain.setValueAtTime(0.001, now + i * 0.045);
      gain.gain.linearRampToValueAtTime(0.085, now + i * 0.045 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.045 + 0.24);
      osc.connect(gain).connect(bus.input);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.26);
    });
  }

  // Classic warm 2-tone British home doorbell ("DING-DONG!" when a visitor arrives!)
  playDoorbell(opts = {}) {
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const notes = [
      { f: 659.25, t: 0.0, d: 0.36 },  // E5 "DING"
      { f: 523.25, t: 0.22, d: 0.48 }, // C5 "DONG"
    ];
    for (const n of notes) {
      [1, 2.01].forEach((mult, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f * mult, now + n.t);
        const amp = idx === 0 ? 0.14 : 0.04;
        g.gain.setValueAtTime(0.001, now + n.t);
        g.gain.linearRampToValueAtTime(amp, now + n.t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0005, now + n.t + n.d);
        osc.connect(g).connect(bus.input);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.03);
      });
    }
  }

  // Crisp foil trading-card booster pack tear/crinkle!
  playCardRip(opts = {}) {
    if (!this._allowVoice('card_rip', 0.8, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const nSrc = ctx.createBufferSource();
    nSrc.buffer = bus.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.exponentialRampToValueAtTime(4200, now + 0.16);
    bp.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    nSrc.connect(bp).connect(g).connect(bus.input);
    nSrc.start(now, Math.random() * 0.8);
    nSrc.stop(now + 0.20);
  }

  // Playful futuristic VR headset laser/whoosh chirp!
  playVrWhoosh(opts = {}) {
    if (!this._allowVoice('vr_fx', 1.1, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.22);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.24);
    osc.connect(g).connect(bus.input);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  // Punchy 4-on-the-floor disco bar (kick + hi-hat + funky octave bass + retro disco chord stab!) for Gavin's party!
  playDiscoBar(opts = {}) {
    if (!this._allowVoice('disco_bar', 1.4, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;
    const beat = 0.44; // ~136 BPM lively kitchen disco!
    const bassNotes = [110, 220, 130.8, 196, 146.8, 220, 130.8, 164.8];

    // 4-on-the-floor disco kicks + offbeat open hats + groovy octave bass
    for (let i = 0; i < 4; i++) {
      const t = now + i * beat;
      // Kick drum
      const kick = ctx.createOscillator();
      const kG = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(140, t);
      kick.frequency.exponentialRampToValueAtTime(44, t + 0.12);
      kG.gain.setValueAtTime(0.20, t);
      kG.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      kick.connect(kG).connect(bus.input);
      kick.start(t);
      kick.stop(t + 0.18);

      // Offbeat crisp disco hi-hat
      const hatT = t + beat * 0.5;
      const hSrc = ctx.createBufferSource();
      hSrc.buffer = bus.noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6500, hatT);
      const hG = ctx.createGain();
      hG.gain.setValueAtTime(0.055, hatT);
      hG.gain.exponentialRampToValueAtTime(0.001, hatT + 0.065);
      hSrc.connect(hp).connect(hG).connect(bus.input);
      hSrc.start(hatT, Math.random() * 0.5);
      hSrc.stop(hatT + 0.08);
    }

    // 8th-note funky disco bassline
    bassNotes.forEach((f, idx) => {
      const t = now + idx * (beat * 0.5);
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(640, t);
      lp.frequency.exponentialRampToValueAtTime(220, t + 0.18);
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      osc.connect(lp).connect(g).connect(bus.input);
      osc.start(t);
      osc.stop(t + 0.21);
    });

    // Bright funky disco synth chord stabs on beats 2 & 4
    [beat, beat * 3].forEach((off) => {
      [440, 523.25, 659.25].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + off);
        g.gain.setValueAtTime(0.001, now + off);
        g.gain.linearRampToValueAtTime(0.036, now + off + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.16);
        osc.connect(g).connect(bus.input);
        osc.start(now + off);
        osc.stop(now + off + 0.18);
      });
    });
  }

  // Festive beer pint-glass cheers clink!
  playClinkCheers(opts = {}) {
    if (!this._allowVoice('cheers', 0.8, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [2150, 3290].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.014);
      g.gain.setValueAtTime(0.001, now + i * 0.014);
      g.gain.linearRampToValueAtTime(0.075, now + i * 0.014 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.014 + 0.24);
      osc.connect(g).connect(bus.input);
      osc.start(now + i * 0.014);
      osc.stop(now + i * 0.014 + 0.26);
    });
  }

  // Comical cartoon tipsy hiccup ("*hic!*")
  playHiccup(opts = {}) {
    if (!this._allowVoice('hiccup', 1.2, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.065);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
    osc.connect(g).connect(bus.input);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Crisp satisfying LEGO brick snap click!
  playLegoClick(opts = {}) {
    if (!this._allowVoice('lego_click', 0.45, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [0, 0.055].forEach((off, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i === 0 ? 1850 : 2450, now + off);
      osc.frequency.exponentialRampToValueAtTime(720, now + off + 0.032);
      g.gain.setValueAtTime(0.08, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.038);
      osc.connect(g).connect(bus.input);
      osc.start(now + off);
      osc.stop(now + off + 0.045);
    });
  }

  // Crisp joyful High-Five palm slap!
  playHighFive(opts = {}) {
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const nSrc = ctx.createBufferSource();
    nSrc.buffer = bus.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, now);
    bp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    nSrc.connect(bp).connect(g).connect(bus.input);
    nSrc.start(now, Math.random() * 0.4);
    nSrc.stop(now + 0.13);
  }

  // Light comical startled hop/boing when a pet surprises Suky!
  playStartleJump(opts = {}) {
    if (!this._allowVoice('startle_jump', 0.9, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.21);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.23);
    osc.connect(g).connect(bus.input);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Cheerful feather-duster sparkle chime when Suky cleans & tidies the room!
  playTidySparkle(opts = {}) {
    if (!this._allowVoice('tidy_sparkle', 0.7, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [1320, 1760, 2349].forEach((freq, i) => {
      const off = i * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.068, now + off + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, now + off + 0.22);
      osc.connect(g).connect(bus.input);
      osc.start(now + off);
      osc.stop(now + off + 0.24);
    });
  }

  // Graceful Japanese pentatonic koto/chime greeting for Max's Japanese bow welcome!
  playJpChime(opts = {}) {
    if (!this._allowVoice('jp_chime', 0.9, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    // Traditional Hirajoshi Japanese pentatonic arpeggio (D5 -> E5 -> F5 -> A5 -> D6)
    [587.3, 659.3, 698.5, 880.0, 1174.7].forEach((freq, i) => {
      const off = i * 0.07;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.085, now + off + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, now + off + 0.38);
      osc.connect(g).connect(bus.input);
      osc.start(now + off);
      osc.stop(now + off + 0.40);
    });
  }

  // Fun retro console video-game blip & goal fanfare for Kandy vs Max gaming!
  playGameBlip(opts = {}) {
    if (!this._allowVoice('game_blip', 0.45, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [523.3, 659.3, 784.0].forEach((freq, i) => {
      const off = i * 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.038, now + off + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.075);
      osc.connect(g).connect(bus.input);
      osc.start(now + off);
      osc.stop(now + off + 0.085);
    });
  }

  // Heroic cinema brass-style chord swell for Marvel Avengers: Doomsday movie night!
  playHeroChime(opts = {}) {
    if (!this._allowVoice('hero_chime', 1.2, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    // Dramatic heroic power-fifth + octave brass swell (D3, A3, D4, F#4)
    [146.8, 220.0, 293.7, 370.0].forEach((freq) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, now);
      lp.frequency.linearRampToValueAtTime(1450, now + 0.25);
      lp.frequency.exponentialRampToValueAtTime(620, now + 0.72);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.032, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.75);
      osc.connect(lp).connect(g).connect(bus.input);
      osc.start(now);
      osc.stop(now + 0.78);
    });
  }

  // Gentle British raindrop / snowy breeze burst when Kandy opens a door into wet/cold weather!
  playRainPatter(opts = {}) {
    if (!this._allowVoice('rain_patter', 0.5, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    // Soft filtered pink-ish rain swoosh
    const dur = 0.55;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1850, now);
    bp.Q.value = 0.8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp).connect(g).connect(bus.input);
    src.start(now);
    src.stop(now + dur + 0.02);

    // Three delicate cartoon water-plip droplets
    [0.06, 0.19, 0.34].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const dg = ctx.createGain();
      osc.type = 'sine';
      const base = 920 + idx * 210;
      osc.frequency.setValueAtTime(base, now + off);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + off + 0.045);
      dg.gain.setValueAtTime(0.001, now + off);
      dg.gain.linearRampToValueAtTime(0.045, now + off + 0.01);
      dg.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.06);
      osc.connect(dg).connect(bus.input);
      osc.start(now + off);
      osc.stop(now + off + 0.07);
    });
  }

  // Gentle delicate water trickle when Milo cocks his leg & wees on his kitchen pee mat! (V1.20)
  playPeeTrickle(opts = {}) {
    if (!this._allowVoice('pee_trickle', 0.8, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const dur = 0.72;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.4;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.linearRampToValueAtTime(2950, now + dur);
    bp.Q.value = 2.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.08);
    g.gain.setValueAtTime(0.06, now + dur - 0.16);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    src.connect(bp).connect(g).connect(bus.input);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  // Cheeky Saturday-morning cartoon rubbery plop when Milo does a poop! (V1.20)
  playPoopPlop(opts = {}) {
    if (!this._allowVoice('poop_plop', 0.6, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.065);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.14);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(bus.input);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  // Crisp plastic poo-bag crinkle when Kandy scoops Milo's accident! (V1.20)
  playBagRustle(opts = {}) {
    if (!this._allowVoice('bag_rustle', 0.5, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [0, 0.12].forEach((off) => {
      const dur = 0.11;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.65;
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2600;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.085, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + dur);

      src.connect(hp).connect(g).connect(bus.input);
      src.start(now + off);
      src.stop(now + off + dur + 0.02);
    });
  }

  // Authentic brushed-steel kitchen pedal-bin lid metallic clunk! (V1.20)
  playBinClunk(opts = {}) {
    if (!this._allowVoice('bin_clunk', 0.35, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    // Metallic body resonance + crisp lid latch snap
    [220, 485].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.68, now + 0.14);
      g.gain.setValueAtTime(i === 0 ? 0.15 : 0.075, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g).connect(bus.input);
      osc.start(now);
      osc.stop(now + 0.17);
    });
  }

  // Crisp "PSST! PSST!" water spray bottle spritz when Kandy sprays Milo off his teddy! (V1.22)
  playWaterSpray(opts = {}) {
    if (!this._allowVoice('water_spray', 0.45, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [0, 0.22].forEach((off) => {
      const dur = 0.14;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.9;
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(4200, now + off);
      bp.frequency.exponentialRampToValueAtTime(2400, now + off + dur);
      bp.Q.value = 1.4;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.16, now + off + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + dur);

      src.connect(bp).connect(g).connect(bus.input);
      src.start(now + off);
      src.stop(now + off + dur + 0.02);
    });
  }

  // Shimmering herbal sprinkle chime when pressing the Catnip button! (V1.22)
  playCatnipSprinkle(opts = {}) {
    if (!this._allowVoice('catnip_sprinkle', 0.45, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g).connect(bus.input);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  // Playful woozy cartoon vibrato chime while a cat is dazed & confused on catnip! (V1.22)
  playCatnipDizzy(opts = {}) {
    if (!this._allowVoice('catnip_dizzy', 1.4, opts)) return;
    const env = this._resolve(opts);
    if (!env) return;
    const { ctx, now, bus } = env;

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    const g = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.linearRampToValueAtTime(580, now + 0.24);
    osc.frequency.linearRampToValueAtTime(340, now + 0.55);

    lfo.type = 'sine';
    lfo.frequency.value = 11;
    lfoG.gain.value = 48;
    lfo.connect(lfoG).connect(osc.frequency);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.095, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(g).connect(bus.input);
    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.6);
    osc.stop(now + 0.6);
  }
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.SoundFx = SoundFx;
global.BiddyBoo.soundFx = new SoundFx();
})(window);
