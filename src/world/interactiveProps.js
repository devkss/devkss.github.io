// Interactive room props, knockable cartoon physics objects, tossed toys/treats,
// and living room overlays (TV flicker, PC keyboard cat-typing, Kitchen Disco neon glow,
// swinging cat flap, clickable lamp, and comic particle effects!).

(function (global) {
const OUTLINE = global.BiddyBoo.OUTLINE;

// Cel-shaded knockable cartoon objects placed naturally on perches
const INITIAL_PROPS = [
  {
    id: 'coffee_mug',
    name: 'Striped Tea Mug',
    homeX: 842, homeY: 552,
    floorY: 670,
    knockDir: -1,
    svg: `<svg viewBox="-18 -18 36 36" width="30" height="30">
      <path d="M 8,-4 C 15,-4 15,6 8,6" fill="none" stroke="${OUTLINE}" stroke-width="2.6"/>
      <rect x="-10" y="-10" width="18" height="20" rx="3" fill="#4aa3df" stroke="${OUTLINE}" stroke-width="2.5"/>
      <rect x="-9" y="-2" width="16" height="4.5" fill="#fff7e8"/>
      <ellipse cx="-1" cy="-9" rx="7.5" ry="2.5" fill="#6b3e22" stroke="${OUTLINE}" stroke-width="1.6"/>
    </svg>`,
  },
  {
    id: 'tv_remote',
    name: 'Catnip Mouse',
    homeX: 904, homeY: 564,
    floorY: 678,
    knockDir: 1,
    svg: `<svg viewBox="-18 -14 36 28" width="32" height="24">
      <path d="M 10,2 Q 16,-4 15,6" fill="none" stroke="#e88fa3" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="-1" cy="2" rx="11" ry="7.5" fill="#9ea6b3" stroke="${OUTLINE}" stroke-width="2.3"/>
      <circle cx="-8" cy="-4" r="4" fill="#b4bcc9" stroke="${OUTLINE}" stroke-width="2"/>
      <circle cx="-8" cy="-4" r="2" fill="#f0a8b8"/>
      <circle cx="-7" cy="1" r="1.4" fill="${OUTLINE}"/>
      <circle cx="-12" cy="2.5" r="1.6" fill="#e87a90"/>
    </svg>`,
  },
  {
    id: 'kitchen_cup',
    name: 'Kitchen Mug',
    homeX: 364, homeY: 414,
    floorY: 564,
    knockDir: 1,
    svg: `<svg viewBox="-18 -18 36 36" width="30" height="30">
      <path d="M 8,-4 C 14,-4 14,5 8,5" fill="none" stroke="${OUTLINE}" stroke-width="2.5"/>
      <rect x="-9" y="-9" width="17" height="18" rx="3" fill="#e05246" stroke="${OUTLINE}" stroke-width="2.4"/>
      <rect x="-8" y="-2" width="15" height="4" fill="#ffe168"/>
    </svg>`,
  },
  {
    id: 'mini_trophy',
    name: 'Mini Trophy',
    homeX: 1076, homeY: 414,
    floorY: 566,
    knockDir: -1,
    svg: `<svg viewBox="-18 -20 36 40" width="30" height="34">
      <path d="M -8,-12 L 8,-12 L 6,2 Q 0,8 -6,2 Z" fill="#ffd548" stroke="${OUTLINE}" stroke-width="2.3"/>
      <path d="M -8,-9 C -14,-9 -14,-1 -7,0 M 8,-9 C 14,-9 14,-1 7,0" fill="none" stroke="${OUTLINE}" stroke-width="2.2"/>
      <rect x="-3" y="4" width="6" height="6" fill="#e0a219" stroke="${OUTLINE}" stroke-width="2"/>
      <rect x="-8" y="10" width="16" height="5" rx="1.5" fill="#7c4b28" stroke="${OUTLINE}" stroke-width="2.2"/>
    </svg>`,
  },
  {
    id: 'desk_pen',
    name: 'Desk Pencil Cup',
    homeX: 1304, homeY: 534,
    floorY: 682,
    knockDir: -1,
    svg: `<svg viewBox="-16 -18 32 36" width="28" height="32">
      <line x1="-4" y1="-15" x2="-2" y2="-2" stroke="#f0c430" stroke-width="3.6" stroke-linecap="round"/>
      <line x1="4" y1="-14" x2="2" y2="-2" stroke="#4da6ff" stroke-width="3.4" stroke-linecap="round"/>
      <rect x="-8" y="-4" width="16" height="17" rx="3" fill="#52b788" stroke="${OUTLINE}" stroke-width="2.3"/>
    </svg>`,
  },
];

class RoomWorld {
  constructor(stageEl, soundFx) {
    this.stageEl = stageEl;
    this.soundFx = soundFx;

    this.props = new Map();
    this.particles = [];
    this.toys = []; // user-tossed yarn balls or treats!
    this.tvOn = true;
    this.lampOn = true;
    this.flapSwing = 0;
    this.monitorText = '';
    this.monitorTimer = 0;
    this.time = 0;

    this._buildOverlayLayers();
    this._initPortals();
    this._initProps();
    this._initMiloItems();
  }

  _buildOverlayLayers() {
    // Living ambient overlays aligned pixel-for-pixel onto master_background.png (1376x768)
    this.ambientLayer = document.createElement('div');
    this.ambientLayer.className = 'layer-ambient';
    this.ambientLayer.innerHTML = `
      <!-- Subtle Real-Time Day/Night Indoor Lighting & Window-Clipped Rain/Snow (V1.19, never alters master_background.png!) -->
      <div class="indoor-lighting-overlay" id="indoorLightingOverlay" aria-hidden="true"></div>
      <canvas class="window-weather-canvas" id="windowWeatherCanvas" width="1376" height="768" aria-hidden="true"></canvas>

      <!-- Glowing KITCHEN DISCO neon shimmer -->
      <div class="kitchen-disco-glow" id="kitchenDiscoGlow"></div>

      <!-- Live Interactive Digital Wall Clock & Date (mounted on kitchen wall to left of cooker hood! V1.18) -->
      <button type="button" class="kitchen-wall-clock" id="kitchenWallClock"
              aria-label="Live kitchen digital clock, date and weather — click to change house time or weather"
              title="Click to change house date, time &amp; UK weather 🕒🌦️">
        <div class="kwc-screen">
          <div class="kwc-top-row">
            <span class="kwc-status-dot" id="kwcStatusDot" aria-hidden="true"></span>
            <span class="kwc-time" id="kwcTime">12<span class="kwc-colon">:</span>00</span>
            <span class="kwc-mode-tag" id="kwcModeTag">LIVE</span>
          </div>
          <div class="kwc-date" id="kwcDate">SUN 29 NOV ☀️</div>
        </div>
        <div class="kwc-tip" aria-hidden="true">🕒 Time &amp; Weather</div>
      </button>

      <!-- Spinning Disco Mirror Ball & Colored Party Lights Overlay (activated when Gavin visits!) -->
      <div class="disco-party-overlay" id="discoOverlay" aria-hidden="true">
        <div class="disco-beams">
          <div class="disco-beam disco-beam-1"></div>
          <div class="disco-beam disco-beam-2"></div>
          <div class="disco-beam disco-beam-3"></div>
          <div class="disco-beam disco-beam-4"></div>
        </div>
        <div class="disco-ball-wrap">
          <div class="disco-ball-cord"></div>
          <svg class="disco-ball-svg" viewBox="-26 -26 52 52" width="48" height="48">
            <circle cx="0" cy="0" r="22" fill="#d9e4f0" stroke="${OUTLINE}" stroke-width="2.6"/>
            <path d="M -22,0 L 22,0 M -19,-11 L 19,-11 M -19,11 L 19,11 M 0,-22 L 0,22 M -10,-19 Q -14,0 -10,19 M 10,-19 Q 14,0 10,19"
                  fill="none" stroke="${OUTLINE}" stroke-width="1.3" opacity="0.65"/>
            <rect x="-14" y="-11" width="6" height="5" fill="#ff66c4" opacity="0.85"/>
            <rect x="4" y="-11" width="6" height="5" fill="#46e8ff" opacity="0.85"/>
            <rect x="-6" y="0" width="6" height="6" fill="#ffe156" opacity="0.9"/>
            <rect x="10" y="0" width="6" height="6" fill="#a56eff" opacity="0.85"/>
            <rect x="-12" y="11" width="6" height="5" fill="#68e37b" opacity="0.85"/>
            <circle cx="-7" cy="-9" r="3" fill="#ffffff" opacity="0.9"/>
          </svg>
        </div>
        <div class="disco-spots"></div>
      </div>

      <!-- Animated TV screen under the stairs (clickable toggle!) -->
      <div class="tv-screen-overlay" id="tvOverlay" title="Click to toggle TV">
        <div class="tv-bars"></div>
      </div>

      <!-- PC Monitor overlay (shows funny cat-typed gibberish when a cat sits on the desk!) -->
      <div class="pc-monitor-overlay" id="pcOverlay">
        <div class="pc-screen-text" id="pcScreenText"></div>
      </div>

      <!-- Clickable warm sideboard lamp halo -->
      <div class="lamp-glow-overlay" id="lampOverlay" title="Click to toggle lamp"></div>

      <!-- Swinging kitchen cat flap -->
      <div class="cat-flap-overlay" id="catFlapOverlay"></div>

      <!-- Animated Open Kitchen Back Door Overlay (hidden when closed; shows sunny garden when Kandy opens it for Rani!) -->
      <div class="door-open-overlay door-open-back" id="backDoorOverlay" aria-hidden="true">
        <svg viewBox="0 0 110 460" width="110" height="460" style="overflow:visible;">
          <!-- Open doorway showing sunny blue sky, green garden tree, lawn & patio outside -->
          <polygon points="8,12 80,28 80,410 8,448" fill="#7ecbf2" stroke="${OUTLINE}" stroke-width="2.6"/>
          <path d="M 8,165 C 28,120 62,126 80,158 L 80,275 L 8,285 Z" fill="#4f9438"/>
          <polygon points="8,270 80,255 80,368 8,395" fill="#7ac84c"/>
          <polygon points="8,382 80,358 80,410 8,448" fill="#d9ccb3"/>
          <!-- White uPVC back door leaf swung open inward/outward with cat flap -->
          <polygon points="8,12 -32,26 -32,438 8,448" fill="#f7f4ec" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
          <polygon points="-24,42 0,34 0,210 -24,218" fill="#d4effc" stroke="${OUTLINE}" stroke-width="2"/>
        </svg>
      </div>

      <!-- Rani peeking & meowing outside the Kitchen Back Door to come back in! -->
      <div class="rani-door-wait rani-wait-back" id="backDoorRaniWait" aria-hidden="true">
        <div class="rani-wait-bubble">MEOW! LET ME IN! 👑</div>
      </div>

      <!-- Animated Open KANDY Front Door Overlay (hidden when closed; shows sunlit street when Kandy opens it for Rani!) -->
      <div class="door-open-overlay door-open-front" id="frontDoorOverlay" aria-hidden="true">
        <svg viewBox="0 0 88 320" width="88" height="320" style="overflow:visible;">
          <!-- Open front doorway showing sunlit sky, yellow-brick British house across street & doormat glow -->
          <polygon points="8,16 54,6 54,300 8,282" fill="#8fd3f6" stroke="${OUTLINE}" stroke-width="2.6"/>
          <polygon points="8,120 54,110 54,232 8,224" fill="#d1b077"/>
          <rect x="23" y="134" width="16" height="22" fill="#bde6ff" stroke="${OUTLINE}" stroke-width="1.6"/>
          <polygon points="8,224 54,232 54,300 8,282" fill="#cfc6b4"/>
          <!-- White paneled front door leaf swung open outward neatly inside the door frame! -->
          <polygon points="54,6 82,18 82,306 54,300" fill="#f5f1e6" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
          <ellipse cx="68" cy="48" rx="7" ry="15" fill="#d4effc" stroke="${OUTLINE}" stroke-width="1.8"/>
        </svg>
      </div>

      <!-- Rani meowing outside the KANDY Front Door to come back in! -->
      <div class="rani-door-wait rani-wait-front" id="frontDoorRaniWait" aria-hidden="true">
        <div class="rani-wait-bubble">MEOW! OPEN UP! 👑</div>
      </div>

      <!-- Visitor Doorbell Ringing Bubble at the KANDY Front Door (reusable for Hope & future visitors!) -->
      <div class="visitor-doorbell-wait" id="frontDoorbellWait" aria-hidden="true">
        <div class="visitor-doorbell-bubble" id="frontDoorbellText">DING-DONG! 🦋</div>
      </div>

      <!-- Clickable Front Doorbell trigger (click the KANDY door anytime to invite the next visitor!) -->
      <div class="front-door-bell-hit" id="frontDoorBellHit" title="Ring doorbell to invite a visitor! 🔔"></div>

      <!-- Floor Jigsaw Puzzle Mat (appears when Kandy & Lacy sit on the living-room floor making a jigsaw puzzle!) -->
      <div class="floor-puzzle-overlay" id="floorPuzzleOverlay" aria-hidden="true">
        <svg viewBox="-64 -26 128 52" width="124" height="50">
          <!-- Warm felt jigsaw mat on living-room floorboards -->
          <ellipse cx="0" cy="4" rx="58" ry="20" fill="#f7eed8" stroke="${OUTLINE}" stroke-width="2.4"/>
          <!-- Colorful interlocking cartoon jigsaw puzzle picture in center -->
          <polygon points="-38,-6 36,-6 44,12 -44,12" fill="#5ce1e6" stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round"/>
          <polygon points="-38,-6 0,-6 2,3 -41,3" fill="#ff7cb0" stroke="${OUTLINE}" stroke-width="1.5"/>
          <polygon points="0,-6 36,-6 40,3 2,3" fill="#ffe156" stroke="${OUTLINE}" stroke-width="1.5"/>
          <polygon points="-41,3 2,3 4,12 -44,12" fill="#68e37b" stroke="${OUTLINE}" stroke-width="1.5"/>
          <polygon points="2,3 40,3 44,12 4,12" fill="#a56eff" stroke="${OUTLINE}" stroke-width="1.5"/>
          <!-- Cute loose puzzle pieces scattered around mat edge -->
          <rect x="-52" y="1" width="9" height="7" rx="1.5" transform="rotate(-14 -48 4)" fill="#ff7cb0" stroke="${OUTLINE}" stroke-width="1.4"/>
          <rect x="44" y="-5" width="9" height="7" rx="1.5" transform="rotate(18 48 -2)" fill="#ffe156" stroke="${OUTLINE}" stroke-width="1.4"/>
          <rect x="40" y="9" width="9" height="7" rx="1.5" transform="rotate(-10 44 12)" fill="#68e37b" stroke="${OUTLINE}" stroke-width="1.4"/>
        </svg>
      </div>
    `;
    this.stageEl.appendChild(this.ambientLayer);

    this.portalsLayer = document.createElement('div');
    this.portalsLayer.className = 'layer-portals';
    this.stageEl.appendChild(this.portalsLayer);

    this.propsLayer = document.createElement('div');
    this.propsLayer.className = 'layer-props';
    this.stageEl.appendChild(this.propsLayer);

    this.toysLayer = document.createElement('div');
    this.toysLayer.className = 'layer-toys';
    this.stageEl.appendChild(this.toysLayer);

    this.particlesLayer = document.createElement('div');
    this.particlesLayer.className = 'layer-particles';
    this.stageEl.appendChild(this.particlesLayer);

    // Interactive room toggles
    const tvEl = this.ambientLayer.querySelector('#tvOverlay');
    tvEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.tvOn = !this.tvOn;
      tvEl.classList.toggle('tv-off', !this.tvOn);
      this.spawnBurst(792, 378, this.tvOn ? 'CLICK!' : 'OFF', '#a9e2ff');
    });

    const lampEl = this.ambientLayer.querySelector('#lampOverlay');
    lampEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.lampOn = !this.lampOn;
      lampEl.classList.toggle('lamp-off', !this.lampOn);
      this.spawnBurst(1106, 386, this.lampOn ? '✨' : 'click', '#ffe97d');
    });

    const bellHit = this.ambientLayer.querySelector('#frontDoorBellHit');
    bellHit?.addEventListener('pointerdown', (e) => e.stopPropagation());
    bellHit?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (global.BiddyBoo.app?.openGuestPicker) {
        global.BiddyBoo.app.openGuestPicker(bellHit);
      } else if (global.BiddyBoo.app?.sim?.visitorManager) {
        global.BiddyBoo.app.sim.visitorManager.triggerNextVisitNow();
      }
    });

    // Live Kitchen Wall Digital Clock click -> opens House Date, Time & Weather Controller modal!
    this.windowWeatherCanvas = this.ambientLayer.querySelector('#windowWeatherCanvas');
    this.clockEl = this.ambientLayer.querySelector('#kitchenWallClock');
    this.clockTimeEl = this.ambientLayer.querySelector('#kwcTime');
    this.clockDateEl = this.ambientLayer.querySelector('#kwcDate');
    this.clockModeEl = this.ambientLayer.querySelector('#kwcModeTag');
    this._lastClockKey = '';
    if (this.clockEl) {
      this.clockEl.addEventListener('pointerdown', (e) => e.stopPropagation());
      this.clockEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (global.BiddyBoo.app?.openClockModal) {
          global.BiddyBoo.app.openClockModal();
        }
      });
    }
    this.syncWallClock();
  }

  syncWallClock() {
    const clock = global.BiddyBoo.houseClock;
    if (!clock || !this.clockEl || !this.clockTimeEl || !this.clockDateEl) return;
    const snap = clock.getSnapshot();
    const atm = global.BiddyBoo.atmosphere ? global.BiddyBoo.atmosphere.getState() : null;
    const wIcon = atm ? atm.icon : '☀️';
    const key = `${snap.hh}:${snap.mm}:${snap.colonOn ? '1' : '0'}|${snap.wallDate}|${snap.simulated ? 'S' : 'L'}|${wIcon}`;
    if (key === this._lastClockKey) return;
    this._lastClockKey = key;

    this.clockTimeEl.innerHTML = `${snap.hh}<span class="kwc-colon${snap.colonOn ? '' : ' is-dim'}">:</span>${snap.mm}`;
    this.clockDateEl.textContent = `${snap.wallDate} ${wIcon}`;
    if (this.clockModeEl) this.clockModeEl.textContent = snap.simulated ? 'SIM' : 'LIVE';
    this.clockEl.classList.toggle('is-simulated', snap.simulated);
  }

  _initPortals() {
    this.portals = new Map();
    const list = global.BiddyBoo.ROOM?.PORTALS || [];
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    for (const def of list) {
      if (!def.enabled || !def.href) continue;
      const el = document.createElement('div');
      el.className = `wall-portal wall-portal-${def.accent || 'holo'}`;
      el.dataset.portal = def.id;
      el.setAttribute('role', 'link');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', `${def.label} — double-click to open`);
      el.title = def.shortHint || def.label;
      el.style.left = `${def.x}px`;
      el.style.top = `${def.y}px`;
      el.style.width = `${def.w}px`;
      el.style.height = `${def.h}px`;

      el.innerHTML = `
        <div class="wall-portal-sheen" aria-hidden="true"></div>
        <div class="wall-portal-tip" aria-hidden="true">${isTouch ? (def.touchHint || def.shortHint) : def.shortHint}</div>
      `;

      const openPortal = () => {
        const targetUrl = window.location.protocol === 'file:'
          ? (def.fallbackHref || def.href)
          : def.href;
        if (this.soundFx.playPortalOpen) this.soundFx.playPortalOpen({ forced: true });
        this.spawnBurst(def.x + def.w * 0.5, def.y - 10, 'OPENING VAULT! ✨', '#ffe77a');
        el.classList.add('is-opening');
        setTimeout(() => {
          window.location.assign(targetUrl);
        }, 160);
      };

      // Reliable double-click (desktop) AND double-tap (iPhone/iPad/Android) without page zoom!
      let lastTapTime = 0;
      let disarmTimer = null;

      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const now = performance.now();
        if (now - lastTapTime <= 440) {
          lastTapTime = 0;
          clearTimeout(disarmTimer);
          openPortal();
          return;
        }
        lastTapTime = now;
        el.classList.add('is-armed');
        this.spawnBurst(def.x + def.w * 0.5, def.y - 12, isTouch ? 'Tap again! ✨' : 'Double-click! ✨', '#fff2b2');
        clearTimeout(disarmTimer);
        disarmTimer = setTimeout(() => {
          el.classList.remove('is-armed');
        }, 2200);
      });

      // Native desktop dblclick safeguard (in case OS double-click speed > 440ms)
      el.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();
        lastTapTime = 0;
        clearTimeout(disarmTimer);
        openPortal();
      });

      // Accessible keyboard activation
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPortal();
        }
      });

      this.portalsLayer.appendChild(el);
      this.portals.set(def.id, { ...def, el, openPortal });
    }
  }

  _initProps() {
    for (const def of INITIAL_PROPS) {
      const el = document.createElement('div');
      el.className = 'knock-prop';
      el.title = `${def.name} (click to tidy if knocked over!)`;
      el.innerHTML = def.svg;
      this.propsLayer.appendChild(el);

      const prop = {
        ...def,
        el,
        x: def.homeX,
        y: def.homeY,
        vx: 0,
        vy: 0,
        rot: 0,
        vrot: 0,
        state: 'standing', // 'standing' | 'falling' | 'fallen'
        fallenTimer: 0,
      };
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (prop.state === 'fallen') {
          this.resetProp(prop.id);
          this.spawnBurst(prop.homeX, prop.homeY - 16, 'TIDY!', '#c4f5c7');
        }
      });
      this.props.set(def.id, prop);
      this._renderProp(prop);
    }
  }

  _initMiloItems() {
    // 1. Milo's flat cosy blue-plaid blanket resting on the wooden floorboards (1018, 718)
    // Automatically tucks/hides smoothly whenever Milo burrows underneath it for his blanket nap!
    this.miloBlanketEl = document.createElement('div');
    this.miloBlanketEl.className = 'milo-blanket-prop';
    this.miloBlanketEl.title = "Milo's cosy nap blanket";
    this.miloBlanketEl.innerHTML = `<svg viewBox="0 0 130 56" width="118" height="50">
      <ellipse cx="65" cy="40" rx="56" ry="13" fill="#2b1e15" opacity="0.2"/>
      <path d="M 10,36 C 14,18 36,12 66,13 C 96,14 118,22 120,37 C 118,47 94,50 64,49 C 34,48 12,45 10,36 Z"
            fill="#4f96c4" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M 32,14 L 26,46 M 62,13 L 60,48 M 92,16 L 94,47" stroke="#2e6b94" stroke-width="4.2" opacity="0.55"/>
      <path d="M 16,28 Q 66,22 114,30 M 14,39 Q 65,35 116,40" fill="none" stroke="#90d0f0" stroke-width="3.2" opacity="0.65"/>
      <path d="M 78,15 C 94,16 112,22 115,32 L 96,35 C 94,25 84,20 74,19 Z" fill="#90d0f0" stroke="${OUTLINE}" stroke-width="2.1"/>
    </svg>`;
    this.miloBlanketEl.style.left = '959px';
    this.miloBlanketEl.style.top = '678px';
    this.propsLayer.appendChild(this.miloBlanketEl);

    // 2. Milo's own special lime-yellow tennis ball (cats aren't allowed to play with it!)
    const ballEl = document.createElement('div');
    ballEl.className = 'milo-ball';
    ballEl.title = "Milo's special ball (click to bounce it for Milo!)";
    ballEl.innerHTML = `<svg viewBox="-16 -16 32 32" width="28" height="28">
      <circle cx="0" cy="0" r="11.5" fill="#d9f03d" stroke="${OUTLINE}" stroke-width="2.4"/>
      <path d="M -8,-7 C -2,-2 -2,2 -8,7 M 8,-7 C 2,-2 2,2 8,7" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="-3.5" cy="-4.5" r="2.2" fill="#f5ff9e" opacity="0.75"/>
    </svg>`;
    this.toysLayer.appendChild(ballEl);

    this.miloBall = {
      x: 922,
      y: 716,
      floorY: 716,
      vx: 0,
      vy: 0,
      rot: 0,
      el: ballEl,
    };
    ballEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const dir = Math.random() < 0.5 ? -1 : 1;
      this.bounceMiloBall(dir);
      this.spawnBurst(this.miloBall.x, this.miloBall.y - 22, 'SQUEAK!', '#e8ff7a');
      if (global.BiddyBoo.app?.sim) {
        global.BiddyBoo.app.sim.callMiloToBall();
      }
    });
    this._renderMiloBall();

    // 3. Kitchen Pedal Bin (mounted cleanly on the left beside the Kitchen Back Door! V1.20)
    this.kitchenBinEl = document.createElement('div');
    this.kitchenBinEl.className = 'kitchen-pedal-bin';
    this.kitchenBinEl.title = 'Kitchen Pedal Bin (click to pop lid!)';
    this.kitchenBinEl.innerHTML = `<svg viewBox="0 0 74 124" width="66" height="110" style="overflow:visible;">
      <!-- Floor contact shadow -->
      <ellipse cx="36" cy="112" rx="28" ry="8" fill="#181c22" opacity="0.38"/>
      <!-- Dark graphite recessed bin opening (visible when pedal lid flips open!) -->
      <ellipse cx="36" cy="24" rx="24" ry="7.5" fill="#232830" stroke="${OUTLINE}" stroke-width="2.4"/>
      <!-- Sleek cel-shaded stainless-steel cylindrical pedal bin body -->
      <path d="M 12,24 L 15,104 C 15,111 25,114 36,114 C 47,114 57,111 57,104 L 60,24 Z"
            fill="#9fa9b5" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Sunlit brushed-steel vertical specular highlights & dark right rim shade -->
      <path d="M 19,27 L 21,105 L 28,107 L 26,27 Z" fill="#d8e1eb" opacity="0.72"/>
      <path d="M 46,27 L 45,107 L 54,104 L 56,27 Z" fill="#6f7885" opacity="0.58"/>
      <!-- Dark rubberised base trim ring -->
      <path d="M 14.5,98 C 15,104 25,107 36,107 C 47,107 57,104 57.5,98 L 57,105 C 56,111 46,114 36,114 C 26,114 16,111 15,105 Z"
            fill="#3a404a" stroke="${OUTLINE}" stroke-width="2.1"/>
      <!-- Cute brushed-silver foot pedal sticking out bottom-right -->
      <rect x="44" y="103" width="16" height="7" rx="2.5" fill="#d3dce6" stroke="${OUTLINE}" stroke-width="2.1"/>
      <!-- Animated Flip-Top Domed Lid (pivots open from back-left hinge when Kandy bins a poo bag!) -->
      <g class="bin-lid-group">
        <path d="M 10,25 C 10,12 22,7 36,7 C 50,7 62,12 62,25 C 52,30 20,30 10,25 Z"
              fill="#464e5a" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M 18,16 C 24,11 38,11 47,15" fill="none" stroke="#7d8898" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
        <ellipse cx="36" cy="24.5" rx="25.5" ry="5.5" fill="#687280" stroke="${OUTLINE}" stroke-width="2.2"/>
      </g>
    </svg>`;
    this.kitchenBinEl.style.left = '10px';
    this.kitchenBinEl.style.top = '596px';
    this.kitchenBinEl.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.kitchenBinEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setBinOpen(true);
      if (this.soundFx.playBinClunk) this.soundFx.playBinClunk({ forced: true });
      this.spawnBurst(48, 560, 'CLUNK! 🗑️', '#d7e6f5');
      clearTimeout(this._binClickTimer);
      this._binClickTimer = setTimeout(() => this.setBinOpen(false), 900);
    });
    this.propsLayer.appendChild(this.kitchenBinEl);

    // 4. Milo's Quilted Puppy Pee Mat (right beside the Kitchen Back Door & Pedal Bin! V1.20)
    this.peeMatEl = document.createElement('div');
    this.peeMatEl.className = 'milo-pee-mat';
    this.peeMatEl.title = "Milo's puppy pee mat (click to invite Milo!)";
    this.peeMatEl.innerHTML = `<svg viewBox="0 0 150 62" width="138" height="56">
      <!-- Subtle ground contact shadow -->
      <polygon points="18,12 142,10 132,55 4,56" fill="#181c22" opacity="0.24"/>
      <!-- Sky-blue waterproof taped border -->
      <polygon points="20,9 140,8 128,52 6,53" fill="#82ccf2" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Crisp absorbent white diamond-quilted pad center -->
      <polygon points="27,15 131,14 121,46 15,47" fill="#f7fbff" stroke="#5aa5cc" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Subtle quilted criss-cross diamond stitches -->
      <g stroke="#c6e3f5" stroke-width="1.2" opacity="0.85">
        <line x1="44" y1="15" x2="28" y2="47"/><line x1="72" y1="14" x2="58" y2="47"/>
        <line x1="100" y1="14" x2="88" y2="46"/><line x1="124" y1="14" x2="114" y2="46"/>
        <line x1="22" y1="26" x2="128" y2="25"/><line x1="18" y1="37" x2="124" y2="36"/>
      </g>
      <!-- Tiny cute paw-print emblem printed in corner of pad -->
      <g fill="#7ec2e8" opacity="0.65" transform="translate(108, 22) scale(0.72)">
        <circle cx="0" cy="0" r="3.5"/><circle cx="-4.5" cy="-4.5" r="2"/><circle cx="0" cy="-6" r="2"/><circle cx="4.5" cy="-4.5" r="2"/>
      </g>
      <!-- Animated golden wee puddle (fades in smoothly when Milo cocks his leg & dries naturally!) -->
      <ellipse class="pee-mat-spot" id="peeMatSpot" cx="68" cy="31" rx="22" ry="9.5" fill="#f2dc5d" stroke="#d4b534" stroke-width="1.4"/>
    </svg>`;
    this.peeMatEl.style.left = '100px';
    this.peeMatEl.style.top = '688px';
    this.peeMatEl.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.peeMatEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (global.BiddyBoo.app?.sim?.triggerMiloPeeMat) {
        global.BiddyBoo.app.sim.triggerMiloPeeMat();
      }
    });
    this.propsLayer.appendChild(this.peeMatEl);
    this._peeSpotTimer = 0;

    // 5. Dynamic Milo House Poop prop (spawned randomly with rising cartoon steam until Kandy bags & bins it!)
    this.activePoop = null;
    this._poopSteamTick = 0;
  }

  setBinOpen(open) {
    if (this.kitchenBinEl) {
      this.kitchenBinEl.classList.toggle('is-open', Boolean(open));
    }
  }

  showPeeMatSpot(duration = 18.0) {
    this._peeSpotTimer = duration;
    if (this.peeMatEl) {
      this.peeMatEl.classList.add('has-wee');
    }
  }

  spawnMiloPoop(x, y) {
    this.clearMiloPoop();
    const el = document.createElement('div');
    el.className = 'milo-poop-prop';
    el.title = 'Oops! Milo had an accident — Kandy is on cleanup duty!';
    el.innerHTML = `<svg viewBox="-26 -54 52 70" width="46" height="62" style="overflow:visible;">
      <!-- Floor contact shadow -->
      <ellipse cx="0" cy="9" rx="18" ry="6" fill="#2b1e15" opacity="0.26"/>
      <!-- Unmistakable animated Saturday-morning wavy rising steam curls right above the swirl! -->
      <g class="poop-steam-lines" fill="none" stroke-linecap="round">
        <path d="M -10,-15 C -16,-23 -4,-30 -10,-39" stroke="#7d8f56" stroke-width="3.4" opacity="0.68"/>
        <path d="M -10,-15 C -16,-23 -4,-30 -10,-39" stroke="#ecf4d8" stroke-width="1.8" opacity="0.92"/>
        <path d="M 0,-18 C 6,-27 -5,-36 1,-47" stroke="#7d8f56" stroke-width="3.6" opacity="0.72"/>
        <path d="M 0,-18 C 6,-27 -5,-36 1,-47" stroke="#ecf4d8" stroke-width="1.9" opacity="0.95"/>
        <path d="M 10,-15 C 16,-23 5,-30 11,-39" stroke="#7d8f56" stroke-width="3.4" opacity="0.68"/>
        <path d="M 10,-15 C 16,-23 5,-30 11,-39" stroke="#ecf4d8" stroke-width="1.8" opacity="0.92"/>
      </g>
      <!-- Classic Saturday-morning 3-tier cartoon brown poop swirl -->
      <ellipse cx="0" cy="5.5" rx="15.5" ry="6.5" fill="#734526" stroke="${OUTLINE}" stroke-width="2.4"/>
      <ellipse cx="0" cy="-0.5" rx="11.5" ry="5.5" fill="#824f2c" stroke="${OUTLINE}" stroke-width="2.3"/>
      <path d="M -7,-4 C -7,-10 0,-14 2,-16 C 3,-11 8,-9 7,-4 C 5,-1 -5,-1 -7,-4 Z"
            fill="#8f5934" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Warm sunlit cel highlight on swirl -->
      <path d="M -9,4 Q -4,1.5 2,2.5 M -6,-2 Q -2,-4.5 2,-3" fill="none" stroke="#b07549" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
    </svg>`;
    el.style.left = `${(x - 23).toFixed(1)}px`;
    el.style.top = `${(y - 52).toFixed(1)}px`;
    el.style.zIndex = String(Math.round(y - 2));
    this.propsLayer.appendChild(el);

    this.activePoop = { x, y, el };
    this._poopSteamTick = 0;
    this.spawnParticles(x, y - 36, 'stink', 2);
    return this.activePoop;
  }

  clearMiloPoop() {
    if (this.activePoop && this.activePoop.el) {
      this.activePoop.el.remove();
    }
    this.activePoop = null;
  }

  hasActivePoop() {
    return Boolean(this.activePoop);
  }

  isBinOpen() {
    return Boolean(this.kitchenBinEl?.classList.contains('is-open'));
  }

  setMiloUnderBlanket(isUnder) {
    if (this.miloBlanketEl) {
      this.miloBlanketEl.style.opacity = isUnder ? '0' : '1';
    }
  }

  bounceMiloBall(dir = 1) {
    if (!this.miloBall) return;
    this.miloBall.vx = dir * (150 + Math.random() * 110);
    this.miloBall.vy = -145 - Math.random() * 55;
    this.miloBall.floorY = 672 + Math.random() * 52;
    this.soundFx.playBallBounce();
  }

  _renderMiloBall() {
    if (!this.miloBall) return;
    const b = this.miloBall;
    b.el.style.transform = `translate(${(b.x - 14).toFixed(1)}px, ${(b.y - 14).toFixed(1)}px) rotate(${b.rot.toFixed(1)}deg)`;
    b.el.style.zIndex = Math.round(b.floorY + 2);
  }

  knockProp(propId, dir = null) {
    const prop = this.props.get(propId);
    if (!prop || prop.state !== 'standing') return false;
    const d = dir || prop.knockDir || (Math.random() < 0.5 ? -1 : 1);
    prop.state = 'falling';
    prop.vx = d * (85 + Math.random() * 55);
    prop.vy = -135 - Math.random() * 55;
    prop.vrot = d * (240 + Math.random() * 140);
    prop.fallenTimer = 0;
    this.soundFx.playBap();
    this.spawnBurst(prop.x, prop.y - 14, 'BONK!', '#ffdf4d');
    return true;
  }

  resetProp(propId) {
    const prop = this.props.get(propId);
    if (!prop) return;
    prop.x = prop.homeX;
    prop.y = prop.homeY;
    prop.vx = 0;
    prop.vy = 0;
    prop.rot = 0;
    prop.vrot = 0;
    prop.state = 'standing';
    prop.fallenTimer = 0;
    prop.el.classList.remove('is-fallen');
    this._renderProp(prop);
  }

  resetAllProps() {
    let count = 0;
    for (const prop of this.props.values()) {
      if (prop.state !== 'standing') {
        this.resetProp(prop.id);
        this.spawnBurst(prop.homeX, prop.homeY - 14, '✨', '#fff4a3');
        count++;
      }
    }
    return count;
  }

  getKnockedCount() {
    let n = 0;
    for (const p of this.props.values()) if (p.state !== 'standing') n++;
    return n;
  }

  triggerCatFlap() {
    this.flapSwing = 1.0;
    this.soundFx.playFlap();
  }

  triggerKeyboardTyping() {
    const msgs = [
      'mrrrrrpp;;;asdfk',
      'feed me NOW!!!!',
      'jjjjjjjjjjjjjjj',
      'rani wuz here 👑',
      'wwwwwwwwwwwwwww',
      'tuna.exe loaded',
    ];
    this.monitorText = msgs[Math.floor(Math.random() * msgs.length)];
    this.monitorTimer = 6.5;
    const el = this.ambientLayer.querySelector('#pcScreenText');
    if (el) el.textContent = this.monitorText;
  }

  triggerKandyTyping() {
    const msgs = [
      'biddyboo V1.5!',
      'git push origin',
      'coffee.exe ☕',
      'Rani = Boss 👑',
      'PSA 10 pull! ✨',
      'coding live 💻',
    ];
    this.monitorText = msgs[Math.floor(Math.random() * msgs.length)];
    this.monitorTimer = 6.5;
    const el = this.ambientLayer.querySelector('#pcScreenText');
    if (el) el.textContent = this.monitorText;
  }

  setTvOn(on) {
    this.tvOn = Boolean(on);
    const tvEl = this.ambientLayer.querySelector('#tvOverlay');
    if (tvEl) tvEl.classList.toggle('tv-off', !this.tvOn);
  }

  setDoorOpen(door, isOpen) {
    const id = door === 'back' ? '#backDoorOverlay' : '#frontDoorOverlay';
    const el = this.ambientLayer.querySelector(id);
    if (el) el.classList.toggle('is-open', Boolean(isOpen));
  }

  setRaniWaitingOutside(door, waiting) {
    const id = door === 'back' ? '#backDoorRaniWait' : '#frontDoorRaniWait';
    const el = this.ambientLayer.querySelector(id);
    if (el) el.classList.toggle('is-waiting', Boolean(waiting));
  }

  setVisitorDoorbell(active, label = 'DING-DONG! 🔔') {
    const el = this.ambientLayer.querySelector('#frontDoorbellWait');
    const txt = this.ambientLayer.querySelector('#frontDoorbellText');
    if (txt && label) txt.textContent = label;
    if (el) el.classList.toggle('is-ringing', Boolean(active));
  }

  setDiscoMode(active) {
    const on = Boolean(active);
    this.discoActive = on;
    const discoEl = this.ambientLayer.querySelector('#discoOverlay');
    const neonEl = this.ambientLayer.querySelector('#kitchenDiscoGlow');
    if (discoEl) discoEl.classList.toggle('is-active', on);
    if (neonEl) neonEl.classList.toggle('disco-boost', on);
  }

  setFloorPuzzle(active) {
    const on = Boolean(active);
    this.floorPuzzleActive = on;
    const el = this.ambientLayer.querySelector('#floorPuzzleOverlay');
    if (el) el.classList.toggle('is-active', on);
  }

  // Drop a playable cartoon yarn ball or cat treat onto the floor!
  spawnToy(type, x, y) {
    // Keep max 4 active toys/treats so the house stays tidy
    if (this.toys.length >= 4) {
      const oldest = this.toys.shift();
      oldest.el.remove();
    }
    const clamped = global.BiddyBoo.ROOM.clampToWalkableFloor(x, y);
    const el = document.createElement('div');
    el.className = 'floor-toy';
    if (type === 'yarn') {
      const colors = ['#ec4e6e', '#3ba3e0', '#f4a236', '#9b5de5'];
      const col = colors[Math.floor(Math.random() * colors.length)];
      el.innerHTML = `<svg viewBox="-16 -16 32 32" width="30" height="30">
        <circle cx="0" cy="0" r="12" fill="${col}" stroke="${OUTLINE}" stroke-width="2.4"/>
        <path d="M -8,-7 Q 2,-1 9,-6 M -10,1 Q 0,6 10,0 M -6,9 Q 1,4 7,8" fill="none" stroke="${OUTLINE}" stroke-width="1.6" opacity="0.65"/>
        <path d="M 10,6 Q 16,10 13,14" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`;
    } else {
      el.innerHTML = `<svg viewBox="-16 -12 32 24" width="28" height="22">
        <path d="M -10,0 C -8,-7 3,-7 7,0 C 3,7 -8,7 -10,0 Z" fill="#f09d46" stroke="${OUTLINE}" stroke-width="2.2"/>
        <polygon points="6,0 13,-5 13,5" fill="#f09d46" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
        <circle cx="-4" cy="-1.5" r="1.4" fill="${OUTLINE}"/>
      </svg>`;
    }
    this.toysLayer.appendChild(el);
    const toy = {
      id: `toy_${Date.now()}_${Math.random()}`,
      type,
      x: clamped.x,
      y: clamped.y - 60,
      floorY: clamped.y,
      vx: (Math.random() - 0.5) * 140,
      vy: -90,
      rot: 0,
      life: type === 'yarn' ? 24 : 18,
      consumed: false,
      el,
    };
    this.toys.push(toy);
    this._renderToy(toy);
    return toy;
  }

  batToy(toy, dir) {
    if (!toy || toy.consumed) return;
    toy.vx = dir * (160 + Math.random() * 110);
    toy.vy = -120 - Math.random() * 60;
    this.soundFx.playBap();
  }

  consumeToy(toy) {
    if (!toy || toy.consumed) return;
    toy.consumed = true;
    toy.el.remove();
    this.toys = this.toys.filter((t) => t !== toy);
    this.spawnBurst(toy.x, toy.floorY - 18, 'YUM!', '#ffe57f');
  }

  spawnParticles(x, y, kind = 'dust', count = 5) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = `particle particle-${kind}`;
      const isFloat = kind === 'bubble' || kind === 'steam' || kind === 'smoke' || kind === 'stink' || kind === 'heart' || kind === 'confetti' || kind === 'note';
      if (kind === 'heart') el.textContent = '♥';
      if (kind === 'note') {
        const notes = ['🎵', '🎶', '♪'];
        el.textContent = notes[Math.floor(Math.random() * notes.length)];
      }
      if (kind === 'confetti') {
        const colors = ['#ff6ba8', '#ffe156', '#46e8ff', '#a56eff', '#68e37b'];
        el.style.background = colors[Math.floor(Math.random() * colors.length)];
      }
      const size = kind === 'sand' ? 5 + Math.random() * 4
        : (kind === 'drop' ? 6
        : (kind === 'bubble' ? 7 + Math.random() * 7
        : (kind === 'steam' || kind === 'smoke' ? 10 + Math.random() * 8 : 9 + Math.random() * 6)));
      if (kind !== 'heart' && kind !== 'note') {
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
      }
      this.particlesLayer.appendChild(el);
      this.particles.push({
        el,
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * (kind === 'sand' ? 90 : (isFloat ? 26 : 55)),
        vy: isFloat ? (-26 - Math.random() * 34) : (-35 - Math.random() * 65),
        gravity: isFloat ? -12 : 190,
        life: isFloat ? (0.85 + Math.random() * 0.45) : (0.55 + Math.random() * 0.4),
        maxLife: isFloat ? 1.25 : 0.9,
      });
    }
  }

  spawnBurst(x, y, text, bg = '#ffdf4d') {
    const el = document.createElement('div');
    el.className = 'comic-burst';
    el.textContent = text;
    el.style.background = bg;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    this.particlesLayer.appendChild(el);
    this.particles.push({
      el,
      isBurst: true,
      x,
      y,
      vx: 0,
      vy: -24,
      gravity: 0,
      life: 1.05,
      maxLife: 1.05,
    });
  }

  _renderProp(prop) {
    prop.el.style.transform = `translate(${(prop.x - 16).toFixed(1)}px, ${(prop.y - 16).toFixed(1)}px) rotate(${prop.rot.toFixed(1)}deg)`;
    prop.el.style.zIndex = Math.round(prop.y);
  }

  _renderToy(toy) {
    toy.el.style.transform = `translate(${(toy.x - 15).toFixed(1)}px, ${(toy.y - 15).toFixed(1)}px) rotate(${toy.rot.toFixed(1)}deg)`;
    toy.el.style.zIndex = Math.round(toy.floorY);
  }

  update(dt) {
    this.time += dt;

    // 1. Update knockable props physics
    for (const prop of this.props.values()) {
      if (prop.state === 'falling') {
        prop.vy += 680 * dt;
        prop.x += prop.vx * dt;
        prop.y += prop.vy * dt;
        prop.rot += prop.vrot * dt;

        // Keep cleanly inside room
        prop.x = Math.max(120, Math.min(1340, prop.x));

        if (prop.y >= prop.floorY) {
          prop.y = prop.floorY;
          if (Math.abs(prop.vy) > 120) {
            prop.vy = -prop.vy * 0.36;
            prop.vx *= 0.62;
            prop.vrot *= 0.5;
            this.soundFx.playClink();
            this.spawnParticles(prop.x, prop.y, 'dust', 4);
          } else {
            prop.vy = 0;
            prop.vx = 0;
            prop.vrot = 0;
            prop.state = 'fallen';
            prop.el.classList.add('is-fallen');
          }
        }
        this._renderProp(prop);
      } else if (prop.state === 'fallen') {
        prop.fallenTimer += dt;
        // Gently auto-tidy after 38 seconds so the room keeps producing new chaos!
        if (prop.fallenTimer > 38) {
          this.resetProp(prop.id);
        }
      }
    }

    // 2. Update floor toys / yarn balls
    for (let i = this.toys.length - 1; i >= 0; i--) {
      const toy = this.toys[i];
      toy.life -= dt;
      if (toy.life <= 0) {
        toy.el.remove();
        this.toys.splice(i, 1);
        continue;
      }
      toy.vy += 620 * dt;
      toy.x += toy.vx * dt;
      toy.y += toy.vy * dt;
      toy.rot += toy.vx * dt * 1.4;
      if (toy.x < 120 || toy.x > 1230) {
        toy.vx = -toy.vx * 0.7;
        toy.x = Math.max(120, Math.min(1230, toy.x));
      }
      if (toy.y >= toy.floorY) {
        toy.y = toy.floorY;
        if (Math.abs(toy.vy) > 90) {
          toy.vy = -toy.vy * 0.45;
          toy.vx *= 0.82;
        } else {
          toy.vy = 0;
          toy.vx *= Math.pow(0.18, dt);
        }
      }
      this._renderToy(toy);
    }

    // 2B. Update Milo's special guarded ball physics (stays cleanly on living room floorboards!)
    if (this.miloBall) {
      const b = this.miloBall;
      if (Math.abs(b.vx) > 0.5 || Math.abs(b.vy) > 0.5 || b.y < b.floorY) {
        b.vy += 640 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vx * dt * 1.9;
        if (b.x < 540 || b.x > 1150) {
          b.vx = -b.vx * 0.72;
          b.x = Math.max(540, Math.min(1150, b.x));
        }
        if (b.y >= b.floorY) {
          b.y = b.floorY;
          if (Math.abs(b.vy) > 85) {
            b.vy = -b.vy * 0.5;
            b.vx *= 0.84;
          } else {
            b.vy = 0;
            b.vx *= Math.pow(0.14, dt);
            if (Math.abs(b.vx) < 3) b.vx = 0;
          }
        }
        this._renderMiloBall();
      }
    }

    // 3. Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        pt.el.remove();
        this.particles.splice(i, 1);
        continue;
      }
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      const alpha = Math.min(1, pt.life / (pt.maxLife * 0.55));
      pt.el.style.left = `${pt.x.toFixed(1)}px`;
      pt.el.style.top = `${pt.y.toFixed(1)}px`;
      pt.el.style.opacity = alpha.toFixed(2);
    }

    // 4. Cat flap swing decay
    if (this.flapSwing > 0) {
      this.flapSwing = Math.max(0, this.flapSwing - dt * 1.6);
      const flapEl = this.ambientLayer.querySelector('#catFlapOverlay');
      if (flapEl) {
        const angle = Math.sin(this.flapSwing * Math.PI * 3) * 28 * this.flapSwing;
        flapEl.style.transform = `perspective(120px) rotateX(${angle.toFixed(1)}deg)`;
      }
    }

    // 5. PC Monitor cat-typing overlay timeout
    if (this.monitorTimer > 0) {
      this.monitorTimer -= dt;
      const pcEl = this.ambientLayer.querySelector('#pcOverlay');
      if (pcEl) pcEl.classList.toggle('active', this.monitorTimer > 0);
    }

    // 6. Live Kitchen Wall Digital Clock & Date refresh (zero DOM thrashing — only updates when second/date changes!)
    this.syncWallClock();

    // 7. Milo's Pee Mat drying timer & continuous rising steam wisps above active Milo house poop!
    if (this._peeSpotTimer > 0) {
      this._peeSpotTimer -= dt;
      if (this._peeSpotTimer <= 0 && this.peeMatEl) {
        this.peeMatEl.classList.remove('has-wee');
      }
    }
    if (this.activePoop) {
      this._poopSteamTick += dt;
      if (this._poopSteamTick >= 0.72) {
        this._poopSteamTick = 0;
        this.spawnParticles(this.activePoop.x + (Math.random() - 0.5) * 14, this.activePoop.y - 38, 'stink', 1);
      }
    }
  }
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.RoomWorld = RoomWorld;
})(window);
