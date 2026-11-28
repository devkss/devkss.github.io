// Articulated 2D Cel-Cartoon Human Avatar Renderer for KANDY (www.biddyboo.co.uk V1.5)
// Directly styled from Kandy's cartoon portrait in Classic 90s Saturday-Morning Cel style:
//   - Warm tan skin, salt-and-pepper close buzz cut, thick dark brows, bold black rectangular glasses
//   - Full neatly-trimmed salt-and-pepper beard & big friendly grin
//   - Cozy warm beige/sand pullover hoodie with hood, drawstrings, ribbed cuffs & kangaroo pocket, blue jeans, trainers
//   - 10 expressive animated postures: stand, walk, climb_stairs, coffee, wash_dishes,
//     sit_pc, sit_tv, pet_pet, play_ball, open_door (plus sparkly holo card slab & thumbs-up!)

(function (global) {

const OUTLINE = global.BiddyBoo.OUTLINE || '#2b1e15';

// Crisp cartoon comic speech bubble positioned cleanly above Kandy's head
function renderKandySpeech(text, cx, cy, facing) {
  if (!text) return '';
  const padX = 11;
  const estW = Math.max(48, text.length * 7.2 + padX * 2);
  const h = 27;
  const x = cx - estW / 2;
  const y = cy - h;
  const fill = text.includes('favourite') || text.includes('♥') ? '#ffe8ef'
    : (text.includes('Coming') || text.includes('Majesty') || text.includes('Rani') ? '#fff2b2' : '#fffdf5');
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

// Kandy's detailed cartoon head (matching his portrait 1:1 — glasses, salt-and-pepper beard, buzz cut & warm grin!)
function renderKandyHead(p, opts) {
  const {
    cx, cy, tilt = 0, mood = 'happy', blink = 0, lookY = 0,
  } = opts;
  const isLaugh = mood === 'laugh' || mood === 'fond' || mood === 'excited';
  const isFocused = mood === 'focus';
  const mouthOpen = isLaugh || mood === 'talk';

  let eyesSvg = '';
  if (blink > 0.5) {
    eyesSvg = `
      <path d="M -18,-3 Q -11.5,-6.5 -5,-3 M 6.5,-3 Q 13,-6.5 19.5,-3" fill="none" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round"/>
    `;
  } else {
    const py = lookY * 2.2;
    eyesSvg = `
      <ellipse cx="-11" cy="-3.5" rx="6.6" ry="7.2" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.9"/>
      <ellipse cx="12.5" cy="-3.5" rx="6.6" ry="7.2" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.9"/>
      <circle cx="-9.5" cy="${(-2.8 + py).toFixed(1)}" r="3.6" fill="#3a2318"/>
      <circle cx="14.0" cy="${(-2.8 + py).toFixed(1)}" r="3.6" fill="#3a2318"/>
      <circle cx="-10.8" cy="${(-4.4 + py).toFixed(1)}" r="1.4" fill="#ffffff"/>
      <circle cx="12.7" cy="${(-4.4 + py).toFixed(1)}" r="1.4" fill="#ffffff"/>
    `;
  }

  const mouthSvg = mouthOpen
    ? `
      <path d="M -9.5,14 Q 2,17 14,13.5 C 13.5,22.5 7,26.5 1.5,26 C -5,25.5 -10,21 -9.5,14 Z"
            fill="#6b2528" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M -8,14.8 Q 2,17 12.2,14.4 L 11,17.8 Q 2,19.4 -7,17.8 Z" fill="#ffffff"/>
      <path d="M -3,22 Q 2,19.4 7.5,22 Q 2,25.2 -3,22 Z" fill="#e57882"/>
    `
    : isFocused
      ? `<path d="M -6,17 Q 2,18.8 10.5,16.8" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>`
      : `<path d="M -8.5,15 Q 2,22.5 13,15" fill="none" stroke="#ffffff" stroke-width="3.3" stroke-linecap="round"/>
         <path d="M -8.5,15 Q 2,22.5 13,15" fill="none" stroke="${OUTLINE}" stroke-width="1.4" stroke-linecap="round"/>`;

  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Neck -->
      <rect x="-12" y="25" width="24" height="16" rx="6" fill="${p.skinDark}" stroke="${OUTLINE}" stroke-width="2.6"/>

      <!-- Left ear -->
      <ellipse cx="-29" cy="2" rx="7.5" ry="11" fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.6"/>
      <path d="M -31,-2 C -28,-3 -26,1 -28,6" fill="none" stroke="${p.skinDark}" stroke-width="2" stroke-linecap="round"/>

      <!-- Fuller friendly cartoon head silhouette -->
      <path d="M -27,-12 C -28,-37 -14,-49 3,-48 C 19,-47 29,-34 29,-12 C 29,9 24,29 3,34 C -16,33 -26,16 -27,-12 Z"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
      <ellipse cx="4" cy="-30" rx="14" ry="8.5" fill="${p.skinLight}" opacity="0.54"/>

      <!-- Close-cropped salt-and-pepper buzz cut & receding side hairline -->
      <path d="M -27,-12 C -28,-27 -22,-40 -12,-45 C -4,-48 6,-48 14,-45 C 22,-41 26,-35 27,-27
               C 23,-34 14,-39 2,-39 C -8,-39 -15,-33 -18,-25 C -21,-19 -22,-9 -22,2 L -27,2 Z"
            fill="${p.hairDark}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M -24,-19 C -23,-29 -15,-39 -4,-42 M -24,-8 L -23,-2 M -19,-28 C -13,-37 -2,-40 9,-39"
            fill="none" stroke="${p.beardGrey}" stroke-width="2.5" stroke-linecap="round" opacity="0.74"/>

      <!-- Friendly forehead smile lines -->
      <path d="M -5,-31 Q 4,-33 14,-31 M -2,-26 Q 4,-27.5 12,-26"
            fill="none" stroke="${p.skinDark}" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>

      <!-- Full neatly-trimmed Salt-and-Pepper Beard & Moustache! -->
      <path d="M -25,0 C -23,4 -17,9.5 -10.5,10.5 C -4,7.5 8,7.5 15,10.5 C 21.5,9.5 26,5 27,0
               C 28,13 24,28 12,34 C 5.5,37 -3.5,37 -11,34 C -23,28 -27,14 -25,0 Z"
            fill="${p.beardDark}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <g stroke="${p.beardGrey}" stroke-width="2.2" stroke-linecap="round" opacity="0.9">
        <line x1="-19.5" y1="8" x2="-16.5" y2="22"/>
        <line x1="-13" y1="16" x2="-10.5" y2="29.5"/>
        <line x1="-5.5" y1="25" x2="-4.5" y2="34"/>
        <line x1="3" y1="26" x2="3" y2="35"/>
        <line x1="11" y1="23" x2="10" y2="32"/>
        <line x1="18.5" y1="12" x2="16.5" y2="25"/>
        <line x1="-8.5" y1="10.5" x2="-1" y2="9.5"/>
        <line x1="6.5" y1="9.5" x2="14" y2="10.5"/>
      </g>

      <!-- Expressive dark bushy eyebrows -->
      <path d="M -19.5,-15 Q -11,-20 -2,-15" fill="none" stroke="${p.hairDark}" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M 4.5,-15 Q 13,-20 21.5,-14" fill="none" stroke="${p.hairDark}" stroke-width="4.4" stroke-linecap="round"/>

      ${eyesSvg}

      <!-- Warm rounded nose -->
      <path d="M 2.5,-5 C 6.5,0 9.5,5.5 6.5,9 C 4,11 -1,10 -2,8"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

      ${mouthSvg}

      <!-- Signature Bold Black Rectangular Eyeglasses -->
      <g>
        <rect x="-22.5" y="-12.5" width="21" height="17.5" rx="4.2" fill="rgba(255,255,255,0.14)" stroke="${p.glasses}" stroke-width="3.7"/>
        <rect x="2.5" y="-12.5" width="21" height="17.5" rx="4.2" fill="rgba(255,255,255,0.14)" stroke="${p.glasses}" stroke-width="3.7"/>
        <path d="M -1.5,-6 Q 0.5,-8.5 2.5,-6" fill="none" stroke="${p.glasses}" stroke-width="3.5"/>
        <line x1="-28.5" y1="-5.5" x2="-22.5" y2="-6.5" stroke="${p.glasses}" stroke-width="3.7" stroke-linecap="round"/>
        <line x1="-18.5" y1="-9" x2="-15" y2="-5.5" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round" opacity="0.68"/>
        <line x1="6.5" y1="-9" x2="10" y2="-5.5" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round" opacity="0.68"/>
      </g>
    </g>
  `;
}

// Broader, cozier sand/beige pullover hoodie torso (with soft draped hood, drawstrings & kangaroo pocket!)
function renderHoodieTorso(p, tx, ty, lean = 0, drawSwing = 0) {
  return `
    <g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${lean.toFixed(1)})">
      <!-- Draped hoodie hood collar behind neck/shoulders -->
      <path d="M -32,-4 C -40,6 -33,19 -17,20 L 18,20 C 33,18 37,6 28,-4 C 17,-12 -17,-12 -32,-4 Z"
            fill="${p.hoodieDark}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Broader athletic-cozy beige hoodie silhouette tapering softly to ribbed hem -->
      <path d="M -34,8 C -39,28 -36,66 -30,96 L 30,96 C 36,66 39,28 33,8 C 23,-2 -23,-2 -34,8 Z"
            fill="${p.hoodie}" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- Sunlit shoulder & chest cel highlight -->
      <path d="M -22,12 C -26,34 -24,64 -18,86 L 2,86 C -5,60 -5,32 -2,12 Z"
            fill="${p.hoodieLight}" opacity="0.5"/>
      <!-- Ribbed hoodie hem -->
      <rect x="-31" y="88" width="62" height="10" rx="3.5" fill="${p.hoodieDark}" stroke="${OUTLINE}" stroke-width="2.4"/>
      <!-- Peek of white t-shirt + hoodie neck overlap -->
      <path d="M -12,3 Q 0,15 12,3" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.1"/>
      <path d="M -23,4 C -11,17 11,17 23,4" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Twin hanging hoodie drawstrings -->
      <path d="M -5.5,15 Q ${(-7.5 + drawSwing).toFixed(1)},33 ${(-6.5 + drawSwing * 1.4).toFixed(1)},49"
            fill="none" stroke="${OUTLINE}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M -5.5,15 Q ${(-7.5 + drawSwing).toFixed(1)},33 ${(-6.5 + drawSwing * 1.4).toFixed(1)},49"
            fill="none" stroke="${p.hoodieLight}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M 6.5,15 Q ${(8.5 + drawSwing).toFixed(1)},31 ${(7.5 + drawSwing * 1.4).toFixed(1)},47"
            fill="none" stroke="${OUTLINE}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M 6.5,15 Q ${(8.5 + drawSwing).toFixed(1)},31 ${(7.5 + drawSwing * 1.4).toFixed(1)},47"
            fill="none" stroke="${p.hoodieLight}" stroke-width="1.8" stroke-linecap="round"/>
      <!-- Front Kangaroo Pocket -->
      <path d="M -21,56 L 21,56 L 26,84 L -26,84 Z"
            fill="${p.hoodieDark}" opacity="0.42" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
    </g>
  `;
}

// Jeans hip/seat connector so seated & crouching poses never show a gap under the hoodie hem!
function renderJeansPelvis(p, cx, cy) {
  return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="27" ry="15" fill="${p.jeans}" stroke="${OUTLINE}" stroke-width="2.5"/>`;
}

// Articulated hoodie sleeve + ribbed wrist cuff + expressive cartoon hand
function renderArm(p, sx, sy, ex, ey, hx, hy, isFar = false, handStyle = 'normal') {
  const sleeve = isFar ? p.hoodieDark : p.hoodie;
  const cuffCol = p.hoodieDark;
  const skin = isFar ? p.skinDark : p.skin;
  // Cuff position right behind the hand
  const dx = hx - ex;
  const dy = hy - ey;
  const len = Math.max(1, Math.hypot(dx, dy));
  const cx = hx - (dx / len) * 9;
  const cy = hy - (dy / len) * 9;

  let handExtra = '';
  if (handStyle === 'thumbsup') {
    handExtra = `
      <ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="8.8" ry="7.6" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
      <path d="M ${(hx - 2).toFixed(1)},${(hy - 5).toFixed(1)} L ${(hx - 1).toFixed(1)},${(hy - 18).toFixed(1)} C ${(hx + 4.5).toFixed(1)},${(hy - 19).toFixed(1)} ${(hx + 6.5).toFixed(1)},${(hy - 11).toFixed(1)} ${(hx + 4).toFixed(1)},${(hy - 5).toFixed(1)} Z"
            fill="${skin}" stroke="${OUTLINE}" stroke-width="2.3" stroke-linejoin="round"/>
    `;
  } else if (handStyle === 'coffee') {
    handExtra = `
      <g transform="translate(${(hx + 8).toFixed(1)}, ${(hy - 4).toFixed(1)})">
        <path d="M 7,-4 C 13,-4 13,5 7,5" fill="none" stroke="${OUTLINE}" stroke-width="2.4"/>
        <rect x="-8" y="-9" width="16" height="19" rx="3" fill="#e05246" stroke="${OUTLINE}" stroke-width="2.4"/>
        <rect x="-7" y="-2" width="14" height="4" fill="#ffdf66"/>
        <ellipse cx="0" cy="-8.5" rx="6.5" ry="2.2" fill="#59321b" stroke="${OUTLINE}" stroke-width="1.5"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'card') {
    handExtra = `
      <g transform="translate(${(hx + 9).toFixed(1)}, ${(hy - 17).toFixed(1)}) rotate(10)">
        <rect x="-15" y="-22" width="30" height="42" rx="3.5" fill="#e6edf5" stroke="${OUTLINE}" stroke-width="2.3"/>
        <rect x="-11" y="-19" width="22" height="7" rx="1" fill="#ffffff" stroke="#c74343" stroke-width="1.4"/>
        <rect x="-11" y="-9" width="22" height="25" rx="1.5" fill="url(#kandyHolo)" stroke="${OUTLINE}" stroke-width="1.6"/>
        <path d="M -8,8 L 8,-6" stroke="#ffffff" stroke-width="3" opacity="0.65"/>
        <path d="M 15,-20 L 17,-26 L 19,-20 L 25,-18 L 19,-16 L 17,-10 L 15,-16 L 9,-18 Z" fill="#ffe14a" stroke="${OUTLINE}" stroke-width="1.3"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.6" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'sponge') {
    handExtra = `
      <circle cx="${(hx + 5).toFixed(1)}" cy="${(hy - 2).toFixed(1)}" r="8" fill="#ffdf48" stroke="${OUTLINE}" stroke-width="2"/>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'ball') {
    handExtra = `
      <circle cx="${(hx + 6).toFixed(1)}" cy="${(hy - 5).toFixed(1)}" r="8.8" fill="#d9f03d" stroke="${OUTLINE}" stroke-width="2.2"/>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else {
    handExtra = `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.4" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>`;
  }

  return `
    <g>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="21.5" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}"
            fill="none" stroke="${sleeve}" stroke-width="16" stroke-linecap="round"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="8.2" fill="${cuffCol}" stroke="${OUTLINE}" stroke-width="2.2"/>
      ${handExtra}
    </g>
  `;
}

// Articulated blue-jeans leg + casual trainer sneaker
function renderLeg(p, hx, hy, kx, ky, fx, fy, isFar = false) {
  const jeans = isFar ? p.jeansDark : p.jeans;
  const shoe = isFar ? p.shoeDark : p.shoe;
  return `
    <g>
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} Q ${kx.toFixed(1)},${ky.toFixed(1)} ${fx.toFixed(1)},${(fy - 10).toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="25" stroke-linecap="round"/>
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} Q ${kx.toFixed(1)},${ky.toFixed(1)} ${fx.toFixed(1)},${(fy - 10).toFixed(1)}"
            fill="none" stroke="${jeans}" stroke-width="19.5" stroke-linecap="round"/>
      <g transform="translate(${fx.toFixed(1)}, ${fy.toFixed(1)})">
        <path d="M -11,-11 C -12,-15 4,-16 15,-10 C 22,-6 22,0 17,2 L -11,2 C -14,2 -14,-6 -11,-11 Z"
              fill="${shoe}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M -11,-1 L 18,-1 C 20,-1 20,3 17,3 L -11,3 C -13,3 -13,-1 -11,-1 Z"
              fill="#f7f4ec" stroke="${OUTLINE}" stroke-width="2"/>
      </g>
    </g>
  `;
}

function renderKandySVG(pose = {}) {
  const prof = global.BiddyBoo.CAT_PROFILES.kandy;
  const p = prof.palette;
  const {
    posture = 'stand',
    mood = 'happy',
    phase = 0,
    facing = 1,
    blink = 0,
    speech = '',
    holding = '',
    width = 220,
    height = 334,
  } = pose;

  const flip = facing < 0 ? 'transform="translate(220, 0) scale(-1, 1)"' : '';
  const breath = Math.sin(phase * 1.4) * 1.8;
  let bodySvg = '';
  let speechY = 20;
  let speechX = 112;

  if (posture === 'walk' || posture === 'climb_stairs') {
    const isStairs = posture === 'climb_stairs';
    const spd = isStairs ? 1.15 : 1.0;
    const s = Math.sin(phase * spd);
    const c = Math.cos(phase * spd);
    const bob = Math.abs(c) * (isStairs ? 7.5 : 5.5);
    const strideX = isStairs ? 20 : 28;
    const liftA = Math.max(0, c) * (isStairs ? 24 : 13);
    const liftB = Math.max(0, -c) * (isStairs ? 24 : 13);

    const hipY = 198 - bob;
    const torsoY = 104 - bob;
    const headY = 74 - bob;
    const lean = isStairs ? 8 : 4;

    const footAx = 110 + s * strideX;
    const footAy = 295 - liftA;
    const kneeAx = 110 + s * (strideX * 0.55) + (isStairs ? 14 : 6);
    const kneeAy = 244 - liftA * 0.65;

    const footBx = 110 - s * strideX;
    const footBy = 295 - liftB;
    const kneeBx = 110 - s * (strideX * 0.55) + (isStairs ? 14 : 6);
    const kneeBy = 244 - liftB * 0.65;

    const armSwing = s * 22;
    const farArm = renderArm(p, 130, torsoY + 18, 136 - armSwing * 0.5, torsoY + 52, 134 - armSwing, torsoY + 78, true);
    const nearArm = renderArm(p, 88, torsoY + 18, 84 + armSwing * 0.5, torsoY + 52, 88 + armSwing, torsoY + 78, false, holding);

    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${farArm}
      ${renderJeansPelvis(p, 110, hipY)}
      ${renderLeg(p, 120, hipY, kneeBx, kneeBy, footBx, footBy, true)}
      ${renderLeg(p, 100, hipY, kneeAx, kneeAy, footAx, footAy, false)}
      ${renderHoodieTorso(p, 110, torsoY, lean, -s * 4)}
      ${renderKandyHead(p, { cx: 114, cy: headY, tilt: lean * 0.35 + s * 2, mood, blink })}
      ${nearArm}
    `;
    speechY = headY - 56;
  } else if (posture === 'coffee') {
    const sip = Math.sin(phase * 1.8);
    const liftMug = Math.max(0, sip) * 18;
    const steamY = (phase * 14) % 24;
    const headY = 76 + breath * 0.5;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="38" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130, 124, 148, 148 - liftMug * 0.4, 156, 134 - liftMug, true, 'coffee')}
      <g fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.8">
        <path d="M 162,${(112 - liftMug - steamY * 0.5).toFixed(1)} Q 167,${(104 - liftMug - steamY * 0.5).toFixed(1)} 162,${(96 - liftMug - steamY * 0.5).toFixed(1)}"/>
        <path d="M 169,${(116 - liftMug - steamY * 0.35).toFixed(1)} Q 174,${(108 - liftMug - steamY * 0.35).toFixed(1)} 169,${(100 - liftMug - steamY * 0.35).toFixed(1)}"/>
      </g>
      ${renderJeansPelvis(p, 110, 198)}
      ${renderLeg(p, 120, 198, 122, 246, 124, 295, true)}
      ${renderLeg(p, 98, 198, 96, 246, 96, 295, false)}
      ${renderHoodieTorso(p, 110, 106 + breath * 0.4, 3, 1)}
      ${renderKandyHead(p, { cx: 113, cy: headY, tilt: 2 - liftMug * 0.2, mood: 'happy', blink })}
      ${renderArm(p, 88, 124, 92, 158, 116, 174, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'wash_dishes') {
    const scrub = Math.sin(phase * 6.5);
    const bub1 = (phase * 22) % 34;
    const bub2 = ((phase * 22) + 17) % 34;
    const headY = 80 + breath * 0.5;
    bodySvg = `
      <ellipse cx="108" cy="297" rx="40" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130, 126, 150, 150, 166 + scrub * 8, 158 + Math.cos(phase * 6.5) * 4, true, 'sponge')}
      ${renderJeansPelvis(p, 108, 198)}
      ${renderLeg(p, 120, 198, 122, 246, 124, 295, true)}
      ${renderLeg(p, 96, 198, 94, 246, 94, 295, false)}
      ${renderHoodieTorso(p, 108, 108 + breath * 0.4, 8, 2)}
      ${renderKandyHead(p, { cx: 116, cy: headY, tilt: 9, mood: 'happy', blink, lookY: 0.7 })}
      ${renderArm(p, 90, 126, 118, 158, 152 - scrub * 6, 162, false)}
      <g stroke="#5bb7e8" stroke-width="1.8" fill="rgba(220,248,255,0.75)">
        <circle cx="${(170 + scrub * 4).toFixed(1)}" cy="${(142 - bub1).toFixed(1)}" r="5.5"/>
        <circle cx="${(182 - scrub * 3).toFixed(1)}" cy="${(146 - bub2).toFixed(1)}" r="4.2"/>
        <circle cx="${(158 + scrub * 2).toFixed(1)}" cy="${(138 - ((bub1 + 11) % 30)).toFixed(1)}" r="3.4"/>
      </g>
    `;
    speechY = headY - 56;
  } else if (posture === 'sit_pc') {
    const typeA = Math.sin(phase * 11) * 5;
    const typeB = Math.cos(phase * 11) * 5;
    const headY = 104 + breath * 0.4;
    bodySvg = `
      ${renderArm(p, 126, 150, 148, 174, 172, 168 + typeA, true)}
      ${renderJeansPelvis(p, 104, 218)}
      ${renderLeg(p, 114, 218, 150, 224, 146, 286, true)}
      ${renderLeg(p, 96, 220, 134, 228, 130, 288, false)}
      ${renderHoodieTorso(p, 102, 132 + breath * 0.3, 8, 2)}
      ${renderKandyHead(p, { cx: 110, cy: headY, tilt: 6, mood: 'focus', blink, lookY: 0.25 })}
      ${renderArm(p, 88, 150, 120, 178, 158, 172 + typeB, false)}
    `;
    speechY = headY - 56;
    speechX = 110;
  } else if (posture === 'sit_tv') {
    const sip = Math.sin(phase * 1.1) > 0.7 ? 12 : 0;
    const headY = 106 + breath * 0.5;
    bodySvg = `
      ${renderArm(p, 126, 152, 148, 178, 158, 166 - sip, true, 'coffee')}
      ${renderJeansPelvis(p, 104, 220)}
      ${renderLeg(p, 114, 220, 150, 228, 146, 288, true)}
      ${renderLeg(p, 96, 222, 134, 232, 128, 290, false)}
      ${renderHoodieTorso(p, 100, 134 + breath * 0.4, -7, -2)}
      ${renderKandyHead(p, { cx: 99, cy: headY, tilt: -4, mood: 'happy', blink })}
      ${renderArm(p, 80, 154, 94, 192, 118, 194, false)}
    `;
    speechY = headY - 56;
    speechX = 102;
  } else if (posture === 'pet_pet') {
    const stroke = Math.sin(phase * 5.2) * 11;
    const headY = 124 + breath * 0.5;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="44" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 128, 168, 152, 204, 172 + stroke, 226 + Math.abs(stroke) * 0.2, true)}
      ${renderJeansPelvis(p, 98, 228)}
      ${renderLeg(p, 110, 228, 138, 250, 124, 295, true)}
      ${renderLeg(p, 92, 232, 118, 254, 90, 295, false)}
      ${renderHoodieTorso(p, 102, 148 + breath * 0.4, 22, 5)}
      ${renderKandyHead(p, { cx: 120, cy: headY, tilt: 16, mood: 'fond', blink, lookY: 1.0 })}
      ${renderArm(p, 90, 170, 116, 210, 148 - stroke * 0.5, 228, false)}
    `;
    speechY = headY - 56;
    speechX = 122;
  } else if (posture === 'play_ball') {
    const toss = Math.sin(phase * 6.5);
    const armLift = Math.max(-0.5, toss) * 32;
    const headY = 76 - Math.abs(toss) * 4;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="42" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130, 124, 158, 138 - armLift * 0.6, 178, 122 - armLift, true, toss < 0.35 ? 'ball' : 'normal')}
      ${renderJeansPelvis(p, 110, 198)}
      ${renderLeg(p, 120, 198, 134, 244, 140, 295, true)}
      ${renderLeg(p, 98, 198, 90, 246, 84, 295, false)}
      ${renderHoodieTorso(p, 110, 106, 9, toss * 3)}
      ${renderKandyHead(p, { cx: 116, cy: headY, tilt: 5, mood: 'laugh', blink })}
      ${renderArm(p, 86, 124, 68, 152, 60, 134, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'open_door') {
    const headY = 76 + breath * 0.4;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130, 124, 158, 138, 180, 144, true)}
      ${renderJeansPelvis(p, 110, 198)}
      ${renderLeg(p, 120, 198, 126, 246, 128, 295, true)}
      ${renderLeg(p, 98, 198, 94, 246, 92, 295, false)}
      ${renderHoodieTorso(p, 110, 106 + breath * 0.4, 7, 2)}
      ${renderKandyHead(p, { cx: 115, cy: headY, tilt: 7, mood: 'fond', blink, lookY: 0.6 })}
      ${renderArm(p, 86, 124, 78, 160, 102, 170, false, 'thumbsup')}
    `;
    speechY = headY - 56;
  } else {
    const headY = 76 + breath * 0.5;
    const leftHand = holding === 'card' ? 'card' : (holding === 'coffee' ? 'coffee' : 'normal');
    const rightHand = holding === 'thumbsup' || holding === 'card' ? 'thumbsup' : 'normal';
    const farArm = leftHand === 'card'
      ? renderArm(p, 130, 124, 158, 134, 170, 102, true, 'card')
      : (leftHand === 'coffee'
        ? renderArm(p, 130, 124, 148, 154, 158, 144, true, 'coffee')
        : renderArm(p, 130, 124, 140, 158, 136, 188, true));
    const nearArm = rightHand === 'thumbsup'
      ? renderArm(p, 88, 124, 68, 156, 86, 138, false, 'thumbsup')
      : renderArm(p, 88, 124, 78, 160, 84, 188, false);

    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${farArm}
      ${renderJeansPelvis(p, 110, 198)}
      ${renderLeg(p, 120, 198, 122, 246, 124, 295, true)}
      ${renderLeg(p, 98, 198, 96, 246, 96, 295, false)}
      ${renderHoodieTorso(p, 110, 106 + breath * 0.5, 0, Math.sin(phase) * 1.2)}
      ${renderKandyHead(p, { cx: 112, cy: headY, tilt: Math.sin(phase * 0.8) * 1.5, mood, blink })}
      ${nearArm}
    `;
    speechY = headY - 56;
  }

  const speechSvg = renderKandySpeech(speech, speechX, speechY, facing);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 220 334" width="${width}" height="${height}" style="overflow:visible;">
      <defs>
        <linearGradient id="kandyHolo" x1="0" y1="0" x2="1" y2="1">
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
global.BiddyBoo.renderKandySVG = renderKandySVG;
})(window);
