// Articulated 2D Saturday-Morning Cel-Cartoon Rig for MAX (Kandy's 24-Year-Old Godson & Maggie's Son!)
// Modeled directly from Max's photos in Clean 90s Cel style:
//   - Tall friendly 24-year-old build, thick dark textured crop hair, thick dark brows,
//     warm brown eyes, neat subtle moustache & light chin stubble, tiny dark ear studs, wristwatch
//   - Iconic Claret & Sky-Blue West Ham United football shirt with golden crossed-hammers crest!
//   - Relaxed knee-length olive-sage cargo shorts, dark crew socks & crisp white chunky trainers
//   - Expressive animated postures: stand, walk, jp_bow, pet_love, sofa_game, sofa_movie

(function (global) {
const { OUTLINE } = global.BiddyBoo;

const MAX_PALETTE = {
  skin: '#f0bfa4',
  skinLight: '#ffd8c2',
  skinDark: '#cf977a',
  blush: '#ee888c',
  hair: '#2a2220',
  hairLight: '#4e403b',
  stubble: '#4d3f3a',
  claret: '#7a263a',       // iconic West Ham claret jersey body
  claretLight: '#9d3951',  // sunlit cel highlight
  claretDark: '#541827',   // fold shadow
  skyBlue: '#5bc0eb',      // iconic West Ham sky-blue sleeves & collar trim
  skyBlueDark: '#3996bf',  // far sleeve shadow
  gold: '#f4c542',         // crossed hammers crest gold
  shorts: '#808a77',       // knee-length olive-sage cargo shorts (from Max's photo!)
  shortsDark: '#5e6856',   // far leg shadow
  sock: '#262932',         // dark crew socks
  shoe: '#f7f8fb',         // crisp white trainers (from Max's photo!)
  shoeShade: '#d5dbe6',
  controller: '#2a3040',   // console gamepad controller
};

function renderMaxSpeech(text, cx, cy, facing) {
  if (!text) return '';
  const padX = 14;
  const estW = Math.max(64, text.length * 9.0 + padX * 2);
  const h = 34;
  const x = cx - estW / 2;
  const y = cy - h;
  const fill = /West Ham|Irons|GOAAAL|⚒/i.test(text) ? '#ffe6ee'
    : (/Japan|Konnichiwa|Tokyo|Mata ne|🇯🇵/i.test(text) ? '#fff0f6'
      : (/Marvel|Doomsday|Doom|🍿|🎬/i.test(text) ? '#e8f5ff' : '#fff6c9'));
  const flipText = facing < 0 ? `transform="translate(${cx * 2}, 0) scale(-1, 1)"` : '';
  return `
    <g ${flipText}>
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${estW.toFixed(1)}" height="${h}" rx="15"
            fill="${fill}" stroke="${OUTLINE}" stroke-width="2.6"/>
      <polygon points="${(cx - 6).toFixed(1)},${(cy - 1).toFixed(1)} ${(cx + 6).toFixed(1)},${(cy - 1).toFixed(1)} ${cx.toFixed(1)},${(cy + 9).toFixed(1)}"
               fill="${fill}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="${(cx - 5).toFixed(1)}" y1="${(cy - 1).toFixed(1)}" x2="${(cx + 5).toFixed(1)}" y2="${(cy - 1).toFixed(1)}"
            stroke="${fill}" stroke-width="3.5"/>
      <text x="${cx.toFixed(1)}" y="${(y + 23).toFixed(1)}" text-anchor="middle"
            font-family="'Comic Sans MS', 'Trebuchet MS', sans-serif" font-weight="900" font-size="14.5" fill="${OUTLINE}">${text}</text>
    </g>
  `;
}

// Cel-cartoon console video game controller!
function renderGamepad(cx, cy, tilt = 0) {
  const p = MAX_PALETTE;
  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <path d="M -15,-6 C -11,-11 11,-11 15,-6 L 19,6 C 20,11 13,13 9,8 L 5,4 L -5,4 L -9,8 C -13,13 -20,11 -19,6 Z"
            fill="${p.controller}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- D-pad left -->
      <path d="M -11,-2 L -7,-2 M -9,-4 L -9,0" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Bright face buttons right -->
      <circle cx="8" cy="-3.5" r="1.8" fill="#5ce1e6"/>
      <circle cx="11.5" cy="-1" r="1.8" fill="#ff5e78"/>
      <circle cx="8" cy="1.2" r="1.8" fill="#ffe156"/>
      <circle cx="4.8" cy="-1" r="1.8" fill="#4fe078"/>
    </g>
  `;
}

// Classic red-and-white striped cinema popcorn bucket for Marvel Doomsday movie time!
function renderPopcornBucket(cx, cy, tilt = 0) {
  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Fluffy buttery popcorn puffs piling out top! -->
      <circle cx="-8" cy="-12" r="5.5" fill="#fff5b8" stroke="${OUTLINE}" stroke-width="1.8"/>
      <circle cx="0" cy="-15" r="6.2" fill="#ffe878" stroke="${OUTLINE}" stroke-width="1.8"/>
      <circle cx="8" cy="-12" r="5.5" fill="#fff5b8" stroke="${OUTLINE}" stroke-width="1.8"/>
      <circle cx="-4" cy="-10" r="5.0" fill="#fffbe0" stroke="${OUTLINE}" stroke-width="1.6"/>
      <circle cx="5" cy="-10" r="5.0" fill="#ffe878" stroke="${OUTLINE}" stroke-width="1.6"/>
      <!-- Red & white striped cinema bucket -->
      <polygon points="-12,-9 12,-9 9,13 -9,13" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
      <polygon points="-10,-9 -5,-9 -4,13 -8,13" fill="#d93232"/>
      <polygon points="-1,-9 3,-9 2.5,13 -1,13" fill="#d93232"/>
      <polygon points="7,-9 11,-9 8.5,13 6,13" fill="#d93232"/>
      <polygon points="-12,-9 12,-9 9,13 -9,13" fill="none" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
    </g>
  `;
}

// Max's cheerful 24-year-old cel-cartoon head (dark textured crop, thick brows, neat moustache, ear studs!)
function renderMaxHead({ cx, cy, tilt = 0, mood = 'happy', blink = 0, lookY = 0 }) {
  const p = MAX_PALETTE;
  const isClosed = blink > 0.5;
  const isLaugh = mood === 'laugh' || mood === 'excited';
  const isFocus = mood === 'focus';

  const eyesSvg = isClosed
    ? `
      <path d="M -15,-4 Q -9,-9 -3,-4" fill="none" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M 6,-4 Q 12,-9 18,-4" fill="none" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round"/>
    `
    : `
      <g>
        <ellipse cx="-9.5" cy="-4.5" rx="5.5" ry="5.6" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.0"/>
        <ellipse cx="11.5" cy="-4.5" rx="5.5" ry="5.6" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.0"/>
        <circle cx="-8.5" cy="${(-4.0 + lookY * 2.0).toFixed(1)}" r="3.1" fill="#2e1e17"/>
        <circle cx="12.5" cy="${(-4.0 + lookY * 2.0).toFixed(1)}" r="3.1" fill="#2e1e17"/>
        <circle cx="-9.8" cy="${(-5.4 + lookY * 2.0).toFixed(1)}" r="1.3" fill="#ffffff"/>
        <circle cx="11.2" cy="${(-5.4 + lookY * 2.0).toFixed(1)}" r="1.3" fill="#ffffff"/>
      </g>
    `;

  const mouthSvg = isLaugh
    ? `
      <path d="M -9,12 Q 2,24 13,12 Q 2,14 -9,12 Z" fill="#8b2638" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M -7,13 Q 2,16.5 11,13" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
    `
    : (isFocus
      ? `<path d="M -7,14 Q 2,17 10,13.5" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>`
      : `<path d="M -9,12.5 Q 2,20.5 13,12.5" fill="none" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round"/>`);

  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Sturdy neck -->
      <rect x="-10" y="20" width="20" height="17" rx="6" fill="${p.skinDark}" stroke="${OUTLINE}" stroke-width="2.3"/>

      <!-- Ears with Max's signature tiny dark hoop studs! -->
      <circle cx="-24" cy="0" r="6.4" fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
      <circle cx="-25.5" cy="6.2" r="2.2" fill="none" stroke="${OUTLINE}" stroke-width="1.9"/>
      <circle cx="25" cy="0" r="6.4" fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
      <circle cx="26.5" cy="6.2" r="2.2" fill="none" stroke="${OUTLINE}" stroke-width="1.9"/>

      <!-- Friendly warm 24yo face oval -->
      <path d="M -23,-13 C -24,-31 24,-31 25,-13 C 26,12 17,28 1,28 C -15,28 -24,12 -23,-13 Z"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M -18,-13 C -17,-25 14,-26 19,-15 C 12,-20 -11,-20 -18,-13 Z" fill="${p.skinLight}" opacity="0.45"/>

      <!-- Subtle light chin stubble shade -->
      <path d="M -16,15 C -11,26 13,26 18,15 C 12,23 -10,23 -16,15 Z" fill="${p.stubble}" opacity="0.22"/>

      <!-- Thick dark textured crop hair (matching both photos!) -->
      <path d="M -25,-11 C -27,-31 -14,-41 2,-40 C 18,-39 27,-29 26,-11 C 21,-17 17,-23 11,-23 C 5,-23 2,-26 -6,-23 C -14,-20 -20,-18 -25,-11 Z"
            fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M -14,-32 Q 0,-37 15,-31" fill="none" stroke="${p.hairLight}" stroke-width="3.6" stroke-linecap="round" opacity="0.72"/>

      <!-- Warm cheeks -->
      <ellipse cx="-14" cy="6.5" rx="4.8" ry="2.6" fill="${p.blush}" opacity="0.25"/>
      <ellipse cx="16" cy="6.5" rx="4.8" ry="2.6" fill="${p.blush}" opacity="0.25"/>

      <!-- Expressive thick dark eyebrows (signature likeness from Max's photo!) -->
      <path d="M -16,-14.5 Q -9.5,-18.5 -3,-14.5" fill="none" stroke="${p.hair}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M 5,-14.5 Q 11.5,-18.5 18,-14.5" fill="none" stroke="${p.hair}" stroke-width="3.6" stroke-linecap="round"/>

      ${eyesSvg}

      <!-- Friendly rounded nose -->
      <path d="M 1.5,-2 C 5.2,2.0 6.4,5.4 4.0,7.4 C 2.0,8.5 -0.8,7.8 -1.4,6.4"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Max's neat dark moustache right above his smile! -->
      <path d="M -8,10.5 Q 1.5,7.2 11,10.5" fill="none" stroke="${p.stubble}" stroke-width="3.2" stroke-linecap="round"/>

      ${mouthSvg}
    </g>
  `;
}

// Iconic Claret & Sky-Blue West Ham United Football Shirt (pivots naturally from the waist at y=92!)
function renderWestHamShirt(tx, ty, lean = 0) {
  const p = MAX_PALETTE;
  return `
    <g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${lean.toFixed(1)}, 0, 92)">
      <!-- Athletic claret football jersey torso -->
      <path d="M -29,8 C -32,34 -30,68 -28,94 Q 0,101 28,94 C 30,68 32,34 29,8 C 17,-2 -17,-2 -29,8 Z"
            fill="${p.claret}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
      <!-- Cel sunlit claret highlight -->
      <path d="M -22,12 C -24,36 -23,66 -21,88 L -11,90 C -13,66 -13,36 -11,12 Z" fill="${p.claretLight}" opacity="0.52"/>
      <!-- Sky-blue V-neck football collar & shoulder trim -->
      <path d="M -14,2 L 0,16 L 14,2" fill="none" stroke="${p.skyBlue}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M -14,2 L 0,16 L 14,2" fill="none" stroke="${OUTLINE}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Sky-blue side panel piping -->
      <line x1="-27" y1="22" x2="-26" y2="90" stroke="${p.skyBlue}" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="27" y1="22" x2="26" y2="90" stroke="${p.skyBlue}" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Iconic West Ham Shield Crest with Golden Crossed Hammers!! -->
      <g transform="translate(13, 30)">
        <path d="M -7,-8 L 7,-8 L 7,2 C 7,7 0,10 0,10 C 0,10 -7,7 -7,2 Z"
              fill="${p.claretDark}" stroke="${p.skyBlue}" stroke-width="1.7" stroke-linejoin="round"/>
        <!-- Crossed golden hammers! -->
        <line x1="-4.5" y1="4.5" x2="4.5" y2="-4.5" stroke="${p.gold}" stroke-width="2.1" stroke-linecap="round"/>
        <line x1="4.5" y1="4.5" x2="-4.5" y2="-4.5" stroke="${p.gold}" stroke-width="2.1" stroke-linecap="round"/>
        <line x1="-5" y1="-4.5" x2="-1.5" y2="-6.5" stroke="${p.gold}" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="5" y1="-4.5" x2="1.5" y2="-6.5" stroke="${p.gold}" stroke-width="2.6" stroke-linecap="round"/>
      </g>
      <!-- Subtle crisp white chest sponsor bar -->
      <rect x="-15" y="48" width="30" height="7" rx="2.5" fill="#ffffff" opacity="0.88" stroke="${OUTLINE}" stroke-width="1.2"/>
    </g>
  `;
}

// Sky-blue West Ham short sleeve + forearm (with Max's wristwatch & optional gamepad/popcorn!)
function renderMaxArm(sx, sy, ex, ey, hx, hy, isFar = false, handStyle = 'normal') {
  const p = MAX_PALETTE;
  const sleeve = isFar ? p.skyBlueDark : p.skyBlue;
  const skin = isFar ? p.skinDark : p.skin;
  const slx = sx + (ex - sx) * 0.62;
  const sly = sy + (ey - sy) * 0.62;

  let handExtra = '';
  if (handStyle === 'gamepad') {
    handExtra = `
      ${renderGamepad(hx + 9, hy - 3, -8)}
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.0" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
    `;
  } else if (handStyle === 'popcorn') {
    handExtra = `
      ${renderPopcornBucket(hx + 8, hy - 12, -5)}
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.0" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
    `;
  } else {
    handExtra = `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.0" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>`;
  }

  return `
    <g>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="18" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}"
            fill="none" stroke="${skin}" stroke-width="13" stroke-linecap="round"/>
      <!-- Signature Sky-Blue West Ham Football Sleeve with Claret Cuff Trim! -->
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} L ${slx.toFixed(1)},${sly.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="22" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} L ${slx.toFixed(1)},${sly.toFixed(1)}"
            fill="none" stroke="${sleeve}" stroke-width="16.5" stroke-linecap="round"/>
      <circle cx="${slx.toFixed(1)}" cy="${sly.toFixed(1)}" r="6.8" fill="${p.claret}" stroke="${OUTLINE}" stroke-width="1.6"/>
      ${!isFar ? `<circle cx="${(hx - (hx - ex) * 0.2).toFixed(1)}" cy="${(hy - (hy - ey) * 0.2).toFixed(1)}" r="5.5" fill="#23262e" stroke="${OUTLINE}" stroke-width="1.5"/>` : ''}
      ${handExtra}
    </g>
  `;
}

// Knee-length olive-sage cargo shorts leg + calf + dark crew sock + crisp white chunky trainer!
function renderMaxShortsLeg(hx, hy, kx, ky, fx, fy, isFar = false) {
  const p = MAX_PALETTE;
  const shortsCol = isFar ? p.shortsDark : p.shorts;
  const skin = isFar ? p.skinDark : p.skin;
  const shoeCol = isFar ? p.shoeShade : p.shoe;
  const sockY = fy - 24;
  const sockX = kx + (fx - kx) * 0.62;
  return `
    <g>
      <!-- Lower bare leg from knee to dark sock -->
      <path d="M ${kx.toFixed(1)},${ky.toFixed(1)} L ${fx.toFixed(1)},${(fy - 10).toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="17.5" stroke-linecap="round"/>
      <path d="M ${kx.toFixed(1)},${ky.toFixed(1)} L ${fx.toFixed(1)},${(fy - 10).toFixed(1)}"
            fill="none" stroke="${skin}" stroke-width="12.5" stroke-linecap="round"/>
      <!-- Dark crew sock above white trainer -->
      <path d="M ${sockX.toFixed(1)},${sockY.toFixed(1)} L ${fx.toFixed(1)},${(fy - 10).toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="18" stroke-linecap="round"/>
      <path d="M ${sockX.toFixed(1)},${sockY.toFixed(1)} L ${fx.toFixed(1)},${(fy - 10).toFixed(1)}"
            fill="none" stroke="${p.sock}" stroke-width="13" stroke-linecap="round"/>
      <!-- Relaxed KNEE-LENGTH Olive-Sage Cargo Shorts leg down to the knee! -->
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} L ${kx.toFixed(1)},${(ky + 4).toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="27" stroke-linecap="round"/>
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} L ${kx.toFixed(1)},${(ky + 4).toFixed(1)}"
            fill="none" stroke="${shortsCol}" stroke-width="21.5" stroke-linecap="round"/>
      <!-- Crisp white chunky trainer sneaker -->
      <g transform="translate(${fx.toFixed(1)}, ${fy.toFixed(1)})">
        <path d="M -11,-11 C -12,-15 4,-16 16,-10 C 23,-6 23,0 18,2 L -11,2 C -14,2 -14,-6 -11,-11 Z"
              fill="${shoeCol}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M -11,-1 L 19,-1 C 21,-1 21,3 18,3 L -11,3 C -13,3 -13,-1 -11,-1 Z"
              fill="#e4e8f0" stroke="${OUTLINE}" stroke-width="1.9"/>
      </g>
    </g>
  `;
}

function renderShortsPelvis(cx, cy) {
  const p = MAX_PALETTE;
  return `
    <path d="M ${(cx - 27).toFixed(1)},${(cy - 10).toFixed(1)} L ${(cx + 27).toFixed(1)},${(cy - 10).toFixed(1)}
             L ${(cx + 29).toFixed(1)},${(cy + 14).toFixed(1)} L ${(cx - 29).toFixed(1)},${(cy + 14).toFixed(1)} Z"
          fill="${p.shorts}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
  `;
}

function renderMaxSVG(pose = {}) {
  const {
    posture = 'stand', // 'stand' | 'walk' | 'jp_bow' | 'pet_love' | 'sofa_game' | 'sofa_movie'
    mood = 'happy',
    phase = 0,
    facing = 1,
    blink = 0,
    speech = '',
    width = 220,
    height = 334,
  } = pose;

  const flip = facing < 0 ? 'transform="translate(220, 0) scale(-1, 1)"' : '';
  const breath = Math.sin(phase * 1.4) * 1.6;
  let bodySvg = '';
  let speechY = 20;
  let speechX = 112;

  if (posture === 'walk') {
    const s = Math.sin(phase * 1.05);
    const c = Math.cos(phase * 1.05);
    const bob = Math.abs(c) * 5.2;
    const stride = 26;
    const liftA = Math.max(0, c) * 13;
    const liftB = Math.max(0, -c) * 13;
    const torsoY = 104 - bob;
    const headY = 72 - bob;
    const hipY = 198 - bob;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderMaxArm(130, torsoY + 18, 136 - s * 10, torsoY + 52, 134 - s * 20, torsoY + 78, true)}
      ${renderShortsPelvis(110, hipY)}
      ${renderMaxShortsLeg(120, hipY, 114 - s * 13 + 5, 244 - liftB * 0.5, 110 - s * stride, 295 - liftB, true)}
      ${renderMaxShortsLeg(100, hipY, 108 + s * 13 + 5, 244 - liftA * 0.5, 110 + s * stride, 295 - liftA, false)}
      ${renderWestHamShirt(110, torsoY, 4)}
      ${renderMaxHead({ cx: 114, cy: headY, tilt: 2 + s * 2, mood: 'happy', blink })}
      ${renderMaxArm(88, torsoY + 18, 84 + s * 10, torsoY + 52, 88 + s * 20, torsoY + 78, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'jp_bow') {
    // Respectful, warm Japanese bow greeting ("Konnichiwa!!" / "Okaeri!!")
    const bowDepth = 20 + Math.sin(phase * 2.2) * 4;
    const torsoY = 106;
    const rad = (bowDepth * Math.PI) / 180;
    const shDx = Math.sin(rad) * 74;
    const shDy = 92 - Math.cos(rad) * 74;
    const headX = 106 + Math.sin(rad) * 116;
    const headY = (torsoY + 92) - Math.cos(rad) * 116;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderMaxArm(106 + shDx + 14, torsoY + shDy + 4, 106 + shDx + 12, torsoY + shDy + 44, 126, 212, true)}
      ${renderShortsPelvis(106, 198)}
      ${renderMaxShortsLeg(116, 198, 118, 246, 120, 295, true)}
      ${renderMaxShortsLeg(96, 198, 94, 246, 94, 295, false)}
      ${renderWestHamShirt(106, torsoY, bowDepth)}
      ${renderMaxHead({ cx: headX, cy: headY, tilt: bowDepth * 0.72, mood: 'happy', blink: 1, lookY: 0.8 })}
      ${renderMaxArm(106 + shDx - 16, torsoY + shDy + 6, 106 + shDx - 12, torsoY + shDy + 46, 106, 214, false)}
    `;
    speechY = headY - 58;
    speechX = headX;
  } else if (posture === 'pet_love') {
    // Crouching happily petting ecstatic Milo (and the friendly cats!)
    const stroke = Math.sin(phase * 5.2) * 10;
    const torsoY = 136 + breath * 0.4;
    const headY = 122 + breath * 0.5;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="44" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderMaxArm(136, torsoY + 28, 158, 202, 176 + stroke, 228, true)}
      ${renderShortsPelvis(98, 226)}
      ${renderMaxShortsLeg(110, 226, 138, 248, 124, 295, true)}
      ${renderMaxShortsLeg(92, 230, 118, 252, 90, 295, false)}
      ${renderWestHamShirt(98, torsoY, 22)}
      ${renderMaxHead({ cx: 138, cy: headY, tilt: 16, mood: 'laugh', blink, lookY: 1.0 })}
      ${renderMaxArm(114, torsoY + 30, 134, 206, 156 - stroke * 0.5, 230, false)}
    `;
    speechY = headY - 56;
    speechX = 134;
  } else if (posture === 'sofa_game') {
    // Seated on the navy sofa furiously mashing a video game controller playing football against Kandy!
    const mash = Math.sin(phase * 9.5) * 4.5;
    const lean = 8 + Math.sin(phase * 3.0) * 3;
    const torsoY = 126 + breath * 0.4;
    const headY = 96 + breath * 0.4;

    bodySvg = `
      ${renderMaxArm(128, torsoY + 18, 154, torsoY + 42, 168, torsoY + 34 + mash, true, 'gamepad')}
      ${renderShortsPelvis(104, 218)}
      ${renderMaxShortsLeg(114, 218, 150, 226, 146, 288, true)}
      ${renderMaxShortsLeg(96, 220, 134, 230, 128, 290, false)}
      ${renderWestHamShirt(104, torsoY, lean)}
      ${renderMaxHead({ cx: 118, cy: headY, tilt: lean * 0.5, mood: mood || 'excited', blink, lookY: 0.15 })}
      ${renderMaxArm(96, torsoY + 20, 124, torsoY + 48, 154, torsoY + 38 - mash * 0.6, false)}
    `;
    speechY = headY - 56;
    speechX = 116;
  } else if (posture === 'sofa_movie') {
    // Lounging happily on the navy sofa eating cinema popcorn & hyped for Marvel Avengers: Doomsday!!
    const munch = Math.max(0, Math.sin(phase * 2.2)) * 20;
    const torsoY = 126 + breath * 0.4;
    const headY = 96 + breath * 0.4;

    bodySvg = `
      ${renderMaxArm(120, torsoY + 18, 148, torsoY + 38, 162, torsoY + 32, true, 'popcorn')}
      ${renderShortsPelvis(104, 218)}
      ${renderMaxShortsLeg(114, 218, 150, 226, 146, 288, true)}
      ${renderMaxShortsLeg(96, 220, 134, 230, 128, 290, false)}
      ${renderWestHamShirt(104, torsoY, -5)}
      ${renderMaxHead({ cx: 98, cy: headY, tilt: -3, mood: 'laugh', blink })}
      ${renderMaxArm(82, torsoY + 18, 110, torsoY + 44 - munch * 0.4, 132 - munch * 0.7, torsoY + 30 - munch * 1.1, false)}
    `;
    speechY = headY - 56;
    speechX = 100;
  } else {
    // DEFAULT 'stand': Proud 24-year-old West Ham godson!
    const torsoY = 104 + breath * 0.4;
    const headY = 72 + breath * 0.4;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderMaxArm(130, torsoY + 18, 138, torsoY + 52, 134, torsoY + 80, true)}
      ${renderShortsPelvis(110, 198)}
      ${renderMaxShortsLeg(120, 198, 122, 246, 124, 295, true)}
      ${renderMaxShortsLeg(98, 198, 96, 246, 96, 295, false)}
      ${renderWestHamShirt(110, torsoY, 0)}
      ${renderMaxHead({ cx: 112, cy: headY, tilt: Math.sin(phase * 0.8) * 1.4, mood, blink })}
      ${renderMaxArm(88, torsoY + 18, 78, torsoY + 52, 84, torsoY + 80, false)}
    `;
    speechY = headY - 56;
  }

  const speechSvg = renderMaxSpeech(speech, speechX, speechY, facing);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 220 334" width="${width}" height="${height}" style="overflow:visible;">
      <g ${flip}>
        ${bodySvg}
        ${speechSvg}
      </g>
    </svg>
  `;
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.renderMaxSVG = renderMaxSVG;
})(window);
