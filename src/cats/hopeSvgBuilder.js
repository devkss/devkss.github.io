// Articulated 2D Cel-Cartoon Child Avatar Renderer for HOPE (10 yrs old — www.biddyboo.co.uk V1.9)
// Directly styled from Hope's cartoon portrait in matching Clean 90s Saturday-Morning Cel style:
//   - Warm chestnut-brown hair in a bouncy high ponytail with lavender hair tie
//   - Bright expressive blue-grey eyes, warm rosy cheeks, joyful big smile
//   - Dark navy crewneck sweatshirt with glowing rainbow butterfly on chest
//   - Medium blue jeans & bright magenta-pink canvas sneakers with white toe-caps & laces
//   - Expressive animated postures: stand, walk, jump_excited, open_cards, vr_play, pet_love, wave

(function (global) {

const OUTLINE = global.BiddyBoo.OUTLINE || '#2b1e15';

const HOPE_PALETTE = {
  skin: '#f2bfa0',
  skinLight: '#ffd9c0',
  skinDark: '#d69b78',
  blush: '#f29096',
  hair: '#6e452b',
  hairLight: '#946240',
  hairDark: '#4a2c19',
  hairTie: '#9b6dc9',
  eye: '#5a738a',
  sweater: '#2e3850',
  sweaterLight: '#435170',
  sweaterDark: '#1f2638',
  jeans: '#587fa6',
  jeansDark: '#3c5e80',
  shoe: '#e44583',
  shoeDark: '#b82e66',
};

function renderHopeSpeech(text, cx, cy, facing) {
  if (!text) return '';
  const padX = 11;
  const estW = Math.max(48, text.length * 7.2 + padX * 2);
  const h = 27;
  const x = cx - estW / 2;
  const y = cy - h;
  const fill = text.includes('♥') || text.includes('cuddle') ? '#ffe8f1'
    : (text.includes('VR') || text.includes('WHOA') || text.includes('FLYING') ? '#e3f8ff' : '#fff5c4');
  const flipText = facing < 0 ? `transform="translate(${cx * 2}, 0) scale(-1, 1)"` : '';
  return `
    <g ${flipText}>
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${estW.toFixed(1)}" height="${h}" rx="12"
            fill="${fill}" stroke="${OUTLINE}" stroke-width="2.4"/>
      <polygon points="${(cx - 5).toFixed(1)},${(cy - 1).toFixed(1)} ${(cx + 5).toFixed(1)},${(cy - 1).toFixed(1)} ${cx.toFixed(1)},${(cy + 8).toFixed(1)}"
               fill="${fill}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="${(cx - 4).toFixed(1)}" y1="${(cy - 1).toFixed(1)}" x2="${(cx + 4).toFixed(1)}" y2="${(cy - 1).toFixed(1)}"
            stroke="${fill}" stroke-width="3.2"/>
      <text x="${cx.toFixed(1)}" y="${(y + 18).toFixed(1)}" text-anchor="middle"
            font-family="'Comic Sans MS', 'Trebuchet MS', sans-serif" font-weight="900" font-size="11.5" fill="${OUTLINE}">${text}</text>
    </g>
  `;
}

// Hope's bright, expressive 10-year-old cartoon head with bouncy high ponytail & optional VR headset!
function renderHopeHead(opts) {
  const {
    cx, cy, tilt = 0, mood = 'happy', blink = 0, lookY = 0, ponySwing = 0, wearingVR = false,
  } = opts;
  const p = HOPE_PALETTE;
  const mouthOpen = mood === 'excited' || mood === 'laugh' || mood === 'happy' || mood === 'talk';

  let eyesSvg = '';
  if (wearingVR) {
    // Sleek futuristic white-and-cyan VR headset strapped comfortably over her eyes!
    eyesSvg = `
      <!-- Elastic VR head strap -->
      <path d="M -29,-4 L 27,-4" stroke="#2c3340" stroke-width="8" stroke-linecap="round"/>
      <!-- Main white VR visor housing -->
      <rect x="-24" y="-17" width="52" height="24" rx="9" fill="#f3f7fc" stroke="${OUTLINE}" stroke-width="2.6"/>
      <!-- Glowing cyan VR front faceplate -->
      <rect x="-18" y="-12" width="42" height="14" rx="6" fill="#233142" stroke="${OUTLINE}" stroke-width="2"/>
      <rect x="-12" y="-8.5" width="30" height="7" rx="3.5" fill="#46e8ff" opacity="0.92"/>
      <line x1="-8" y1="-6.5" x2="6" y2="-6.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
      <!-- Tiny glowing tracking dots -->
      <circle cx="17" cy="-5" r="1.8" fill="#ff5fa2"/>
    `;
  } else if (blink > 0.5) {
    eyesSvg = `
      <path d="M -17,-3 Q -11,-7 -5,-3 M 6,-3 Q 12,-7 18,-3" fill="none" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round"/>
    `;
  } else {
    const py = lookY * 2.0;
    eyesSvg = `
      <!-- Expressive big blue-grey eyes with lashes & sparkles -->
      <ellipse cx="-10" cy="-4.5" rx="7.2" ry="8.4" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2"/>
      <ellipse cx="13" cy="-4.5" rx="7.2" ry="8.4" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2"/>
      <circle cx="-8.5" cy="${(-4 + py).toFixed(1)}" r="4.5" fill="${p.eye}" stroke="${OUTLINE}" stroke-width="1.3"/>
      <circle cx="14.5" cy="${(-4 + py).toFixed(1)}" r="4.5" fill="${p.eye}" stroke="${OUTLINE}" stroke-width="1.3"/>
      <circle cx="-8.2" cy="${(-4 + py).toFixed(1)}" r="2.2" fill="#1e1b1c"/>
      <circle cx="14.8" cy="${(-4 + py).toFixed(1)}" r="2.2" fill="#1e1b1c"/>
      <circle cx="-10.2" cy="${(-6.2 + py).toFixed(1)}" r="1.8" fill="#ffffff"/>
      <circle cx="12.8" cy="${(-6.2 + py).toFixed(1)}" r="1.8" fill="#ffffff"/>
      <!-- Subtle cute upper lash flicks -->
      <path d="M -17.5,-8.5 L -20,-10.5 M 20,-8.5 L 22.5,-10.5" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round"/>
    `;
  }

  const mouthSvg = mouthOpen
    ? `
      <path d="M -10,12 Q 2,16.5 15,12 C 14,22.5 8,27 2.5,27 C -4.5,27 -10.5,21.5 -10,12 Z"
            fill="#7a2632" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M -8.5,13 Q 2,16.2 13.5,13 L 12.2,16.8 Q 2,18.8 -7.2,16.8 Z" fill="#ffffff"/>
      <path d="M -3,22.5 Q 2.5,19.5 8,22.5 Q 2.5,26 -3,22.5 Z" fill="#f0788c"/>
    `
    : `<path d="M -8,14 Q 2,21 12,14" fill="none" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round"/>`;

  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Bouncy Flowing Chestnut Ponytail behind head (swings with motion!) -->
      <g transform="translate(-26, -18) rotate(${(-8 + ponySwing).toFixed(1)})">
        <path d="M 4,4 C -18,-6 -34,12 -30,38 C -27,54 -14,68 -2,76 C -8,60 -4,44 -2,30 C 2,18 8,10 4,4 Z"
              fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M -10,8 C -20,16 -22,34 -16,52 C -12,42 -11,26 -6,14 Z"
              fill="${p.hairLight}" opacity="0.58"/>
        <!-- Cute lavender hair tie -->
        <ellipse cx="2" cy="4" rx="4.8" ry="8.5" transform="rotate(-16 2 4)" fill="${p.hairTie}" stroke="${OUTLINE}" stroke-width="2.2"/>
      </g>

      <!-- Neck -->
      <rect x="-9.5" y="23" width="19" height="16" rx="5.5" fill="${p.skinDark}" stroke="${OUTLINE}" stroke-width="2.5"/>

      <!-- Cute left ear -->
      <ellipse cx="-27" cy="3" rx="6.5" ry="9" fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.5"/>

      <!-- Youthful warm rounded face silhouette -->
      <path d="M -27,-8 C -28,-33 -14,-46 2,-45 C 18,-44 28,-31 28,-8 C 28,15 19,33 2,34 C -15,33 -26,16 -27,-8 Z"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
      <!-- Warm sunlit forehead & cute rosy cheek blushes! -->
      <ellipse cx="3" cy="-28" rx="13" ry="7" fill="${p.skinLight}" opacity="0.55"/>
      <ellipse cx="-16.5" cy="7.5" rx="7.2" ry="4.4" fill="${p.blush}" opacity="0.58"/>
      <ellipse cx="19" cy="7.5" rx="6.5" ry="4.2" fill="${p.blush}" opacity="0.52"/>

      <!-- Pulled-back chestnut hair cap with natural curved hairline & soft highlights -->
      <path d="M -27,-6 C -29,-27 -18,-46 3,-47 C 19,-47 29,-35 29,-18
               C 25,-28 16,-35 4,-33 C -6,-31 -15,-27 -20,-18 C -22,-13 -23,-6 -23,0 L -27,0 Z"
            fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M -16,-34 C -5,-41 10,-41 20,-33" fill="none" stroke="${p.hairLight}" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>

      <!-- Friendly arched brown brows -->
      ${wearingVR ? '' : `
        <path d="M -18,-17.5 Q -10,-22.5 -2.5,-17.5" fill="none" stroke="${p.hairDark}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M 5.5,-17.5 Q 13,-22.5 20.5,-16.5" fill="none" stroke="${p.hairDark}" stroke-width="3.2" stroke-linecap="round"/>
      `}

      ${eyesSvg}

      <!-- Cute tiny button nose -->
      <path d="M 2,-2 C 5,1.5 6.5,4.5 4.2,6.8 C 2.4,8.2 -0.5,7.5 -1,6"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>

      ${mouthSvg}
    </g>
  `;
}

// Hope's dark navy sweatshirt with her iconic sparkly rainbow butterfly in the center!
function renderHopeTorso(tx, ty, lean = 0) {
  const p = HOPE_PALETTE;
  return `
    <g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${lean.toFixed(1)})">
      <!-- Cozy navy crewneck sweatshirt body -->
      <path d="M -26,4 C -30,24 -28,56 -24,80 L 24,80 C 28,56 30,24 26,4 C 17,-4 -17,-4 -26,4 Z"
            fill="${p.sweater}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
      <!-- Soft navy cel shoulder highlight -->
      <path d="M -17,8 C -20,26 -19,52 -15,72 L -2,72 C -7,48 -7,24 -5,8 Z"
            fill="${p.sweaterLight}" opacity="0.48"/>
      <!-- Crewneck ribbed collar & bottom hem -->
      <path d="M -13,1 Q 0,11 13,1" fill="none" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="-25" y="72" width="50" height="9" rx="3" fill="${p.sweaterDark}" stroke="${OUTLINE}" stroke-width="2.3"/>

      <!-- SIGNATURE SPARKLY RAINBOW BUTTERFLY ON CHEST! -->
      <g transform="translate(2, 41) scale(0.95)">
        <!-- Left wings -->
        <path d="M -1,-2 C -12,-16 -24,-10 -19,2 C -16,7 -8,6 -2,3 Z" fill="url(#hopeButterfly)" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M -2,3 C -13,5 -18,16 -9,18 C -3,19 -1,11 -1,5 Z" fill="url(#hopeButterfly)" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- Right wings -->
        <path d="M 1,-2 C 12,-16 24,-10 19,2 C 16,7 8,6 2,3 Z" fill="url(#hopeButterfly)" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M 2,3 C 13,5 18,16 9,18 C 3,19 1,11 1,5 Z" fill="url(#hopeButterfly)" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- Butterfly body & tiny sparkles -->
        <ellipse cx="0" cy="4" rx="2.3" ry="9" fill="#2b1e15"/>
        <circle cx="-11" cy="-3" r="1.4" fill="#ffffff"/>
        <circle cx="11" cy="-3" r="1.4" fill="#ffffff"/>
        <circle cx="-8" cy="12" r="1.1" fill="#fff7b2"/>
        <circle cx="8" cy="12" r="1.1" fill="#fff7b2"/>
      </g>
    </g>
  `;
}

function renderHopeArm(sx, sy, ex, ey, hx, hy, isFar = false, handStyle = 'normal') {
  const p = HOPE_PALETTE;
  const sleeve = isFar ? p.sweaterDark : p.sweater;
  const skin = isFar ? p.skinDark : p.skin;
  const dx = hx - ex;
  const dy = hy - ey;
  const len = Math.max(1, Math.hypot(dx, dy));
  const cx = hx - (dx / len) * 7.5;
  const cy = hy - (dy / len) * 7.5;

  let handExtra = '';
  if (handStyle === 'peace') {
    // Hope's iconic joyful V peace sign from her portrait!!
    handExtra = `
      <ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="6.8" ry="6.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
      <path d="M ${(hx - 2.5).toFixed(1)},${(hy - 4).toFixed(1)} L ${(hx - 8).toFixed(1)},${(hy - 18).toFixed(1)}" stroke="${OUTLINE}" stroke-width="6.4" stroke-linecap="round"/>
      <path d="M ${(hx - 2.5).toFixed(1)},${(hy - 4).toFixed(1)} L ${(hx - 8).toFixed(1)},${(hy - 18).toFixed(1)}" stroke="${skin}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M ${(hx + 2.5).toFixed(1)},${(hy - 4).toFixed(1)} L ${(hx + 7).toFixed(1)},${(hy - 18).toFixed(1)}" stroke="${OUTLINE}" stroke-width="6.4" stroke-linecap="round"/>
      <path d="M ${(hx + 2.5).toFixed(1)},${(hy - 4).toFixed(1)} L ${(hx + 7).toFixed(1)},${(hy - 18).toFixed(1)}" stroke="${skin}" stroke-width="3.2" stroke-linecap="round"/>
    `;
  } else if (handStyle === 'card') {
    handExtra = `
      <g transform="translate(${(hx + 8).toFixed(1)}, ${(hy - 16).toFixed(1)}) rotate(10)">
        <rect x="-14" y="-21" width="28" height="40" rx="3.5" fill="#e6edf5" stroke="${OUTLINE}" stroke-width="2.2"/>
        <rect x="-10" y="-18" width="20" height="6.5" rx="1" fill="#ffffff" stroke="#c74343" stroke-width="1.3"/>
        <rect x="-10" y="-8.5" width="20" height="23.5" rx="1.5" fill="url(#hopeHolo)" stroke="${OUTLINE}" stroke-width="1.5"/>
        <path d="M -7,7 L 7,-5" stroke="#ffffff" stroke-width="2.8" opacity="0.68"/>
        <path d="M 14,-19 L 16,-25 L 18,-19 L 24,-17 L 18,-15 L 16,-9 L 14,-15 L 8,-17 Z" fill="#ffe14a" stroke="${OUTLINE}" stroke-width="1.2"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.8" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
    `;
  } else if (handStyle === 'pack') {
    handExtra = `
      <g transform="translate(${(hx + 4).toFixed(1)}, ${(hy - 6).toFixed(1)}) rotate(-12)">
        <rect x="-11" y="-14" width="22" height="28" rx="2.5" fill="#e03a5a" stroke="${OUTLINE}" stroke-width="2.1"/>
        <rect x="-9" y="-6" width="18" height="12" rx="1.5" fill="#ffdf48" stroke="${OUTLINE}" stroke-width="1.3"/>
        <path d="M -11,-14 L -6,-10 L 0,-14 L 6,-10 L 11,-14" fill="none" stroke="#ffffff" stroke-width="2"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.6" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
    `;
  } else if (handStyle === 'vr_ctrl') {
    // Sleek white-and-cyan VR hand controller with glowing ring & motion arc!
    handExtra = `
      <g transform="translate(${(hx + 3).toFixed(1)}, ${(hy - 2).toFixed(1)}) rotate(-20)">
        <path d="M -13,-14 Q 0,-23 13,-14" fill="none" stroke="#46e8ff" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
        <rect x="-4" y="-8" width="8" height="17" rx="3" fill="#edf3fa" stroke="${OUTLINE}" stroke-width="2"/>
        <ellipse cx="0" cy="-10" rx="8.5" ry="5.5" fill="none" stroke="#f2f6fc" stroke-width="3.6"/>
        <ellipse cx="0" cy="-10" rx="8.5" ry="5.5" fill="none" stroke="#36e2ff" stroke-width="1.8"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.5" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
    `;
  } else {
    handExtra = `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.5" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>`;
  }

  return `
    <g>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="17.5" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}"
            fill="none" stroke="${sleeve}" stroke-width="12.5" stroke-linecap="round"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.8" fill="${p.sweaterDark}" stroke="${OUTLINE}" stroke-width="2"/>
      ${handExtra}
    </g>
  `;
}

// Blue jeans leg + Hope's signature bright pink canvas sneakers with white toe-caps & laces!
function renderHopeLeg(hx, hy, kx, ky, fx, fy, isFar = false) {
  const p = HOPE_PALETTE;
  const jeans = isFar ? p.jeansDark : p.jeans;
  const shoe = isFar ? p.shoeDark : p.shoe;
  return `
    <g>
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} Q ${kx.toFixed(1)},${ky.toFixed(1)} ${fx.toFixed(1)},${(fy - 9).toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="20.5" stroke-linecap="round"/>
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} Q ${kx.toFixed(1)},${ky.toFixed(1)} ${fx.toFixed(1)},${(fy - 9).toFixed(1)}"
            fill="none" stroke="${jeans}" stroke-width="15.5" stroke-linecap="round"/>
      <!-- Bright magenta-pink sneaker with crisp white sole, white toe cap & laces! -->
      <g transform="translate(${fx.toFixed(1)}, ${fy.toFixed(1)})">
        <path d="M -9,-10 C -10,-14 3,-14 13,-9 C 19,-5 19,0 14,2 L -9,2 C -12,2 -12,-5 -9,-10 Z"
              fill="${shoe}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M 8,-9 C 15,-7 18,-2 15,0 L 8,0 Z" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.5"/>
        <line x1="-1" y1="-9" x2="4" y2="-8" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="1" y1="-6" x2="6" y2="-5.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M -9,-1 L 15,-1 C 17,-1 17,3 14,3 L -9,3 C -11,3 -11,-1 -9,-1 Z"
              fill="#f8f5ef" stroke="${OUTLINE}" stroke-width="1.8"/>
      </g>
    </g>
  `;
}

function renderHopeSVG(pose = {}) {
  const {
    posture = 'stand', // 'stand' | 'walk' | 'jump_excited' | 'open_cards' | 'vr_play' | 'pet_love'
    mood = 'happy',
    phase = 0,
    facing = 1,
    blink = 0,
    speech = '',
    holding = '',      // '' | 'card' | 'peace'
    cardStage = '',    // '' | 'rip' | 'reveal'
    width = 220,
    height = 310,
  } = pose;

  const flip = facing < 0 ? 'transform="translate(220, 0) scale(-1, 1)"' : '';
  const breath = Math.sin(phase * 1.6) * 1.6;
  let bodySvg = '';
  let speechY = 24;
  let speechX = 112;

  if (posture === 'walk') {
    const s = Math.sin(phase * 1.15);
    const c = Math.cos(phase * 1.15);
    const bob = Math.abs(c) * 6.5;
    const stride = 24;
    const liftA = Math.max(0, c) * 14;
    const liftB = Math.max(0, -c) * 14;
    const hipY = 196 - bob;
    const torsoY = 118 - bob;
    const headY = 86 - bob;

    bodySvg = `
      <ellipse cx="110" cy="278" rx="32" ry="7" fill="${OUTLINE}" opacity="0.22"/>
      ${renderHopeArm(126, torsoY + 14, 134 - s * 10, torsoY + 42, 132 - s * 20, torsoY + 64, true)}
      <ellipse cx="110" cy="${hipY.toFixed(1)}" rx="22" ry="12" fill="${HOPE_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.3"/>
      ${renderHopeLeg(118, hipY, 110 - s * 13 + 5, 236 - liftB * 0.6, 110 - s * stride, 276 - liftB, true)}
      ${renderHopeLeg(102, hipY, 110 + s * 13 + 5, 236 - liftA * 0.6, 110 + s * stride, 276 - liftA, false)}
      ${renderHopeTorso(110, torsoY, 4)}
      ${renderHopeHead({ cx: 113, cy: headY, tilt: 2 + s * 2.5, mood: 'happy', blink, ponySwing: -s * 16 })}
      ${renderHopeArm(94, torsoY + 14, 88 + s * 10, torsoY + 42, 92 + s * 20, torsoY + 64, false)}
    `;
    speechY = headY - 54;
  } else if (posture === 'jump_excited') {
    // Joyful jumping up & down with Uncle Kandy (tucked sneakers, peace sign & sparkling card/wave!)
    const hop = Math.abs(Math.sin(phase * 4.2));
    const lift = hop * 34;
    const hipY = 192 - lift;
    const torsoY = 114 - lift;
    const headY = 82 - lift;
    const kneeKick = hop * 18;
    const shadowR = 32 - hop * 10;

    bodySvg = `
      <ellipse cx="110" cy="278" rx="${shadowR.toFixed(1)}" ry="6.5" fill="${OUTLINE}" opacity="${(0.24 - hop * 0.09).toFixed(2)}"/>
      ${renderHopeArm(126, torsoY + 14, 152, torsoY - 2, 166, torsoY - 24 - hop * 10, true, 'peace')}
      <ellipse cx="110" cy="${hipY.toFixed(1)}" rx="22" ry="12" fill="${HOPE_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.3"/>
      ${renderHopeLeg(118, hipY, 134, hipY + 34 - kneeKick, 122, hipY + 70 - kneeKick * 1.3, true)}
      ${renderHopeLeg(102, hipY, 84, hipY + 34 - kneeKick, 96, hipY + 70 - kneeKick * 1.3, false)}
      ${renderHopeTorso(110, torsoY, -4 + hop * 6)}
      ${renderHopeHead({ cx: 112, cy: headY, tilt: -3 + hop * 5, mood: 'excited', blink, ponySwing: -18 - hop * 22 })}
      ${renderHopeArm(92, torsoY + 14, 66, torsoY - 2, 54, torsoY - 22 - hop * 10, false, 'peace')}
    `;
    speechY = headY - 54;
  } else if (posture === 'open_cards') {
    // Ripping booster packs ('rip') & cheering over sparkling rainbow holographic cards ('reveal')!
    const cheer = Math.sin(phase * 3.8);
    const bounce = Math.abs(cheer) * 10;
    const showHolo = cardStage === 'reveal' ? true : (cardStage === 'rip' ? false : Math.sin(phase * 1.4) > -0.25);
    const ripPull = showHolo ? 0 : Math.sin(phase * 7.5) * 7;
    const headY = 84 - bounce;
    const torsoY = 116 - bounce;

    bodySvg = `
      <ellipse cx="110" cy="278" rx="34" ry="7" fill="${OUTLINE}" opacity="0.22"/>
      ${showHolo
        ? renderHopeArm(126, torsoY + 14, 154, torsoY + 10, 166, torsoY - 16 - bounce * 0.5, true, 'card')
        : renderHopeArm(126, torsoY + 14, 146, torsoY + 34, 134 + ripPull, torsoY + 22, true, 'pack')}
      <ellipse cx="110" cy="${(194 - bounce * 0.5).toFixed(1)}" rx="22" ry="12" fill="${HOPE_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.3"/>
      ${renderHopeLeg(118, 194 - bounce * 0.5, 124, 236, 126, 276, true)}
      ${renderHopeLeg(102, 194 - bounce * 0.5, 94, 236, 92, 276, false)}
      ${renderHopeTorso(110, torsoY, showHolo ? 4 : 7)}
      ${renderHopeHead({ cx: 113, cy: headY, tilt: showHolo ? 4 : 6, mood: 'excited', blink, lookY: showHolo ? -0.2 : 0.45, ponySwing: -10 - bounce * 1.6 })}
      ${showHolo
        ? renderHopeArm(92, torsoY + 14, 70, torsoY + 32, 84, torsoY + 10, false, 'peace')
        : renderHopeArm(92, torsoY + 14, 102, torsoY + 38, 118 - ripPull, torsoY + 24, false, 'normal')}
    `;
    speechY = headY - 54;
  } else if (posture === 'vr_play') {
    // Wearing sleek white-and-cyan VR headset & waving both glowing VR controllers excitedly!!
    const waveA = Math.sin(phase * 4.8);
    const waveB = Math.cos(phase * 4.2);
    const dodge = Math.sin(phase * 2.4) * 7;
    const torsoY = 118 + Math.abs(waveA) * 4;
    const headY = 86 + Math.abs(waveA) * 4;

    bodySvg = `
      <ellipse cx="110" cy="278" rx="36" ry="7" fill="${OUTLINE}" opacity="0.22"/>
      ${renderHopeArm(126, torsoY + 14, 152, torsoY + 12 + waveA * 18, 174, torsoY - 4 + waveA * 26, true, 'vr_ctrl')}
      <ellipse cx="${(110 + dodge * 0.4).toFixed(1)}" cy="196" rx="22" ry="12" fill="${HOPE_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.3"/>
      ${renderHopeLeg(118 + dodge * 0.3, 196, 130, 238, 134, 276, true)}
      ${renderHopeLeg(102 + dodge * 0.3, 196, 90, 238, 84, 276, false)}
      ${renderHopeTorso(110 + dodge * 0.5, torsoY, dodge * 1.1)}
      ${renderHopeHead({ cx: 113 + dodge * 0.7, cy: headY, tilt: dodge * 1.5, mood: 'excited', blink, ponySwing: -dodge * 2.2, wearingVR: true })}
      ${renderHopeArm(92 + dodge * 0.4, torsoY + 14, 118, torsoY + 26 + waveB * 14, 152, torsoY + 18 + waveB * 22, false, 'vr_ctrl')}
    `;
    speechY = headY - 54;
  } else if (posture === 'pet_love') {
    // Giggling & crouching warmly while Raja & Billie smother her with cuddles & hearts!!
    const stroke = Math.sin(phase * 5.2) * 10;
    const headY = 124 + breath * 0.6;
    bodySvg = `
      <ellipse cx="110" cy="278" rx="38" ry="7" fill="${OUTLINE}" opacity="0.22"/>
      ${renderHopeArm(126, 162, 148, 194, 166 + stroke, 218, true)}
      <ellipse cx="102" cy="218" rx="22" ry="12" fill="${HOPE_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.3"/>
      ${renderHopeLeg(112, 218, 134, 238, 122, 276, true)}
      ${renderHopeLeg(94, 220, 114, 240, 92, 276, false)}
      ${renderHopeTorso(104, 146 + breath * 0.4, 20)}
      ${renderHopeHead({ cx: 118, cy: headY, tilt: 14, mood: 'laugh', blink, lookY: 0.9, ponySwing: 8 })}
      ${renderHopeArm(92, 164, 114, 198, 142 - stroke * 0.5, 222, false)}
    `;
    speechY = headY - 54;
    speechX = 118;
  } else {
    // DEFAULT 'stand': Joyful Hope portrait pose (peace sign + optional sparkly holo card!)
    const headY = 86 + breath * 0.5;
    const torsoY = 118 + breath * 0.4;
    const farStyle = holding === 'card' ? 'card' : 'normal';
    const nearStyle = holding === 'peace' || holding === 'card' ? 'peace' : 'normal';

    bodySvg = `
      <ellipse cx="110" cy="278" rx="34" ry="7" fill="${OUTLINE}" opacity="0.22"/>
      ${farStyle === 'card'
        ? renderHopeArm(126, torsoY + 14, 152, torsoY + 20, 164, torsoY - 8, true, 'card')
        : renderHopeArm(126, torsoY + 14, 136, torsoY + 46, 134, torsoY + 72, true)}
      <ellipse cx="110" cy="196" rx="22" ry="12" fill="${HOPE_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.3"/>
      ${renderHopeLeg(118, 196, 120, 236, 122, 276, true)}
      ${renderHopeLeg(102, 196, 100, 236, 98, 276, false)}
      ${renderHopeTorso(110, torsoY, 0)}
      ${renderHopeHead({ cx: 112, cy: headY, tilt: Math.sin(phase * 0.9) * 2, mood, blink, ponySwing: Math.sin(phase * 1.2) * 5 })}
      ${nearStyle === 'peace'
        ? renderHopeArm(92, torsoY + 14, 72, torsoY + 38, 84, torsoY + 14, false, 'peace')
        : renderHopeArm(92, torsoY + 14, 82, torsoY + 46, 86, torsoY + 72, false)}
    `;
    speechY = headY - 54;
  }

  const speechSvg = renderHopeSpeech(speech, speechX, speechY, facing);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 220 310" width="${width}" height="${height}" style="overflow:visible;">
      <defs>
        <linearGradient id="hopeButterfly" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff62a5"/>
          <stop offset="30%" stop-color="#ffe156"/>
          <stop offset="60%" stop-color="#4ee6dc"/>
          <stop offset="100%" stop-color="#a56eff"/>
        </linearGradient>
        <linearGradient id="hopeHolo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff6b9d"/>
          <stop offset="28%" stop-color="#ffe156"/>
          <stop offset="56%" stop-color="#5ce1e6"/>
          <stop offset="82%" stop-color="#8c7bff"/>
          <stop offset="100%" stop-color="#ff85d0"/>
        </linearGradient>
      </defs>
      <g ${flip}>
        ${bodySvg}
        ${speechSvg}
      </g>
    </svg>
  `;
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.renderHopeSVG = renderHopeSVG;
})(window);
