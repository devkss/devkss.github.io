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
    this.toys = []; // user-tossed yarn balls, treats, or catnip!
    this.tvOn = true;
    this.tvChannel = 'action'; // 'action' | 'football' | 'superheroes' | 'cat_tv'
    this.lampOn = false;
    this._lastAutoLampDark = null;
    this.flapSwing = 0;
    this.monitorText = '';
    this.monitorTimer = 0;
    this.time = 0;

    this._buildOverlayLayers();
    this._initPortals();
    this._initProps();
    this._initMiloItems();
    this._bindAtmosphereLampSync();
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

      <!-- Seamless V1.23 Wall Remodel: Erase old trading cards & old small angled TV (keeping stair beam crisp!) -->
      <div class="wall-remodel-patch wall-patch-old-tv-cards" id="oldTvCardsWallPatch" aria-hidden="true">
        <svg viewBox="650 282 205 140" width="205" height="140" style="display:block;overflow:visible;">
          <defs>
            <linearGradient id="livingWallCream" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#ebe7d4"/>
              <stop offset="55%" stop-color="#eee8d2"/>
              <stop offset="100%" stop-color="#f1e9ce"/>
            </linearGradient>
          </defs>
          <!-- Clean cream wall over old trading card frame (655..761, 286..416) -->
          <rect x="653" y="286" width="110" height="131" rx="2" fill="url(#livingWallCream)"/>
          <!-- Clean cream wall over old tiny angled TV strictly below the white diagonal stair beam -->
          <polygon points="755,288 852,416 852,421 755,421" fill="url(#livingWallCream)"/>
          <!-- Subtle warm underside shadow directly beneath the diagonal white stair beam -->
          <polygon points="759,283 854,408 848,415 755,292" fill="#d8cfb8" opacity="0.52"/>
          <!-- Crisp redrawn white diagonal stair beam underside edge where old TV bezel overlapped -->
          <polygon points="761,282 775,282 855,387 855,408" fill="#f7f5ee"/>
          <line x1="761" y1="282" x2="855" y2="407" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
        </svg>
      </div>

      <!-- Seamless V1.23 Wall Remodel: Remove old photos next to figure shelf & mount Relocated Marvel Trading Card Display! -->
      <div class="wall-remodel-patch wall-patch-photos" id="photosWallPatch" aria-hidden="true"></div>
      <div class="trading-card-wall-frame" id="tradingCardWallFrame" aria-hidden="true">
        <svg viewBox="0 0 96 112" width="96" height="112" style="display:block;">
          <!-- Dark charcoal bevelled cel-shaded display cabinet -->
          <rect x="2" y="2" width="92" height="108" rx="4" fill="#322d34" stroke="${OUTLINE}" stroke-width="2.6"/>
          <rect x="7" y="7" width="82" height="98" rx="2" fill="#1e1c24" stroke="${OUTLINE}" stroke-width="1.6"/>
          <!-- 4x3 Grid of 12 vivid glowing Marvel Holo Trading Cards! -->
          <!-- Row 1 -->
          <g stroke="${OUTLINE}" stroke-width="1.2">
            <rect x="11" y="11" width="16" height="27" rx="1.5" fill="#4aa8f0"/><rect x="13" y="14" width="12" height="14" fill="#d7f3ff" stroke="none"/><rect x="15" y="16" width="8" height="10" rx="1" fill="#e03a4b" stroke="none"/>
            <rect x="31" y="11" width="16" height="27" rx="1.5" fill="#a263eb"/><rect x="33" y="14" width="12" height="14" fill="#efe0ff" stroke="none"/><circle cx="39" cy="21" r="4.2" fill="#68e37b" stroke="none"/>
            <rect x="51" y="11" width="16" height="27" rx="1.5" fill="#f5b83d"/><rect x="53" y="14" width="12" height="14" fill="#fff4c4" stroke="none"/><polygon points="59,15 63,24 55,24" fill="#d93232" stroke="none"/>
            <rect x="71" y="11" width="16" height="27" rx="1.5" fill="#e04868"/><rect x="73" y="14" width="12" height="14" fill="#ffd9e2" stroke="none"/><circle cx="79" cy="21" r="4" fill="#3a86e8" stroke="none"/>
            <!-- Row 2 -->
            <rect x="11" y="42" width="16" height="27" rx="1.5" fill="#46c978"/><rect x="13" y="45" width="12" height="14" fill="#d7ffe6" stroke="none"/><rect x="15" y="47" width="8" height="9" rx="1" fill="#218c4a" stroke="none"/>
            <rect x="31" y="42" width="16" height="27" rx="1.5" fill="#3bc4e8"/><rect x="33" y="45" width="12" height="14" fill="#d4f7ff" stroke="none"/><circle cx="39" cy="52" r="4.2" fill="#ff9f38" stroke="none"/>
            <rect x="51" y="42" width="16" height="27" rx="1.5" fill="#e05646"/><rect x="53" y="45" width="12" height="14" fill="#ffe1d4" stroke="none"/><circle cx="59" cy="52" r="4.2" fill="#ffe156" stroke="none"/>
            <rect x="71" y="42" width="16" height="27" rx="1.5" fill="#8f66f0"/><rect x="73" y="45" width="12" height="14" fill="#e6dcff" stroke="none"/><polygon points="79,46 83,56 75,56" fill="#46e8ff" stroke="none"/>
            <!-- Row 3 -->
            <rect x="11" y="73" width="16" height="27" rx="1.5" fill="#f08c42"/><rect x="13" y="76" width="12" height="14" fill="#ffebd4" stroke="none"/><circle cx="19" cy="83" r="4" fill="#a263eb" stroke="none"/>
            <rect x="31" y="73" width="16" height="27" rx="1.5" fill="#52d68a"/><rect x="33" y="76" width="12" height="14" fill="#dcffeb" stroke="none"/><rect x="35" y="78" width="8" height="9" rx="1" fill="#e03a5a" stroke="none"/>
            <rect x="51" y="73" width="16" height="27" rx="1.5" fill="#5698f0"/><rect x="53" y="76" width="12" height="14" fill="#dcecff" stroke="none"/><circle cx="59" cy="83" r="4" fill="#ffe156" stroke="none"/>
            <rect x="71" y="73" width="16" height="27" rx="1.5" fill="#f05a98"/><rect x="73" y="76" width="12" height="14" fill="#ffdeec" stroke="none"/><polygon points="79,77 83,87 75,87" fill="#36c2e8" stroke="none"/>
          </g>
          <!-- Subtle diagonal glass reflection sheen across card cabinet -->
          <polygon points="8,8 48,8 8,66" fill="#ffffff" opacity="0.10"/>
          <polygon points="62,8 88,8 28,104 8,104" fill="#ffffff" opacity="0.06"/>
        </svg>
      </div>

      <!-- Large Front-Facing Flat-Screen 4-Channel Cartoon Wall TV (Action, Football, Superheroes, Cat TV! V1.23) -->
      <div class="tv-screen-overlay" id="tvOverlay" data-channel="action" title="Click to change TV channel or switch off! 📺">
        <div class="tv-bezel-inner">
          <div class="tv-channel-mount" id="tvChannelMount"></div>
          <div class="tv-bars"></div>
        </div>
        <span class="tv-power-led" aria-hidden="true"></span>
      </div>

      <!-- PC Monitor overlay (shows funny cat-typed gibberish when a cat sits on the desk!) -->
      <div class="pc-monitor-overlay" id="pcOverlay">
        <div class="pc-screen-text" id="pcScreenText"></div>
      </div>

      <!-- Clickable Warm Glowing Sideboard Lamp (auto-ON at sunset/night, auto-OFF at daylight! V1.22) -->
      <div class="lamp-glow-overlay lamp-off" id="lampOverlay" title="Click to switch lamp on or off! 💡">
        <div class="lamp-ambient-cone" aria-hidden="true"></div>
        <div class="lamp-shade-glow" aria-hidden="true"></div>
      </div>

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

    // Interactive room toggles (TV cycles 7 live cartoon channels -> OFF; Lamp cycles Off -> Low -> Medium -> High -> Off!)
    const tvEl = this.ambientLayer.querySelector('#tvOverlay');
    this.tvMountEl = this.ambientLayer.querySelector('#tvChannelMount');
    this._renderTvChannel(this.tvChannel);
    tvEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const order = ['action', 'football', 'superheroes', 'cat_tv', 'music', 'news', 'documentary'];
      if (!this.tvOn) {
        this.setTvOn(true, 'action');
        this.spawnBurst(731, 296, 'ACTION FILM! 💥', '#ffd094');
      } else {
        const idx = order.indexOf(this.tvChannel);
        if (idx >= 0 && idx < order.length - 1) {
          const next = order[idx + 1];
          this.setTvOn(true, next);
          const labels = {
            football: 'FOOTBALL! ⚽',
            superheroes: 'MARVEL! 🦸',
            cat_tv: 'CAT TV! 🐦',
            music: 'MUSIC TV! 🎵',
            news: 'BREAKING NEWS! 📰',
            documentary: 'WILDLIFE DOC! 🦁',
          };
          this.spawnBurst(731, 296, labels[next] || 'CLICK!', '#a9e2ff');
        } else {
          this.setTvOn(false);
          this.spawnBurst(731, 296, 'TV OFF', '#dce6f2');
        }
      }
    });

    const lampEl = this.ambientLayer.querySelector('#lampOverlay');
    lampEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextLevel = ((this.lampLevel || 0) + 1) % 4;
      this.setLampLevel(nextLevel);
      const bursts = [
        { txt: 'LAMP OFF', col: '#d5dce8' },
        { txt: 'LAMP: LOW 💡', col: '#fff1b8' },
        { txt: 'LAMP: MEDIUM 💡', col: '#ffe98a' },
        { txt: 'LAMP: HIGH! 💡✨', col: '#ffdf5e' },
      ];
      const b = bursts[nextLevel];
      this.spawnBurst(1110, 356, b.txt, b.col);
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
    this.peeMatEl.innerHTML = `<svg viewBox="0 0 150 62" width="130" height="54">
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
    this.peeMatEl.style.left = '90px';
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

    // 5. Milo's Own Turquoise Food Bowl (right next to his Pee Mat! V1.22)
    this.miloBowlEl = document.createElement('div');
    this.miloBowlEl.className = 'milo-own-bowl';
    this.miloBowlEl.title = "Milo's own food bowl (click to call Milo for dinner! 🦴)";
    this.miloBowlEl.innerHTML = `<svg viewBox="0 0 60 38" width="54" height="34">
      <!-- Floor contact shadow -->
      <ellipse cx="30" cy="31" rx="25" ry="6.5" fill="#181c22" opacity="0.34"/>
      <!-- Crunchy kibble mound inside bowl -->
      <ellipse cx="30" cy="14" rx="18" ry="6.2" fill="#7a4c28" stroke="${OUTLINE}" stroke-width="2"/>
      <circle cx="23" cy="12.5" r="2.4" fill="#9c6638"/><circle cx="30" cy="11.5" r="2.6" fill="#683d1d"/>
      <circle cx="36" cy="13" r="2.3" fill="#9c6638"/><circle cx="27" cy="14.5" r="2.2" fill="#8b582e"/>
      <circle cx="33" cy="14.8" r="2.1" fill="#683d1d"/>
      <!-- Cel-shaded turquoise slanted pet bowl matching Milo's bow tie! -->
      <path d="M 9,14 L 5,27 C 5,32 16,35 30,35 C 44,35 55,32 55,27 L 51,14 C 46,18 14,18 9,14 Z"
            fill="#36c2cc" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- Rim highlight & shade -->
      <path d="M 9,14 C 14,18 46,18 51,14" fill="none" stroke="#92f0f5" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 41,17 L 43,33 C 49,32 54,30 55,27 L 51,14 Z" fill="#1f8c94" opacity="0.45"/>
      <!-- Crisp white dog bone emblem on front of bowl -->
      <g fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.3" transform="translate(30, 25.5)">
        <rect x="-7" y="-2.2" width="14" height="4.4" rx="1.6"/>
        <circle cx="-7.5" cy="-2" r="2.4"/><circle cx="-7.5" cy="2" r="2.4"/>
        <circle cx="7.5" cy="-2" r="2.4"/><circle cx="7.5" cy="2" r="2.4"/>
      </g>
    </svg>`;
    this.miloBowlEl.style.left = '228px';
    this.miloBowlEl.style.top = '704px';
    this.miloBowlEl.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.miloBowlEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (global.BiddyBoo.app?.sim?.triggerMiloOwnBowl) {
        global.BiddyBoo.app.sim.triggerMiloOwnBowl();
      }
    });
    this.propsLayer.appendChild(this.miloBowlEl);

    // 6. Milo's Favourite Soft Brown Teddy Bear Toy (carry around or hilariously hump! V1.22)
    this.miloTeddy = { x: 768, y: 720, state: 'floor' };
    this.miloTeddyEl = document.createElement('div');
    this.miloTeddyEl.className = 'milo-teddy-prop';
    this.miloTeddyEl.title = "Milo's favourite brown teddy bear (click to invite Milo!)";
    this.miloTeddyEl.innerHTML = `<svg viewBox="-26 -28 52 46" width="44" height="40" style="overflow:visible;">
      <!-- Soft shadow -->
      <ellipse cx="0" cy="11" rx="17" ry="5.5" fill="#2b1e15" opacity="0.24"/>
      <!-- Cute plush stubby legs sticking forward -->
      <ellipse cx="-10" cy="8" rx="6.5" ry="5.5" fill="#8f5732" stroke="${OUTLINE}" stroke-width="2.1"/>
      <ellipse cx="-10" cy="8.5" rx="3.4" ry="2.8" fill="#cfa072"/>
      <ellipse cx="10" cy="8" rx="6.5" ry="5.5" fill="#8f5732" stroke="${OUTLINE}" stroke-width="2.1"/>
      <ellipse cx="10" cy="8.5" rx="3.4" ry="2.8" fill="#cfa072"/>
      <!-- Soft round tummy & stitched belly patch -->
      <ellipse cx="0" cy="2" rx="12" ry="11" fill="#9c6138" stroke="${OUTLINE}" stroke-width="2.3"/>
      <ellipse cx="0" cy="3" rx="7" ry="6.5" fill="#d9ab7c" stroke="${OUTLINE}" stroke-width="1.3"/>
      <!-- Little outstretched plush arms -->
      <ellipse cx="-12.5" cy="-1" rx="5" ry="4" transform="rotate(-24 -12.5 -1)" fill="#8f5732" stroke="${OUTLINE}" stroke-width="2"/>
      <ellipse cx="12.5" cy="-1" rx="5" ry="4" transform="rotate(24 12.5 -1)" fill="#8f5732" stroke="${OUTLINE}" stroke-width="2"/>
      <!-- Round teddy ears -->
      <circle cx="-9.5" cy="-18.5" r="5" fill="#8f5732" stroke="${OUTLINE}" stroke-width="2.1"/>
      <circle cx="-9.5" cy="-18.5" r="2.4" fill="#cfa072"/>
      <circle cx="9.5" cy="-18.5" r="5" fill="#8f5732" stroke="${OUTLINE}" stroke-width="2.1"/>
      <circle cx="9.5" cy="-18.5" r="2.4" fill="#cfa072"/>
      <!-- Fluffy brown bear head & snout -->
      <circle cx="0" cy="-11.5" r="10.5" fill="#a6683d" stroke="${OUTLINE}" stroke-width="2.3"/>
      <ellipse cx="0" cy="-8.5" rx="5.2" ry="4" fill="#e0b589" stroke="${OUTLINE}" stroke-width="1.3"/>
      <ellipse cx="0" cy="-9.8" rx="2.4" ry="1.6" fill="#3a2419"/>
      <path d="M -2.2,-7 Q 0,-5.4 2.2,-7" fill="none" stroke="#3a2419" stroke-width="1.3" stroke-linecap="round"/>
      <!-- Cute glossy black button eyes -->
      <circle cx="-4.2" cy="-13" r="1.8" fill="#1c1411"/><circle cx="-4.8" cy="-13.6" r="0.6" fill="#fff"/>
      <circle cx="4.2" cy="-13" r="1.8" fill="#1c1411"/><circle cx="3.6" cy="-13.6" r="0.6" fill="#fff"/>
      <!-- Red stitched mini bow tie on teddy! -->
      <polygon points="0,-2 -5,-4.5 -5,0.5" fill="#d94848" stroke="${OUTLINE}" stroke-width="1.2"/>
      <polygon points="0,-2 5,-4.5 5,0.5" fill="#d94848" stroke="${OUTLINE}" stroke-width="1.2"/>
    </svg>`;
    this.miloTeddyEl.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.miloTeddyEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (global.BiddyBoo.app?.sim?.triggerMiloTeddyAction) {
        global.BiddyBoo.app.sim.triggerMiloTeddyAction();
      }
    });
    this.propsLayer.appendChild(this.miloTeddyEl);
    this._renderMiloTeddy();

    // 7. Dynamic Milo House Poop prop (spawned randomly with rising cartoon steam until Kandy bags & bins it!)
    this.activePoop = null;
    this._poopSteamTick = 0;
  }

  _renderMiloTeddy() {
    if (!this.miloTeddyEl || !this.miloTeddy) return;
    const t = this.miloTeddy;
    this.miloTeddyEl.style.left = `${(t.x - 22).toFixed(1)}px`;
    this.miloTeddyEl.style.top = `${(t.y - 32).toFixed(1)}px`;
    this.miloTeddyEl.style.zIndex = String(Math.round(t.y - 1));
    this.miloTeddyEl.style.display = t.state === 'floor' ? '' : 'none';
    this.miloTeddyEl.style.opacity = t.state === 'floor' ? '1' : '0';
    this.miloTeddyEl.style.pointerEvents = t.state === 'floor' ? 'auto' : 'none';
  }

  setMiloTeddyState(state = 'floor', x = null, y = null) {
    if (!this.miloTeddy) return;
    this.miloTeddy.state = state;
    if (typeof x === 'number' && typeof y === 'number') {
      const clamped = global.BiddyBoo.ROOM.clampToWalkableFloor(x, y);
      this.miloTeddy.x = Math.max(545, Math.min(1110, clamped.x));
      this.miloTeddy.y = Math.max(668, Math.min(732, clamped.y));
    }
    this._renderMiloTeddy();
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
    el.style.pointerEvents = 'auto';
    el.style.cursor = 'pointer';
    el.title = "Milo's steaming poop — click to call Kandy with a green poo bag! 💩🛍️";
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      global.BiddyBoo.app?.sim?.kandy?.cleanUpActivePoopNow?.();
    });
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

  _bindAtmosphereLampSync() {
    const syncLamp = (state) => {
      if (!state) return;
      const isDark = state.phase === 'sunset' || state.phase === 'night';
      if (this._lastAutoLampDark !== isDark) {
        this._lastAutoLampDark = isDark;
        this.setLampOn(isDark);
      }
    };
    const atm = global.BiddyBoo.atmosphere;
    if (atm) {
      syncLamp(atm.getState());
      atm.onChange(syncLamp);
    } else {
      this.setLampOn(false);
    }
  }

  setLampLevel(level) {
    const lv = Math.max(0, Math.min(3, Math.round(Number(level) || 0)));
    this.lampLevel = lv;
    this.lampOn = lv > 0;
    const lampEl = this.ambientLayer.querySelector('#lampOverlay');
    if (lampEl) {
      lampEl.dataset.lampLevel = String(lv);
      lampEl.classList.toggle('lamp-off', lv === 0);
      lampEl.classList.toggle('lamp-on', lv > 0);
    }
  }

  setLampOn(on) {
    // High glow (3) matches the full ON setting; false turns OFF (0)!
    this.setLampLevel(on ? 3 : 0);
  }

  _renderTvChannel(channel = 'action') {
    if (!this.tvMountEl) return;
    let svg = '';
    if (channel === 'football') {
      // Widescreen Computer Football Game (West Ham claret/sky vs Man Utd red!) when gaming with Max! (V1.23)
      svg = `<svg class="tv-channel-svg" viewBox="0 0 132 82" preserveAspectRatio="none">
        <!-- Stadium crowd & vivid TV broadcast scoreboard -->
        <rect x="0" y="0" width="132" height="15" fill="#172236"/>
        <rect x="16" y="2.5" width="100" height="10" rx="2.5" fill="#0b1220" stroke="#4fe078" stroke-width="1"/>
        <rect x="20" y="4.5" width="6" height="6" rx="1" fill="#7a2039" stroke="#7ec8f2" stroke-width="0.8"/>
        <rect x="106" y="4.5" width="6" height="6" rx="1" fill="#e02424" stroke="#ffffff" stroke-width="0.8"/>
        <text x="66" y="10" text-anchor="middle" font-size="7.4" font-weight="900" fill="#ffe156" font-family="Trebuchet MS, sans-serif">WHU  2 - 2  MUN</text>
        <!-- Crisp widescreen mowed-stripe emerald football pitch -->
        <rect x="0" y="15" width="132" height="67" fill="#2ea84b"/>
        <rect x="0" y="15" width="22" height="67" fill="#37bd57" opacity="0.55"/>
        <rect x="44" y="15" width="22" height="67" fill="#37bd57" opacity="0.55"/>
        <rect x="88" y="15" width="22" height="67" fill="#37bd57" opacity="0.55"/>
        <!-- White touchlines, center circle, penalty boxes & goal nets -->
        <rect x="6" y="19" width="120" height="58" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.92"/>
        <line x1="66" y1="19" x2="66" y2="77" stroke="#ffffff" stroke-width="1.3"/>
        <circle cx="66" cy="48" r="11" fill="none" stroke="#ffffff" stroke-width="1.3"/>
        <circle cx="66" cy="48" r="1.4" fill="#ffffff"/>
        <rect x="6" y="32" width="16" height="32" fill="none" stroke="#ffffff" stroke-width="1.3"/>
        <rect x="110" y="32" width="16" height="32" fill="none" stroke="#ffffff" stroke-width="1.3"/>
        <rect x="2" y="40" width="4" height="16" fill="#e6f2ff" opacity="0.5" stroke="#ffffff" stroke-width="1"/>
        <rect x="126" y="40" width="4" height="16" fill="#e6f2ff" opacity="0.5" stroke="#ffffff" stroke-width="1"/>
        <!-- West Ham claret/sky players vs Man Utd red players darting across pitch! -->
        <g class="tv-player-a">
          <circle cx="34" cy="36" r="4.6" fill="#7a2039" stroke="#7ec8f2" stroke-width="1.5"/>
          <circle cx="24" cy="59" r="4.6" fill="#7a2039" stroke="#7ec8f2" stroke-width="1.5"/>
          <circle cx="54" cy="61" r="4.6" fill="#7a2039" stroke="#7ec8f2" stroke-width="1.5"/>
          <circle cx="14" cy="48" r="4.0" fill="#ffe156" stroke="#181818" stroke-width="1.2"/>
        </g>
        <g class="tv-player-b">
          <circle cx="96" cy="35" r="4.6" fill="#e02424" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="104" cy="58" r="4.6" fill="#e02424" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="77" cy="31" r="4.6" fill="#e02424" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="118" cy="48" r="4.0" fill="#46e8ff" stroke="#181818" stroke-width="1.2"/>
        </g>
        <!-- Animated bouncing black-and-white football -->
        <g class="tv-ball">
          <circle cx="52" cy="48" r="3.9" fill="#ffffff" stroke="#181818" stroke-width="1.3"/>
          <circle cx="52" cy="48" r="1.5" fill="#181818"/>
        </g>
      </svg>`;
    } else if (channel === 'superheroes') {
      // Widescreen Marvel Superheroes Fighting Doctor Doom when watching movies with Max! (V1.23)
      svg = `<svg class="tv-channel-svg" viewBox="0 0 132 82" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tvHeroBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#170c38"/>
            <stop offset="50%" stop-color="#481873"/>
            <stop offset="100%" stop-color="#152659"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="132" height="82" fill="url(#tvHeroBg)"/>
        <!-- Cosmic stars & battle horizon -->
        <circle cx="18" cy="12" r="1.5" fill="#fff7b8"/><circle cx="52" cy="9" r="1.7" fill="#7ef2ff"/>
        <circle cx="88" cy="14" r="1.4" fill="#fff7b8"/><circle cx="116" cy="10" r="1.6" fill="#ff94c8"/>
        <circle cx="42" cy="70" r="1.3" fill="#fff7b8"/><circle cx="96" cy="72" r="1.4" fill="#7ef2ff"/>
        <!-- Crimson & Gold Armoured Hero (Left) firing energy blast! -->
        <g class="tv-player-a">
          <path d="M 12,62 L 22,34 L 38,37 L 31,68 Z" fill="#e02a2a" stroke="#181024" stroke-width="1.4"/>
          <path d="M 19,37 L 4,54 L 18,56 Z" fill="#ffb82e" stroke="#181024" stroke-width="1.2"/>
          <circle cx="30" cy="27" r="7.5" fill="#e02a2a" stroke="#181024" stroke-width="1.4"/>
          <rect x="27" y="23.5" width="8.5" height="5.5" rx="1.5" fill="#ffe156"/>
          <circle cx="33" cy="26" r="1.3" fill="#46e8ff"/>
          <circle cx="31" cy="44" r="3.4" fill="#7ef2ff" stroke="#ffffff" stroke-width="1"/>
        </g>
        <!-- Crackling dual-beam repulsor vs Doctor Doom clash! -->
        <path class="tv-laser" d="M 40,42 L 56,36 L 64,46 L 78,38 L 92,42" fill="none" stroke="#5cf2ff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="tv-laser" d="M 42,46 L 60,50 L 74,40 L 90,45" fill="none" stroke="#ffe156" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Giant Comic Starburst Impact in center -->
        <polygon class="tv-boom" points="66,22 71,34 83,30 75,42 84,52 71,49 66,61 61,49 48,52 57,42 49,30 61,34"
                 fill="#ffe156" stroke="#ff5e2b" stroke-width="1.6"/>
        <polygon points="66,30 69,38 76,36 71,42 75,48 68,46 66,53 63,46 57,48 61,42 56,36 63,38" fill="#ffffff"/>
        <!-- Green-Cloaked Doctor Doom Villain (Right) blasting emerald lightning! -->
        <g class="tv-player-b">
          <path d="M 92,69 L 97,32 L 119,32 L 123,71 Z" fill="#218c4a" stroke="#101c16" stroke-width="1.5"/>
          <circle cx="106" cy="26" r="8" fill="#218c4a" stroke="#101c16" stroke-width="1.5"/>
          <ellipse cx="104" cy="27.5" rx="5.2" ry="5.6" fill="#cfd8e3" stroke="#182028" stroke-width="1"/>
          <circle cx="101.5" cy="26.5" r="1.3" fill="#5cff80"/><circle cx="106.5" cy="26.5" r="1.3" fill="#5cff80"/>
          <circle cx="93" cy="43" r="4" fill="#5cff80" opacity="0.85"/>
        </g>
      </svg>`;
    } else if (channel === 'cat_tv') {
      // Widescreen Cat TV Channel — Bright sunny sky, fluffy clouds, fluttering cartoon birds & darting mouse! (V1.23)
      svg = `<svg class="tv-channel-svg" viewBox="0 0 132 82" preserveAspectRatio="none">
        <rect x="0" y="0" width="132" height="56" fill="#7ad6ff"/>
        <circle cx="18" cy="15" r="8.5" fill="#fff078" stroke="#f5b83d" stroke-width="1.2"/>
        <!-- Fluffy white clouds -->
        <g fill="#ffffff" opacity="0.9">
          <ellipse cx="58" cy="14" rx="13" ry="5.5"/><ellipse cx="67" cy="15" rx="9" ry="4.5"/>
          <ellipse cx="108" cy="19" rx="11" ry="4.5"/>
        </g>
        <!-- Bright rolling meadow grass -->
        <rect x="0" y="54" width="132" height="28" fill="#62c449"/>
        <path d="M 0,55 Q 34,47 68,54 Q 100,60 132,52 L 132,60 L 0,60 Z" fill="#80de62"/>
        <!-- Bright canary-yellow fluttering bird -->
        <g class="tv-bird-1">
          <ellipse cx="40" cy="28" rx="8.5" ry="5.5" fill="#ffe142" stroke="#2b1e15" stroke-width="1.5"/>
          <polygon points="48,26.5 55,28.5 48,30.5" fill="#ff7b24" stroke="#2b1e15" stroke-width="1"/>
          <path d="M 33,24 Q 39,13 46,24" fill="#fff294" stroke="#2b1e15" stroke-width="1.4"/>
          <circle cx="44" cy="26.5" r="1.4" fill="#2b1e15"/>
        </g>
        <!-- Bright berry-pink fluttering bird -->
        <g class="tv-bird-2">
          <ellipse cx="96" cy="36" rx="8" ry="5.2" fill="#ff6b9c" stroke="#2b1e15" stroke-width="1.5"/>
          <polygon points="88,34.5 81,36.5 88,38.5" fill="#ffcf48" stroke="#2b1e15" stroke-width="1"/>
          <path d="M 92,32 Q 97,22 103,32" fill="#ffa8c8" stroke="#2b1e15" stroke-width="1.4"/>
          <circle cx="92" cy="34.5" r="1.4" fill="#2b1e15"/>
        </g>
        <!-- Cute darting grey cartoon mouse scurrying along the green meadow! -->
        <g class="tv-mouse">
          <path d="M 48,68 Q 37,62 35,69" fill="none" stroke="#f092a8" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="62" cy="69" rx="11.5" ry="6.2" fill="#9da6b5" stroke="#2b1e15" stroke-width="1.5"/>
          <circle cx="69" cy="63.5" r="4" fill="#f092a8" stroke="#2b1e15" stroke-width="1.2"/>
          <circle cx="72" cy="68" r="1.5" fill="#2b1e15"/>
          <circle cx="74.5" cy="69.5" r="1.6" fill="#ff7597"/>
        </g>
      </svg>`;
    } else if (channel === 'music') {
      // Widescreen Music Channel (Plays for Gavin's entire visit! Neon stage, spinning disco ball, pulsing EQ bars & dancing notes! V1.24)
      svg = `<svg class="tv-channel-svg" viewBox="0 0 132 82" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tvMusicBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#240b46"/>
            <stop offset="52%" stop-color="#6b126b"/>
            <stop offset="100%" stop-color="#17245e"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="132" height="82" fill="url(#tvMusicBg)"/>
        <!-- Sweeping neon club spotlight beams -->
        <polygon points="66,14 14,82 48,82" fill="#ff66d4" opacity="0.24"/>
        <polygon points="66,14 84,82 118,82" fill="#46e8ff" opacity="0.24"/>
        <!-- Mini silver disco ball hanging top-center -->
        <line x1="66" y1="0" x2="66" y2="8" stroke="#cbd5e1" stroke-width="1.4"/>
        <circle cx="66" cy="14" r="8" fill="#dce7f5" stroke="#181024" stroke-width="1.4"/>
        <rect x="61" y="10" width="3.5" height="3.5" fill="#ff66c4"/><rect x="67" y="10" width="3.5" height="3.5" fill="#46e8ff"/>
        <rect x="64" y="14.5" width="3.5" height="3.5" fill="#ffe156"/>
        <!-- Vibrant pulsing multi-colour graphic Equalizer bars across the stage! -->
        <g>
          <rect class="tv-eq-1" x="8" y="42" width="10" height="36" rx="1.5" fill="#ff54b0"/>
          <rect class="tv-eq-2" x="21" y="32" width="10" height="46" rx="1.5" fill="#ff9e3d"/>
          <rect class="tv-eq-3" x="34" y="46" width="10" height="32" rx="1.5" fill="#ffe156"/>
          <rect class="tv-eq-2" x="47" y="28" width="10" height="50" rx="1.5" fill="#54e884"/>
          <rect class="tv-eq-1" x="60" y="38" width="10" height="40" rx="1.5" fill="#46e8ff"/>
          <rect class="tv-eq-3" x="73" y="30" width="10" height="48" rx="1.5" fill="#6b8aff"/>
          <rect class="tv-eq-2" x="86" y="44" width="10" height="34" rx="1.5" fill="#b46eff"/>
          <rect class="tv-eq-1" x="99" y="34" width="10" height="44" rx="1.5" fill="#ff54b0"/>
          <rect class="tv-eq-3" x="112" y="48" width="10" height="30" rx="1.5" fill="#ffe156"/>
        </g>
        <!-- Floating bright music notes + MUSIC TV badge -->
        <text class="tv-music-note" x="22" y="27" font-size="14" font-weight="900" fill="#ffe156">♪</text>
        <text class="tv-music-note" x="96" y="26" font-size="14" font-weight="900" fill="#5cf2ff">♫</text>
        <rect x="4" y="4" width="36" height="10" rx="2.5" fill="#ff3b9a" stroke="#181024" stroke-width="1"/>
        <text x="22" y="11" text-anchor="middle" font-size="6.0" font-weight="900" fill="#ffffff" font-family="Trebuchet MS, sans-serif">MUSIC TV</text>
      </svg>`;
    } else if (channel === 'news') {
      // Widescreen Breaking News Channel — Studio desk, cartoon anchor, world globe backdrop & live ticker! (V1.24)
      svg = `<svg class="tv-channel-svg" viewBox="0 0 132 82" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tvNewsBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0d2554"/>
            <stop offset="60%" stop-color="#19448c"/>
            <stop offset="100%" stop-color="#0a1a3d"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="132" height="82" fill="url(#tvNewsBg)"/>
        <!-- Studio world globe screen on right -->
        <rect x="78" y="10" width="46" height="34" rx="3" fill="#0d356b" stroke="#6ec5ff" stroke-width="1.3"/>
        <circle cx="101" cy="27" r="12" fill="#2d8ce0" stroke="#9be0ff" stroke-width="1"/>
        <path d="M 94,23 Q 100,19 106,24 Q 104,31 96,30 Z M 103,28 Q 109,28 110,33 L 104,34 Z" fill="#68d67e"/>
        <!-- Flashing red LIVE badge top-left -->
        <rect class="tv-news-live" x="5" y="5" width="26" height="10" rx="2" fill="#e02424"/>
        <circle class="tv-news-live" cx="10" cy="10" r="2.2" fill="#ffffff"/>
        <text x="20" y="12" text-anchor="middle" font-size="6.0" font-weight="900" fill="#ffffff" font-family="Trebuchet MS, sans-serif">LIVE</text>
        <!-- Cartoon News Anchor behind studio desk -->
        <g class="tv-player-a">
          <path d="M 28,60 L 34,37 L 58,37 L 64,60 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.4"/>
          <polygon points="44,37 48,37 47,52 45,52" fill="#e02424"/>
          <circle cx="46" cy="26" r="10" fill="#f3c5a2" stroke="#2b1e15" stroke-width="1.4"/>
          <path d="M 36,24 C 37,15 55,15 56,24 C 52,20 40,20 36,24 Z" fill="#3a2920"/>
          <circle cx="43" cy="26" r="1.4" fill="#1c1411"/><circle cx="49" cy="26" r="1.4" fill="#1c1411"/>
          <path d="M 43,31 Q 46,33 49,31" fill="none" stroke="#2b1e15" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <!-- Glossy news studio anchor desk + papers -->
        <polygon points="6,55 126,55 120,66 12,66" fill="#e6edf7" stroke="#182236" stroke-width="1.3"/>
        <rect x="40" y="57" width="16" height="5" fill="#ffffff" stroke="#94a3b8" stroke-width="0.9"/>
        <!-- Bold crimson BREAKING NEWS lower-third banner -->
        <rect x="0" y="65" width="132" height="17" fill="#c91828"/>
        <rect x="0" y="65" width="132" height="2.5" fill="#ffe156"/>
        <text x="66" y="76.5" text-anchor="middle" font-size="7.4" font-weight="900" fill="#ffffff" font-family="Trebuchet MS, sans-serif">BREAKING NEWS · UK</text>
      </svg>`;
    } else if (channel === 'documentary') {
      // Widescreen Wildlife Documentary Channel — Golden African savannah sunset, acacia tree, grazing giraffe & lion! (V1.24)
      svg = `<svg class="tv-channel-svg" viewBox="0 0 132 82" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tvDocSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e0642b"/>
            <stop offset="56%" stop-color="#f5a83b"/>
            <stop offset="100%" stop-color="#ffe178"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="132" height="58" fill="url(#tvDocSky)"/>
        <!-- Giant glowing golden savannah sun -->
        <circle class="tv-doc-sun" cx="66" cy="40" r="19" fill="#fff5b8" opacity="0.88"/>
        <!-- Distant savannah hills & warm amber plains -->
        <path d="M 0,56 Q 36,47 72,54 Q 104,60 132,51 L 132,82 L 0,82 Z" fill="#b86b24"/>
        <rect x="0" y="58" width="132" height="24" fill="#8f4c19"/>
        <!-- Iconic flat-top acacia tree silhouette on left -->
        <g fill="#2b1910">
          <path d="M 24,62 L 26,34 L 30,34 L 32,62 Z"/>
          <path d="M 27,42 L 16,33 M 29,40 L 40,33" stroke="#2b1910" stroke-width="2.4" stroke-linecap="round"/>
          <ellipse cx="28" cy="30" rx="22" ry="6.5"/>
          <ellipse cx="18" cy="32" rx="11" ry="4.5"/>
          <ellipse cx="38" cy="32" rx="11" ry="4.5"/>
        </g>
        <!-- Animated prowling lion & tall giraffe silhouettes across the golden plains! -->
        <g class="tv-player-b" fill="#2b1910">
          <!-- Tall giraffe on right -->
          <rect x="96" y="47" width="12" height="7" rx="3"/>
          <rect x="97" y="53" width="2.2" height="14"/><rect x="105" y="53" width="2.2" height="14"/>
          <path d="M 98,48 L 93,26 L 97,26 L 101,48 Z"/>
          <ellipse cx="93" cy="25" rx="4.2" ry="2.4"/>
        </g>
        <g class="tv-player-a" fill="#3a2012">
          <!-- Majestic cartoon lion walking mid-plain -->
          <ellipse cx="59" cy="63" rx="10" ry="5.5"/>
          <circle cx="69" cy="59" r="5.5"/>
          <rect x="52" y="66" width="2.6" height="8"/><rect x="63" y="66" width="2.6" height="8"/>
          <path d="M 49,62 Q 44,58 45,65" fill="none" stroke="#3a2012" stroke-width="1.6"/>
        </g>
        <!-- Crisp NATURE DOC badge -->
        <rect x="4" y="4" width="44" height="10" rx="2.5" fill="#2e7d32" stroke="#182b18" stroke-width="1"/>
        <text x="26" y="11" text-anchor="middle" font-size="5.8" font-weight="900" fill="#fff8d6" font-family="Trebuchet MS, sans-serif">WILD DOC</text>
      </svg>`;
    } else {
      // Widescreen Action Film (Kandy's default TV channel!) — night skyline, helicopter spotlight, huge explosion & chase car! (V1.23)
      svg = `<svg class="tv-channel-svg" viewBox="0 0 132 82" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tvActBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1b1433"/>
            <stop offset="62%" stop-color="#7a2c36"/>
            <stop offset="100%" stop-color="#2c2429"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="132" height="82" fill="url(#tvActBg)"/>
        <!-- Distant dramatic city skyline silhouettes -->
        <g fill="#191628" opacity="0.82">
          <rect x="4" y="34" width="16" height="28"/><rect x="24" y="24" width="18" height="38"/>
          <rect x="46" y="38" width="14" height="24"/><rect x="98" y="26" width="18" height="36"/>
          <rect x="118" y="35" width="14" height="27"/>
        </g>
        <!-- Sweeping helicopter spotlight -->
        <polygon points="22,12 38,12 72,66 30,66" fill="#fff7b8" opacity="0.22"/>
        <rect x="16" y="8" width="20" height="6" rx="3" fill="#141824" stroke="#7ec8f2" stroke-width="0.9"/>
        <line x1="8" y1="6" x2="42" y2="6" stroke="#e2e8f0" stroke-width="1.6"/>
        <!-- Giant fiery orange-gold cartoon action movie explosion! -->
        <g class="tv-boom">
          <polygon points="84,14 91,28 107,21 98,36 114,46 96,50 100,64 84,55 70,64 73,49 56,43 72,34 67,19 80,28"
                   fill="#ff6a1a" stroke="#2b140c" stroke-width="1.5"/>
          <polygon points="84,24 89,34 99,31 92,40 101,47 90,49 84,56 78,48 68,46 77,38 75,29 82,34"
                   fill="#ffe44d"/>
        </g>
        <!-- Highway + speeding dark sports chase car with glowing headlights -->
        <rect x="0" y="61" width="132" height="21" fill="#222530"/>
        <line x1="6" y1="72" x2="126" y2="72" stroke="#ffe156" stroke-width="1.8" stroke-dasharray="10 8"/>
        <g class="tv-player-a">
          <path d="M 16,66 L 22,56 L 44,56 L 52,66 Z" fill="#181e2c" stroke="#7ec8f2" stroke-width="1.3"/>
          <rect x="24" y="58" width="16" height="4.5" rx="1" fill="#60b6e8"/>
          <circle cx="24" cy="68" r="4" fill="#111" stroke="#ffffff" stroke-width="1.2"/>
          <circle cx="44" cy="68" r="4" fill="#111" stroke="#ffffff" stroke-width="1.2"/>
          <polygon points="52,61 72,58 72,66 52,65" fill="#fff7b8" opacity="0.48"/>
        </g>
      </svg>`;
    }
    this.tvMountEl.innerHTML = svg;
  }

  setTvOn(on, channel = null) {
    this.tvOn = Boolean(on);
    const valid = ['action', 'football', 'superheroes', 'cat_tv', 'music', 'news', 'documentary'];
    if (channel && valid.includes(channel)) {
      if (this.tvChannel !== channel) {
        this.tvChannel = channel;
        this._renderTvChannel(channel);
      }
    }
    const tvEl = this.ambientLayer.querySelector('#tvOverlay');
    if (tvEl) {
      tvEl.classList.toggle('tv-off', !this.tvOn);
      tvEl.dataset.channel = this.tvChannel;
    }
  }

  setDoorOpen(door, isOpen) {
    const id = door === 'back' ? '#backDoorOverlay' : '#frontDoorOverlay';
    const el = this.ambientLayer.querySelector(id);
    if (el) el.classList.toggle('is-open', Boolean(isOpen));
  }

  setRaniWaitingOutside(door, waiting, customText = null) {
    const id = door === 'back' ? '#backDoorRaniWait' : '#frontDoorRaniWait';
    const el = this.ambientLayer.querySelector(id);
    if (!el) return;
    const bub = el.querySelector('.rani-wait-bubble');
    if (bub) {
      if (customText) bub.textContent = customText;
      else if (!waiting) bub.textContent = door === 'back' ? 'MEOW! LET ME IN! 👑' : 'MEOW! OPEN UP! 👑';
    }
    el.classList.toggle('is-waiting', Boolean(waiting));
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
    } else if (type === 'catnip') {
      // Fragrant bright-green cartoon catnip leaf pile with floating aroma swirls! (V1.22)
      el.innerHTML = `<svg viewBox="-22 -24 44 38" width="42" height="36" style="overflow:visible;">
        <ellipse cx="0" cy="8" rx="16" ry="5.5" fill="#2b1e15" opacity="0.22"/>
        <!-- Animated green fragrant aroma swirls -->
        <g class="catnip-aroma" fill="none" stroke="#47c96b" stroke-width="2" stroke-linecap="round">
          <path d="M -8,-4 Q -12,-12 -7,-18"/>
          <path d="M 1,-6 Q 5,-14 0,-21"/>
          <path d="M 9,-4 Q 13,-12 8,-17"/>
        </g>
        <!-- Crisp layered serrated catnip leaves -->
        <path d="M -16,7 C -15,-1 -6,-5 0,2 C 6,-5 15,-1 16,7 C 10,11 -10,11 -16,7 Z"
              fill="#3db862" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M -11,4 C -10,-4 -2,-8 2,-1 C 7,-7 13,-2 11,5 C 5,8 -6,8 -11,4 Z"
              fill="#5ad97c" stroke="${OUTLINE}" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="-5" cy="4" r="2.2" fill="#2b8c48"/>
        <circle cx="4" cy="2" r="2.0" fill="#92f5aa"/>
        <circle cx="0" cy="6" r="2.1" fill="#2b8c48"/>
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
      vx: type === 'catnip' ? (Math.random() - 0.5) * 40 : (Math.random() - 0.5) * 140,
      vy: type === 'catnip' ? -55 : -90,
      rot: 0,
      life: type === 'yarn' ? 24 : (type === 'catnip' ? 26 : 18),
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
    if (toy.type === 'catnip') {
      this.spawnBurst(toy.x, toy.floorY - 22, 'CATNIP!! 🌿', '#baf5cb');
    } else {
      this.spawnBurst(toy.x, toy.floorY - 18, 'YUM!', '#ffe57f');
    }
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
