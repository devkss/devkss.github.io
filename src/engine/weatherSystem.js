// Real-Time UK Day/Night Lighting & British Weather Engine for www.biddyboo.co.uk (V1.19)
// Syncs outdoor sky, starry night moon, golden sunset, cosy indoor lamp/neon lighting,
// animated cartoon rain & snow (both outdoors and through house windows!), and Queen Rani's
// hilarious wet/cold door turn-back to the live or simulated Kitchen Wall Clock (houseClock)!

(function (global) {
// Realistic UK monthly sunrise & sunset hours (0=Jan .. 11=Dec)
const UK_SUN_BY_MONTH = [
  { dawn: 7.4, day: 8.4, sunset: 16.0, night: 17.3 }, // Jan
  { dawn: 6.8, day: 7.8, sunset: 16.9, night: 18.2 }, // Feb
  { dawn: 5.9, day: 6.9, sunset: 17.9, night: 19.2 }, // Mar
  { dawn: 5.5, day: 6.5, sunset: 19.4, night: 20.8 }, // Apr
  { dawn: 4.8, day: 5.9, sunset: 20.2, night: 21.6 }, // May
  { dawn: 4.4, day: 5.5, sunset: 20.8, night: 22.1 }, // Jun
  { dawn: 4.7, day: 5.8, sunset: 20.6, night: 21.9 }, // Jul
  { dawn: 5.3, day: 6.4, sunset: 19.8, night: 21.1 }, // Aug
  { dawn: 6.1, day: 7.1, sunset: 18.7, night: 20.0 }, // Sep
  { dawn: 6.7, day: 7.7, sunset: 17.4, night: 18.7 }, // Oct
  { dawn: 6.9, day: 7.9, sunset: 15.9, night: 17.2 }, // Nov
  { dawn: 7.4, day: 8.5, sunset: 15.6, night: 16.9 }, // Dec
];

// Exact glass window polygons inside master_background.png (1376x768) for indoor rain/snow visibility!
const WINDOW_CLIP_RECTS = [
  // Kitchen Back Door top glass pane
  { x: 52, y: 242, w: 60, h: 176 },
  // Kitchen sink window
  { x: 174, y: 228, w: 58, h: 178 },
  // Living room right Venetian-blind window (lower clear glass + slats)
  { x: 1268, y: 186, w: 88, h: 274 },
  // KANDY Front Door arched fanlight glass
  { x: 1147, y: 274, w: 30, h: 48 },
];

class AtmosphereSystem {
  constructor() {
    this._weatherMode = 'auto'; // 'auto' | 'clear' | 'rain' | 'snow'
    this._phase = 'day';        // 'dawn' | 'day' | 'sunset' | 'night'
    this._weather = 'clear';    // 'clear' | 'rain' | 'snow'
    this._listeners = new Set();

    this._outdoorCanvas = null;
    this._outdoorCtx = null;
    this._windowCanvas = null;
    this._windowCtx = null;
    this._drops = [];
    this._splashes = [];
    this._lastEvalKey = '';
    this._lastRenderW = 0;
    this._lastRenderH = 0;

    // Optional URL override for instant testing: ?weather=rain | snow | clear | auto
    try {
      const params = new URLSearchParams(window.location.search);
      const w = (params.get('weather') || '').toLowerCase();
      if (['auto', 'clear', 'rain', 'snow'].includes(w)) {
        this._weatherMode = w;
      }
    } catch (_) {}

    this._seedParticles();
  }

  attachDOM({ outdoorCanvas, windowCanvas }) {
    this._outdoorCanvas = outdoorCanvas || null;
    this._outdoorCtx = this._outdoorCanvas ? this._outdoorCanvas.getContext('2d') : null;
    this._windowCanvas = windowCanvas || null;
    this._windowCtx = this._windowCanvas ? this._windowCanvas.getContext('2d') : null;

    if (this._windowCanvas) {
      this._windowCanvas.width = 1376;
      this._windowCanvas.height = 768;
    }

    this.resizeOutdoorCanvas();
    window.addEventListener('resize', () => this.resizeOutdoorCanvas());

    if (global.BiddyBoo.houseClock) {
      global.BiddyBoo.houseClock.onChange(() => this.syncFromClock(true));
    }
    // Snap initial day/night phase immediately without a daytime flash on night loads!
    if (document.body) document.body.classList.add('atm-instant');
    this.syncFromClock(true);
    this.renderWeather(0.016);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (document.body) document.body.classList.remove('atm-instant');
      });
    });
  }

  resizeOutdoorCanvas() {
    if (!this._outdoorCanvas) return;
    const w = Math.max(320, window.innerWidth || 1280);
    const h = Math.max(240, window.innerHeight || 720);
    if (w !== this._lastRenderW || h !== this._lastRenderH) {
      this._lastRenderW = w;
      this._lastRenderH = h;
      this._outdoorCanvas.width = w;
      this._outdoorCanvas.height = h;
    }
  }

  _seedParticles() {
    this._drops = [];
    for (let i = 0; i < 120; i++) {
      this._drops.push({
        u: Math.random(),          // normalized X 0..1
        v: Math.random(),          // normalized Y 0..1
        speed: 0.72 + Math.random() * 0.55,
        size: 0.75 + Math.random() * 0.75,
        wobble: Math.random() * Math.PI * 2,
      });
    }
    this._splashes = [];
    for (let i = 0; i < 14; i++) {
      this._splashes.push({
        u: Math.random() < 0.5 ? Math.random() * 0.24 : 0.76 + Math.random() * 0.24,
        v: 0.70 + Math.random() * 0.24,
        t: Math.random(),
      });
    }
  }

  _computeTimePhase(date) {
    const mon = date.getMonth();
    const hr = date.getHours() + date.getMinutes() / 60;
    const sun = UK_SUN_BY_MONTH[mon] || UK_SUN_BY_MONTH[5];
    if (hr >= sun.dawn && hr < sun.day) return 'dawn';
    if (hr >= sun.day && hr < sun.sunset) return 'day';
    if (hr >= sun.sunset && hr < sun.night) return 'sunset';
    return 'night';
  }

  _computeAutoWeather(date) {
    // Smooth UK weather buckets changing gently every 12 minutes so the house feels alive
    // without flickering! Clear ~68%, British drizzle/rain ~24%, Winter snow ~8% (Dec-Feb).
    const mon = date.getMonth(); // 0=Jan .. 11=Dec
    const isWinter = mon === 11 || mon === 0 || mon === 1;
    const bucket = Math.floor(
      (date.getFullYear() * 525600 + (mon + 1) * 43800 + date.getDate() * 1440 + date.getHours() * 60 + date.getMinutes()) / 12
    );
    // Deterministic hash 0..99
    const h = Math.abs((bucket * 2654435761) >>> 0) % 100;
    // Festive Christmas snow bonus on 24-26 Dec!
    if (mon === 11 && date.getDate() >= 24 && date.getDate() <= 26) {
      return h < 65 ? 'snow' : 'clear';
    }
    if (isWinter) {
      if (h < 14) return 'snow';
      if (h < 34) return 'rain';
      return 'clear';
    }
    if (h < 24) return 'rain';
    return 'clear';
  }

  syncFromClock(forceNotify = false) {
    const clock = global.BiddyBoo.houseClock;
    const now = clock ? clock.getNow() : new Date();
    const phase = this._computeTimePhase(now);
    const weather = this._weatherMode === 'auto' ? this._computeAutoWeather(now) : this._weatherMode;
    const key = `${phase}|${weather}|${this._weatherMode}`;

    const changed = key !== this._lastEvalKey;
    this._phase = phase;
    this._weather = weather;
    this._lastEvalKey = key;

    if (typeof document !== 'undefined' && document.body) {
      document.body.dataset.timePhase = phase;
      document.body.dataset.weather = weather;
    }

    if (changed || forceNotify) {
      const state = this.getState();
      for (const fn of this._listeners) {
        try { fn(state); } catch (_) {}
      }
    }
    return changed;
  }

  setWeatherMode(mode) {
    if (!['auto', 'clear', 'rain', 'snow'].includes(mode)) return false;
    this._weatherMode = mode;
    this.syncFromClock(true);
    this.renderWeather(0.016);
    return true;
  }

  getWeatherMode() {
    return this._weatherMode;
  }

  isWetOrCold() {
    return this._weather === 'rain' || this._weather === 'snow';
  }

  getState() {
    const icon = this._weather === 'rain' ? '🌧️'
      : (this._weather === 'snow' ? '❄️'
      : (this._phase === 'night' ? '🌙'
      : (this._phase === 'sunset' ? '🌆'
      : (this._phase === 'dawn' ? '🌅' : '☀️'))));
    const phaseLabel = this._phase === 'dawn' ? 'Morning Dawn'
      : (this._phase === 'day' ? 'Daytime'
      : (this._phase === 'sunset' ? 'Golden Sunset' : 'Starry Night'));
    const weatherLabel = this._weather === 'rain' ? 'British Rain'
      : (this._weather === 'snow' ? 'Snowfall' : 'Clear Sky');

    return {
      phase: this._phase,
      weather: this._weather,
      weatherMode: this._weatherMode,
      isWetOrCold: this.isWetOrCold(),
      icon,
      phaseLabel,
      weatherLabel,
      summary: `${icon} ${phaseLabel} · ${weatherLabel}`,
    };
  }

  onChange(fn) {
    if (typeof fn !== 'function') return () => {};
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  update(dt) {
    this.syncFromClock(false);
    this.renderWeather(dt);
  }

  renderWeather(dt) {
    const active = this._weather === 'rain' || this._weather === 'snow';
    const isRain = this._weather === 'rain';

    if (this._outdoorCtx && this._outdoorCanvas) {
      const ctx = this._outdoorCtx;
      const w = this._outdoorCanvas.width;
      const h = this._outdoorCanvas.height;
      ctx.clearRect(0, 0, w, h);

      if (active) {
        for (const p of this._drops) {
          if (isRain) {
            p.v += dt * 1.15 * p.speed;
            p.u -= dt * 0.18 * p.speed;
          } else {
            p.wobble += dt * (1.8 + p.size * 0.7);
            p.v += dt * 0.18 * p.speed;
            p.u += Math.sin(p.wobble) * dt * 0.025;
          }
          if (p.v > 1.04) { p.v = -0.04; p.u = Math.random(); }
          if (p.u < -0.04) p.u = 1.04;
          if (p.u > 1.04) p.u = -0.04;

          const x = p.u * w;
          const y = p.v * h;

          if (isRain) {
            const len = 14 + p.size * 11;
            ctx.strokeStyle = this._phase === 'night'
              ? 'rgba(185, 224, 255, 0.56)'
              : 'rgba(182, 226, 255, 0.68)';
            ctx.lineWidth = 1.8 * p.size;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - len * 0.22, y + len);
            ctx.stroke();
          } else {
            const r = 2.4 + p.size * 2.5;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.strokeStyle = 'rgba(43, 30, 21, 0.28)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }

        // Cute tiny puddle splash rings on the outdoor patio & street during rain!
        if (isRain) {
          for (const sp of this._splashes) {
            sp.t += dt * 1.45;
            if (sp.t >= 1) {
              sp.t = 0;
              sp.u = Math.random() < 0.5 ? Math.random() * 0.22 : 0.78 + Math.random() * 0.22;
              sp.v = 0.74 + Math.random() * 0.22;
            }
            const sx = sp.u * w;
            const sy = sp.v * h;
            const rx = 3 + sp.t * 11;
            const ry = 1.4 + sp.t * 4;
            ctx.strokeStyle = `rgba(218, 240, 255, ${(1 - sp.t) * 0.68})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
    }

    // Also draw clipped rain/snow visible RIGHT THROUGH the house windows inside master_background.png!
    if (this._windowCtx && this._windowCanvas) {
      const ctx = this._windowCtx;
      ctx.clearRect(0, 0, 1376, 768);

      if (active) {
        ctx.save();
        ctx.beginPath();
        for (const r of WINDOW_CLIP_RECTS) {
          ctx.rect(r.x, r.y, r.w, r.h);
        }
        ctx.clip();

        // Subtle misty weather pane tint inside the window glass
        ctx.fillStyle = isRain
          ? (this._phase === 'night' ? 'rgba(18, 36, 68, 0.34)' : 'rgba(128, 162, 192, 0.22)')
          : (this._phase === 'night' ? 'rgba(28, 48, 86, 0.30)' : 'rgba(205, 228, 248, 0.22)');
        for (const r of WINDOW_CLIP_RECTS) {
          ctx.fillRect(r.x, r.y, r.w, r.h);
        }

        // Draw crisp cartoon rain streaks or snowflakes cleanly inside each window glass!
        for (let i = 0; i < 64; i++) {
          const p = this._drops[i % this._drops.length];
          for (const r of WINDOW_CLIP_RECTS) {
            const x = r.x + ((p.u * 1.7 + r.x * 0.01) % 1) * r.w;
            const y = r.y + ((p.v * 1.4 + r.y * 0.01) % 1) * r.h;
            if (isRain) {
              ctx.strokeStyle = 'rgba(214, 242, 255, 0.78)';
              ctx.lineWidth = 1.6;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x - 3.5, y + 13);
              ctx.stroke();
            } else {
              ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
              ctx.beginPath();
              ctx.arc(x, y, 2.2 + p.size * 1.3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.restore();
      }
    }
  }
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.AtmosphereSystem = AtmosphereSystem;
global.BiddyBoo.atmosphere = new AtmosphereSystem();
})(window);
