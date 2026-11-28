// Articulated 2D Cel-Cartoon Adult Avatar Renderer for LACY (Kandy's Neighbour & Hope's Pretty Mum — www.biddyboo.co.uk V1.13)
// Styled directly from Lacy's photo with Hope in matching Clean 90s Saturday-Morning Cel style:
//   - Warm honey-caramel golden-brown layered shoulder-length hair with sunlit highlights
//   - Stylish dark-tortoiseshell cat-eye glasses, sparkling blue-grey eyes, warm beaming smile & small gold hoops
//   - Pretty stylish outfit: soft-black knit sweater with white scalloped lace collar & cuffs,
//     pleated burgundy-rose A-line skirt, sheer dark tights & sleek glossy knee-high leather boots!
//   - Signature props: Colourful LEGO Botanical Flower (which she takes home!) & jigsaw puzzle pieces
//   - Expressive animated postures: stand, walk, high_five, sofa_lego, floor_puzzle, pet_love

(function (global) {

const OUTLINE = global.BiddyBoo.OUTLINE || '#2b1e15';

const LACY_PALETTE = {
  skin: '#f4c4aa',
  skinLight: '#ffddc9',
  skinDark: '#d6a084',
  blush: '#ef8f99',
  hair: '#b38856',
  hairLight: '#dcb882',
  hairDark: '#7c5933',
  eye: '#5b7b95',
  glasses: '#2b1e17',
  top: '#242329',
  topLight: '#3c3a44',
  topDark: '#16151a',
  lace: '#faf6ee',
  skirt: '#a43b5e',
  skirtLight: '#ca5a80',
  skirtDark: '#6f213d',
  tights: '#3b353c',
  boot: '#262024',
  bootShine: '#594e56',
  bootDark: '#151215',
};

function renderLacySpeech(text, cx, cy, facing) {
  if (!text) return '';
  const padX = 14;
  const estW = Math.max(62, text.length * 9.0 + padX * 2);
  const h = 34;
  const x = cx - estW / 2;
  const y = cy - h;
  const fill = text.includes('♥') || text.includes('Hope') || text.includes('Raja') || text.includes('Billie')
    ? '#ffe8f1'
    : (text.includes('LEGO') || text.includes('🌷') || text.includes('puzzle') || text.includes('🧩')
      ? '#e9f9ee' : '#fff5c4');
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

// Gorgeous cel-cartoon LEGO Botanical Flower (bright brick stem, green brick leaves & colourful studded LEGO blossom!)
function renderLegoFlower(cx, cy, rot = 0) {
  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${rot.toFixed(1)})">
      <!-- Green LEGO brick stem & crisp angular LEGO leaves -->
      <rect x="-3" y="-6" width="6" height="32" rx="1.2" fill="#35a854" stroke="${OUTLINE}" stroke-width="1.8"/>
      <polygon points="-3,14 -16,5 -12,1 -3,8" fill="#46c466" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="3,10 16,2 13,-3 3,4" fill="#46c466" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Colourful layered LEGO rose/tulip petals (pink, magenta & golden yellow bricks!) -->
      <rect x="-14" y="-17" width="11" height="12" rx="2" transform="rotate(-18 -8 -11)" fill="#f45d96" stroke="${OUTLINE}" stroke-width="1.7"/>
      <rect x="3" y="-17" width="11" height="12" rx="2" transform="rotate(18 8 -11)" fill="#f45d96" stroke="${OUTLINE}" stroke-width="1.7"/>
      <rect x="-8" y="-23" width="16" height="15" rx="2.5" fill="#ff7cb0" stroke="${OUTLINE}" stroke-width="1.8"/>
      <!-- Signature tiny LEGO top studs + golden stamen center! -->
      <rect x="-5" y="-26.5" width="4" height="3.5" rx="0.8" fill="#ff7cb0" stroke="${OUTLINE}" stroke-width="1.3"/>
      <rect x="1" y="-26.5" width="4" height="3.5" rx="0.8" fill="#ff7cb0" stroke="${OUTLINE}" stroke-width="1.3"/>
      <circle cx="0" cy="-15" r="4.2" fill="#ffe14a" stroke="${OUTLINE}" stroke-width="1.5"/>
      <!-- Tiny sparkle star -->
      <path d="M 16,-22 L 17.5,-26 L 19,-22 L 23,-20.5 L 19,-19 L 17.5,-15 L 16,-19 L 12,-20.5 Z" fill="#ffe14a" stroke="${OUTLINE}" stroke-width="1"/>
    </g>
  `;
}

// Lacy's pretty, friendly cartoon head with warm honey-caramel hair & stylish cat-eye glasses!
function renderLacyHead(opts) {
  const { cx, cy, tilt = 0, mood = 'happy', blink = 0, lookY = 0, hairSway = 0 } = opts;
  const p = LACY_PALETTE;
  const mouthOpen = mood === 'laugh' || mood === 'excited' || mood === 'happy';

  const eyesSvg = blink > 0.5
    ? `<path d="M -14,-3 Q -8,-7 -2,-3 M 6,-3 Q 12,-7 18,-3" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>`
    : `
      <ellipse cx="-8" cy="-4" rx="5.8" ry="6.4" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.8"/>
      <ellipse cx="12.5" cy="-4" rx="5.8" ry="6.4" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.8"/>
      <circle cx="-6.8" cy="${(-3.8 + lookY * 1.8).toFixed(1)}" r="3.4" fill="${p.eye}" stroke="${OUTLINE}" stroke-width="1.2"/>
      <circle cx="13.7" cy="${(-3.8 + lookY * 1.8).toFixed(1)}" r="3.4" fill="${p.eye}" stroke="${OUTLINE}" stroke-width="1.2"/>
      <circle cx="-6.6" cy="${(-3.8 + lookY * 1.8).toFixed(1)}" r="1.7" fill="#1e1b1c"/>
      <circle cx="13.9" cy="${(-3.8 + lookY * 1.8).toFixed(1)}" r="1.7" fill="#1e1b1c"/>
      <circle cx="-8.1" cy="${(-5.5 + lookY * 1.8).toFixed(1)}" r="1.4" fill="#ffffff"/>
      <circle cx="12.4" cy="${(-5.5 + lookY * 1.8).toFixed(1)}" r="1.4" fill="#ffffff"/>
    `;

  const mouthSvg = mouthOpen
    ? `
      <path d="M -9.5,12 Q 2,15.5 13.5,12 C 12.5,20 7.5,23.5 2,23.5 C -4,23.5 -9.5,19 -9.5,12 Z"
            fill="#8b3446" stroke="${OUTLINE}" stroke-width="2.0" stroke-linejoin="round"/>
      <path d="M -8,12.8 Q 2,15.2 12,12.8 L 11,16.2 Q 2,17.6 -7,16.2 Z" fill="#ffffff"/>
    `
    : `<path d="M -7.5,13.5 Q 2,19.5 11.5,13.5" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>`;

  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Sleek layered honey-caramel back hair flowing past shoulders -->
      <g transform="rotate(${(hairSway * 0.5).toFixed(1)})">
        <path d="M -29,-16 C -37,6 -37,38 -29,58 C -18,64 -4,62 8,58 C 20,62 31,56 33,40 C 35,16 31,-12 23,-26 C 14,-44 -17,-44 -29,-16 Z"
              fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M -22,-20 C -26,2 -26,24 -22,42 M 22,-14 C 25,8 25,26 22,42"
              fill="none" stroke="${p.hairLight}" stroke-width="3.8" stroke-linecap="round" opacity="0.68"/>
      </g>

      <!-- Slender neck -->
      <rect x="-8.5" y="23" width="17" height="17" rx="5" fill="${p.skinDark}" stroke="${OUTLINE}" stroke-width="2.3"/>

      <!-- Left ear + cute small gold hoop earring -->
      <ellipse cx="-24" cy="3" rx="5.2" ry="7.4" fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
      <circle cx="-24" cy="12" r="3.4" fill="none" stroke="#f0c850" stroke-width="2.1"/>

      <!-- Pretty warm face silhouette -->
      <path d="M -24,-8 C -25,-31 -12,-42 2,-41 C 16,-40 25,-29 25,-8 C 25,14 16,31 2,32 C -12,31 -23,15 -24,-8 Z"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="3" cy="-26" rx="11" ry="5.5" fill="${p.skinLight}" opacity="0.52"/>
      <ellipse cx="-14" cy="7.5" rx="6.4" ry="4.0" fill="${p.blush}" opacity="0.55"/>
      <ellipse cx="17" cy="7.5" rx="6.0" ry="3.8" fill="${p.blush}" opacity="0.50"/>

      <!-- Softly swept honey-caramel front hair framing face -->
      <path d="M -26,-10 C -27,-32 -13,-46 3,-46 C 18,-46 28,-33 27,-14
               C 23,-26 14,-33 2,-32 C -8,-31 -16,-23 -20,-8 C -21,8 -22,26 -26,42
               C -31,26 -30,4 -26,-10 Z"
            fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M -16,-34 C -4,-42 11,-41 20,-32" fill="none" stroke="${p.hairLight}" stroke-width="3.6" stroke-linecap="round" opacity="0.82"/>
      <path d="M 23,-18 C 28,-2 29,20 24,42 C 20,30 20,12 19,-4 Z"
            fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>

      <!-- Warm brows -->
      <path d="M -15,-15.5 Q -8,-19 -2,-15.5" fill="none" stroke="${p.hairDark}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M 6,-15.5 Q 13,-19 19,-15" fill="none" stroke="${p.hairDark}" stroke-width="2.5" stroke-linecap="round"/>

      ${eyesSvg}

      <!-- STYLISH DARK TORTOISESHELL CAT-EYE GLASSES (signature look from Lacy's photo!) -->
      <g>
        <line x1="-25" y1="-5" x2="-17" y2="-5" stroke="${p.glasses}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M -18,-11 C -13,-13 -3,-11 -1,-7 C 0,-1 -3,4 -9,4 C -15,4 -18,-1 -18,-11 Z"
              fill="rgba(255,255,255,0.12)" stroke="${p.glasses}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M 5,-7 C 7,-11 17,-13 22,-11 C 22,-1 19,4 13,4 C 7,4 4,-1 5,-7 Z"
              fill="rgba(255,255,255,0.12)" stroke="${p.glasses}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M -1,-6 Q 2,-8 5,-6" fill="none" stroke="${p.glasses}" stroke-width="2.6" stroke-linecap="round"/>
      </g>

      <!-- Delicate button nose -->
      <path d="M 2,-1.5 C 5,1.8 6.2,4.8 4,6.8 C 2.2,8 -0.4,7.4 -1,6"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>

      ${mouthSvg}
    </g>
  `;
}

// Pretty Chic Outfit: Fitted soft-black knit sweater with white scalloped lace collar + pleated burgundy-rose A-line skirt!
function renderLacyOutfit(tx, ty, lean = 0, skirtSway = 0, isSeated = false) {
  const p = LACY_PALETTE;
  const skirtPath = isSeated
    ? `M -20,64 L 22,64 C 30,78 36,92 34,104 C 14,110 -12,110 -28,102 C -28,88 -25,74 -20,64 Z`
    : `M -20,64 L 20,64 C 28,86 35,104 ${(36 + skirtSway * 0.6).toFixed(1)},124
       Q ${(skirtSway * 0.7).toFixed(1)},132 ${(-36 + skirtSway * 0.5).toFixed(1)},124
       C -34,104 -28,86 -20,64 Z`;

  return `
    <g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${lean.toFixed(1)})">
      <!-- Fitted soft-black sweater bodice -->
      <path d="M -22,6 C -25,24 -23,48 -20,66 L 20,66 C 23,48 25,24 22,6 C 13,-2 -13,-2 -22,6 Z"
            fill="${p.top}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M -16,10 C -18,26 -17,46 -14,62 L -5,62 C -8,44 -8,26 -6,10 Z" fill="${p.topLight}" opacity="0.52"/>
      <!-- Delicate white scalloped lace collar (matching Lacy's photo!) -->
      <path d="M -12,2 Q -8,11 -4,6 Q 0,13 4,6 Q 8,11 12,2"
            fill="none" stroke="${p.lace}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M -12,2 Q -8,11 -4,6 Q 0,13 4,6 Q 8,11 12,2"
            fill="none" stroke="${OUTLINE}" stroke-width="1.2" stroke-linecap="round" opacity="0.45"/>

      <!-- Pretty Pleated Burgundy-Rose A-Line Skirt! -->
      <path d="${skirtPath}" fill="${p.skirt}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Soft skirt cel highlight & chic vertical pleat lines (clipped neatly to seated vs standing hem!) -->
      ${isSeated ? `
        <path d="M -16,67 L -23,100 L -10,103 L -7,67 Z" fill="${p.skirtLight}" opacity="0.42"/>
        <path d="M -9,68 L -14,102 M 3,68 L 6,105 M 14,68 L 22,102"
              fill="none" stroke="${p.skirtDark}" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
      ` : `
        <path d="M -16,67 L -26,120 L -11,122 L -7,67 Z" fill="${p.skirtLight}" opacity="0.42"/>
        <path d="M -10,68 L -16,122 M 2,68 L 4,124 M 13,68 L 22,120"
              fill="none" stroke="${p.skirtDark}" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
      `}
      <!-- Chic slim waist belt with tiny gold buckle -->
      <rect x="-21" y="61" width="42" height="6.5" rx="2.5" fill="${p.boot}" stroke="${OUTLINE}" stroke-width="2"/>
      <rect x="-4" y="61.5" width="8" height="5.5" rx="1.2" fill="#f0c850" stroke="${OUTLINE}" stroke-width="1.4"/>
    </g>
  `;
}

// Lacy's long-sleeve sweater arm with cute white lace cuff + optional LEGO flower / LEGO brick / jigsaw puzzle piece!
function renderLacyArm(sx, sy, ex, ey, hx, hy, isFar = false, handStyle = 'normal') {
  const p = LACY_PALETTE;
  const sleeve = isFar ? p.topDark : p.top;
  const skin = isFar ? p.skinDark : p.skin;
  const dx = hx - ex;
  const dy = hy - ey;
  const len = Math.max(1, Math.hypot(dx, dy));
  const cx = hx - (dx / len) * 8;
  const cy = hy - (dy / len) * 8;

  let handExtra = '';
  if (handStyle === 'lego_flower') {
    handExtra = `
      ${renderLegoFlower(hx + 8, hy - 14, 12)}
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.4" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>
    `;
  } else if (handStyle === 'lego_brick') {
    handExtra = `
      <g transform="translate(${(hx + 6).toFixed(1)}, ${(hy - 4).toFixed(1)}) rotate(-12)">
        <rect x="-8" y="-5" width="16" height="10" rx="1.5" fill="#ff5e9c" stroke="${OUTLINE}" stroke-width="1.8"/>
        <rect x="-5.5" y="-8" width="4" height="3" rx="0.8" fill="#ff5e9c" stroke="${OUTLINE}" stroke-width="1.3"/>
        <rect x="1.5" y="-8" width="4" height="3" rx="0.8" fill="#ff5e9c" stroke="${OUTLINE}" stroke-width="1.3"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.4" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>
    `;
  } else if (handStyle === 'puzzle_piece') {
    handExtra = `
      <g transform="translate(${(hx + 6).toFixed(1)}, ${(hy - 4).toFixed(1)}) rotate(14)">
        <rect x="-7" y="-7" width="14" height="14" rx="2" fill="#4ecdc4" stroke="${OUTLINE}" stroke-width="1.8"/>
        <circle cx="0" cy="-8.5" r="3.2" fill="#4ecdc4" stroke="${OUTLINE}" stroke-width="1.5"/>
        <circle cx="8.5" cy="0" r="3.2" fill="#4ecdc4" stroke="${OUTLINE}" stroke-width="1.5"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.4" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>
    `;
  } else if (handStyle === 'high_five') {
    // Open raised palm for crisp high-five slap!
    handExtra = `
      <ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="7.2" ry="9.5" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
      <path d="M ${(hx - 3).toFixed(1)},${(hy - 8).toFixed(1)} L ${(hx - 4).toFixed(1)},${(hy - 15).toFixed(1)} M ${(hx + 1).toFixed(1)},${(hy - 9).toFixed(1)} L ${(hx + 1).toFixed(1)},${(hy - 16).toFixed(1)} M ${(hx + 5).toFixed(1)},${(hy - 7).toFixed(1)} L ${(hx + 6).toFixed(1)},${(hy - 13).toFixed(1)}"
            stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round"/>
    `;
  } else {
    handExtra = `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.4" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>`;
  }

  return `
    <g>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="16.5" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}"
            fill="none" stroke="${sleeve}" stroke-width="11.6" stroke-linecap="round"/>
      <!-- Delicate white scalloped lace sweater cuff! -->
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.6" fill="${p.lace}" stroke="${OUTLINE}" stroke-width="1.8"/>
      ${handExtra}
    </g>
  `;
}

// Gorgeous Sleek Knee-High Leather Boots + sheer tights above the knee!
function renderLacyBootLeg(hx, hy, kx, ky, fx, fy, isFar = false, footAngle = 0) {
  const p = LACY_PALETTE;
  const boot = isFar ? p.bootDark : p.boot;
  return `
    <g>
      <!-- Upper thigh (sheer dark tights peeking between skirt hem & top of knee-high boot) -->
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} L ${kx.toFixed(1)},${ky.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="17" stroke-linecap="round"/>
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} L ${kx.toFixed(1)},${ky.toFixed(1)}"
            fill="none" stroke="${p.tights}" stroke-width="12.4" stroke-linecap="round"/>
      <!-- Sleek tall KNEE-HIGH LEATHER BOOT shaft from knee all the way down to heel! -->
      <path d="M ${kx.toFixed(1)},${(ky - 4).toFixed(1)} L ${fx.toFixed(1)},${(fy - 7).toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="18.5" stroke-linecap="round"/>
      <path d="M ${kx.toFixed(1)},${(ky - 4).toFixed(1)} L ${fx.toFixed(1)},${(fy - 7).toFixed(1)}"
            fill="none" stroke="${boot}" stroke-width="13.8" stroke-linecap="round"/>
      <!-- Glossy leather vertical boot shine -->
      ${isFar ? '' : `
        <path d="M ${(kx - 2.5).toFixed(1)},${(ky + 2).toFixed(1)} L ${(fx - 2.5).toFixed(1)},${(fy - 14).toFixed(1)}"
              fill="none" stroke="${p.bootShine}" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
      `}
      <!-- Chic boot foot & low stacked block heel -->
      <g transform="translate(${fx.toFixed(1)}, ${fy.toFixed(1)}) rotate(${footAngle.toFixed(1)})">
        <path d="M -9,-9 L 4,-9 C 12,-7 18,-2 17,2 L -1,2 L -2,4 L -9,4 C -11,4 -11,-4 -9,-9 Z"
              fill="${boot}" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
      </g>
    </g>
  `;
}

function renderLacySVG(pose = {}) {
  const {
    posture = 'stand', // 'stand' | 'walk' | 'high_five' | 'sofa_lego' | 'floor_puzzle' | 'pet_love'
    mood = 'happy',
    phase = 0,
    facing = 1,
    blink = 0,
    speech = '',
    holding = '',      // '' | 'lego_flower'
    legoStage = '',    // '' | 'build' | 'done'
    width = 220,
    height = 334,
  } = pose;

  const flip = facing < 0 ? 'transform="translate(220, 0) scale(-1, 1)"' : '';
  const breath = Math.sin(phase * 1.45) * 1.6;
  let bodySvg = '';
  let speechY = 20;
  let speechX = 112;

  if (posture === 'walk') {
    const s = Math.sin(phase * 1.05);
    const c = Math.cos(phase * 1.05);
    const bob = Math.abs(c) * 5.2;
    const stride = 23;
    const liftA = Math.max(0, c) * 13;
    const liftB = Math.max(0, -c) * 13;
    const torsoY = 110 - bob;
    const headY = 76 - bob;
    const hipY = 206 - bob;

    const farArm = holding === 'lego_flower'
      ? renderLacyArm(126, torsoY + 14, 152, torsoY + 34, 166, torsoY + 16, true, 'lego_flower')
      : renderLacyArm(126, torsoY + 14, 134 - s * 10, torsoY + 46, 132 - s * 20, torsoY + 72, true);

    bodySvg = `
      <ellipse cx="110" cy="297" rx="38" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${farArm}
      ${renderLacyBootLeg(117, hipY, 113 - s * 11 + 4, 244 - liftB * 0.5, 110 - s * stride, 294 - liftB, true)}
      ${renderLacyBootLeg(101, hipY, 109 + s * 11 + 4, 244 - liftA * 0.5, 110 + s * stride, 294 - liftA, false)}
      ${renderLacyOutfit(110, torsoY, 3, s * 6, false)}
      ${renderLacyHead({ cx: 112, cy: headY, tilt: 2 + s * 2, mood: 'happy', blink, hairSway: -s * 8 })}
      ${renderLacyArm(92, torsoY + 14, 86 + s * 10, torsoY + 46, 90 + s * 20, torsoY + 72, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'high_five') {
    // Cheerful energetic front-door High Five with Kandy!
    const pop = Math.max(0, Math.sin(phase * 5.2)) * 8;
    const torsoY = 110 - pop;
    const headY = 76 - pop;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="${(38 - pop * 0.4).toFixed(1)}" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${renderLacyArm(126, torsoY + 14, 154, torsoY - 12, 174, torsoY - 38 - pop * 0.4, true, 'high_five')}
      ${renderLacyBootLeg(117, 206 - pop * 0.4, 122, 246, 124, 294, true)}
      ${renderLacyBootLeg(101, 206 - pop * 0.4, 98, 246, 96, 294, false)}
      ${renderLacyOutfit(110, torsoY, 6, 2, false)}
      ${renderLacyHead({ cx: 114, cy: headY, tilt: 4, mood: 'laugh', blink, hairSway: -6 })}
      ${renderLacyArm(92, torsoY + 14, 76, torsoY + 42, 86, torsoY + 62, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'sofa_lego') {
    // Seated stylishly on the navy sofa (knee-high boots!) snapping bright LEGO bricks into a pretty LEGO flower!
    const snap = Math.sin(phase * 4.5) * 6;
    const showDone = legoStage === 'done' || holding === 'lego_flower';
    const torsoY = 128 + breath * 0.4;
    const headY = 95 + breath * 0.4;

    bodySvg = `
      ${showDone
        ? renderLacyArm(122, torsoY + 14, 154, torsoY + 20, 170, torsoY - 6, true, 'lego_flower')
        : renderLacyArm(122, torsoY + 14, 148, torsoY + 38, 162 - snap * 0.5, torsoY + 34, true, 'lego_brick')}
      <!-- Seated sleek knee-high leather boots resting neatly on the floor! -->
      ${renderLacyBootLeg(114, 218, 152, 224, 146, 288, true)}
      ${renderLacyBootLeg(98, 220, 138, 228, 128, 290, false)}
      ${renderLacyOutfit(100, torsoY, -4, 0, true)}
      ${renderLacyHead({ cx: 102, cy: headY, tilt: showDone ? -3 : 6, mood: 'laugh', blink, lookY: showDone ? 0 : 0.45 })}
      ${showDone
        ? renderLacyArm(84, torsoY + 16, 96, torsoY + 50, 122, torsoY + 48, false)
        : renderLacyArm(84, torsoY + 16, 114, torsoY + 44, 144 + snap * 0.5, torsoY + 36, false, 'lego_brick')}
    `;
    speechY = headY - 56;
    speechX = 104;
  } else if (posture === 'floor_puzzle') {
    // Sitting neatly on the sunny living room floor fitting colourful jigsaw puzzle pieces with Kandy!
    const place = Math.sin(phase * 3.8) * 7;
    const torsoY = 166 + breath * 0.4;
    const headY = 134 + breath * 0.4;

    bodySvg = `
      <ellipse cx="106" cy="296" rx="52" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderLacyArm(122, torsoY + 14, 148, torsoY + 48, 174 + place, 282, true, 'puzzle_piece')}
      <!-- Tucked knee-high boots sitting comfortably on the floor -->
      ${renderLacyBootLeg(104, 260, 138, 284, 92, 292, true, 16)}
      ${renderLacyBootLeg(94, 262, 126, 288, 76, 294, false, 18)}
      ${renderLacyOutfit(102, torsoY, 14, 0, true)}
      ${renderLacyHead({ cx: 112, cy: headY, tilt: 14, mood: 'laugh', blink, lookY: 0.7 })}
      ${renderLacyArm(86, torsoY + 18, 108, torsoY + 58, 144 - place * 0.4, 284, false)}
    `;
    speechY = headY - 56;
    speechX = 114;
  } else if (posture === 'pet_love') {
    // Crouching lovingly petting Raja & Billie (who adore her and she adores right back!)
    const stroke = Math.sin(phase * 5.0) * 10;
    const headY = 122 + breath * 0.5;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="44" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderLacyArm(124, 164, 150, 200, 170 + stroke, 224, true)}
      ${renderLacyBootLeg(112, 224, 136, 248, 124, 294, true)}
      ${renderLacyBootLeg(96, 226, 118, 250, 92, 294, false)}
      ${renderLacyOutfit(102, 148 + breath * 0.4, 20, 0, true)}
      ${renderLacyHead({ cx: 118, cy: headY, tilt: 16, mood: 'laugh', blink, lookY: 0.9, hairSway: 6 })}
      ${renderLacyArm(90, 166, 116, 206, 146 - stroke * 0.5, 226, false)}
    `;
    speechY = headY - 56;
    speechX = 118;
  } else {
    // DEFAULT 'stand': Pretty stylish neighbour pose (holding her completed LEGO flower when taking it home!)
    const torsoY = 110 + breath * 0.4;
    const headY = 76 + breath * 0.4;
    const farArm = holding === 'lego_flower'
      ? renderLacyArm(126, torsoY + 14, 154, torsoY + 26, 170, torsoY + 4, true, 'lego_flower')
      : renderLacyArm(126, torsoY + 14, 136, torsoY + 48, 132, torsoY + 78, true);

    bodySvg = `
      <ellipse cx="110" cy="297" rx="38" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${farArm}
      ${renderLacyBootLeg(117, 206, 121, 246, 123, 294, true)}
      ${renderLacyBootLeg(101, 206, 99, 246, 97, 294, false)}
      ${renderLacyOutfit(110, torsoY, 0, 0, false)}
      ${renderLacyHead({ cx: 112, cy: headY, tilt: Math.sin(phase * 0.85) * 1.8, mood, blink, hairSway: Math.sin(phase) * 2.5 })}
      ${renderLacyArm(92, torsoY + 14, 82, torsoY + 48, 86, torsoY + 78, false)}
    `;
    speechY = headY - 56;
  }

  const speechSvg = renderLacySpeech(speech, speechX, speechY, facing);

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
global.BiddyBoo.renderLacySVG = renderLacySVG;
})(window);
