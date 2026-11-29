// Articulated 2D Cel-Cartoon Adult Avatar Renderer for GAVIN (59 yrs old, Kandy's Best Friend — www.biddyboo.co.uk V1.12)
// Styled from Gavin's photo (slimmer build!) in matching Clean 90s Saturday-Morning Cel style:
//   - Slimmer lean build, short swept sandy-brown hair with natural salt-and-pepper temples
//   - ALWAYS wearing cool dark wraparound sunglasses (never takes them off — even indoors & crawling home!)
//   - Classic striped short-sleeved button-down shirt (cream with coral-red, slate-blue & ochre stripes) & blue jeans
//   - Expressive animated postures: stand, walk, party_drink_smoke, drunk_sway, drunk_crawl

(function (global) {

const OUTLINE = global.BiddyBoo.OUTLINE || '#2b1e15';

const GAVIN_PALETTE = {
  skin: '#f0bfa4',
  skinLight: '#ffd8c2',
  skinDark: '#cf977a',
  blush: '#ee888c',
  hair: '#8f7254',
  hairLight: '#b39574',
  hairGrey: '#b9bec4',
  shades: '#161922',
  shadesLens: '#222836',
  shirt: '#f4efe3',
  shirtDark: '#dcd4c2',
  stripeRed: '#cc5b4e',
  stripeBlue: '#4f7a9e',
  stripeGold: '#d4a644',
  jeans: '#416991',
  jeansDark: '#2c4c6e',
  shoe: '#2f323b',
  shoeDark: '#1c1e24',
};

function renderGavinSpeech(text, cx, cy, facing) {
  if (!text) return '';
  const padX = 14;
  const estW = Math.max(62, text.length * 9.0 + padX * 2);
  const h = 34;
  const x = cx - estW / 2;
  const y = cy - h;
  const fill = text.includes('DISCO') || text.includes('TUNES') || text.includes('🎵') || text.includes('🎶')
    ? '#f3e3ff'
    : (text.includes('hic') || text.includes('Crawling') || text.includes('😵') ? '#ffe8d6' : '#fff5c4');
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

// Orbiting cartoon dizzy stars when Gavin gets hilariously drunk!
function renderDizzyStars(cx, cy, phase = 0) {
  const a1 = phase * 3.8;
  const a2 = a1 + 2.1;
  const a3 = a1 + 4.2;
  const starAt = (a, col) => {
    const sx = cx + Math.cos(a) * 28;
    const sy = cy + Math.sin(a) * 8;
    return `<path d="M ${sx.toFixed(1)},${(sy - 5).toFixed(1)} L ${(sx + 1.8).toFixed(1)},${(sy - 1.5).toFixed(1)} L ${(sx + 5.5).toFixed(1)},${sy.toFixed(1)} L ${(sx + 1.8).toFixed(1)},${(sy + 1.5).toFixed(1)} L ${sx.toFixed(1)},${(sy + 5).toFixed(1)} L ${(sx - 1.8).toFixed(1)},${(sy + 1.5).toFixed(1)} L ${(sx - 5.5).toFixed(1)},${sy.toFixed(1)} L ${(sx - 1.8).toFixed(1)},${(sy - 1.5).toFixed(1)} Z"
                  fill="${col}" stroke="${OUTLINE}" stroke-width="1.2"/>`;
  };
  return `
    <g>
      <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="28" ry="8" fill="none" stroke="#ffd84d" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.8"/>
      ${starAt(a1, '#ffe14a')}
      ${starAt(a2, '#ff7ec4')}
      ${starAt(a3, '#5ae8ff')}
    </g>
  `;
}

// Gavin's friendly 59-year-old laughing cartoon head — ALWAYS rocking cool dark sunglasses!
function renderGavinHead(opts) {
  const { cx, cy, tilt = 0, mood = 'laugh', drunk = false, phase = 0 } = opts;
  const p = GAVIN_PALETTE;
  const shadesTilt = drunk ? Math.sin(phase * 3.2) * 6 + 5 : 0;

  const mouthSvg = drunk
    ? `
      <path d="M -8,14 Q -2,20 4,13 Q 10,20 15,14" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="13" cy="18.5" r="3.4" fill="#d96b78" stroke="${OUTLINE}" stroke-width="1.5"/>
    `
    : (mood === 'laugh' || mood === 'happy'
      ? `
        <path d="M -11,11 Q 3,15.5 16,11 C 15,21 9,25.5 3,25.5 C -4,25.5 -11,20.5 -11,11 Z"
              fill="#7d2530" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M -9.2,12 Q 3,15.2 14.4,12 L 13.2,16.2 Q 3,18.0 -8.0,16.2 Z" fill="#ffffff"/>
      `
      : `<path d="M -8,14 Q 3,20 13,14" fill="none" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round"/>`);

  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Lean neck -->
      <rect x="-9" y="23" width="18" height="16" rx="5" fill="${p.skinDark}" stroke="${OUTLINE}" stroke-width="2.4"/>

      <!-- Left ear -->
      <ellipse cx="-25" cy="3" rx="6" ry="8.5" fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.4"/>

      <!-- Slim clean-shaven masculine jawline & cheerful cheeks -->
      <path d="M -25,-10 C -26,-32 -14,-43 2,-43 C 18,-43 27,-31 27,-10 C 27,13 18,32 3,33 C -13,32 -24,15 -25,-10 Z"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
      <!-- Warm sunlit forehead & cheeky rosy blush (brighter when tipsy!) -->
      <ellipse cx="4" cy="-28" rx="12" ry="5.5" fill="${p.skinLight}" opacity="0.5"/>
      <ellipse cx="-14" cy="7.5" rx="6.8" ry="4.2" fill="${p.blush}" opacity="${drunk ? '0.82' : '0.45'}"/>
      <ellipse cx="18.5" cy="7.5" rx="6.5" ry="4.1" fill="${p.blush}" opacity="${drunk ? '0.82' : '0.42'}"/>

      <!-- Short swept sandy-brown & silver salt-and-pepper hair (59yo look from photo!) -->
      <path d="M -26,-8 C -29,-28 -18,-47 4,-47 C 21,-47 30,-35 28,-18
               C 22,-27 12,-33 -2,-30 C -14,-28 -20,-20 -22,-6 Z"
            fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Swept top tuft & subtle silver temple streaks -->
      <path d="M -14,-35 C -2,-43 13,-42 22,-32" fill="none" stroke="${p.hairLight}" stroke-width="3.6" stroke-linecap="round" opacity="0.78"/>
      <path d="M -23,-14 L -18,-22 M -21,-8 L -17,-14" stroke="${p.hairGrey}" stroke-width="2.6" stroke-linecap="round"/>

      <!-- SIGNATURE ALWAYS-ON COOL DARK SUNGLASSES!! -->
      <g transform="translate(2, -4) rotate(${shadesTilt.toFixed(1)})">
        <!-- Temple arm going back over ear -->
        <line x1="-26" y1="-2" x2="-15" y2="-2" stroke="${p.shades}" stroke-width="4.2" stroke-linecap="round"/>
        <!-- Sleek dark wraparound bridge & twin dark lenses -->
        <rect x="-18" y="-11" width="20" height="16" rx="5.5" fill="${p.shadesLens}" stroke="${p.shades}" stroke-width="3.2"/>
        <rect x="6" y="-11" width="20" height="16" rx="5.5" fill="${p.shadesLens}" stroke="${p.shades}" stroke-width="3.2"/>
        <path d="M 1,-4 Q 4,-7 7,-4" fill="none" stroke="${p.shades}" stroke-width="3.6" stroke-linecap="round"/>
        <!-- Cool crisp diagonal lens reflection sheen! -->
        <path d="M -14,-6 L -8,-1 M -11,-8 L -5,-3" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" opacity="0.58"/>
        <path d="M 10,-6 L 16,-1 M 13,-8 L 19,-3" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" opacity="0.58"/>
      </g>

      <!-- Nose -->
      <path d="M 4,-1 C 8,2.5 9.5,5.5 6.8,7.8 C 4.8,9.2 1.2,8.4 0.5,6.8"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>

      ${mouthSvg}
    </g>
  `;
}

// Slimmer short-sleeved striped button-down shirt (inspired directly by Gavin's photo!)
function renderGavinShirtTorso(tx, ty, lean = 0) {
  const p = GAVIN_PALETTE;
  const clipId = `gavinShirt_${Math.round(tx)}_${Math.round(ty)}`;
  const shirtPath = `M -23,4 C -26,28 -25,60 -21,88 L 21,88 C 25,60 26,28 23,4 C 14,-3 -14,-3 -23,4 Z`;

  return `
    <g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${lean.toFixed(1)})">
      <defs><clipPath id="${clipId}"><path d="${shirtPath}"/></clipPath></defs>
      <path d="${shirtPath}" fill="${p.shirt}"/>
      <!-- Classic vertical pinstripes (coral-red, slate-blue, mustard-gold from his photo!) -->
      <g clip-path="url(#${clipId})">
        <line x1="-18" y1="-4" x2="-18" y2="92" stroke="${p.stripeBlue}" stroke-width="2.4" opacity="0.82"/>
        <line x1="-11" y1="-4" x2="-11" y2="92" stroke="${p.stripeRed}" stroke-width="2.1" opacity="0.78"/>
        <line x1="-4" y1="-4" x2="-4" y2="92" stroke="${p.stripeGold}" stroke-width="2.0" opacity="0.75"/>
        <line x1="6" y1="-4" x2="6" y2="92" stroke="${p.stripeBlue}" stroke-width="2.4" opacity="0.82"/>
        <line x1="13" y1="-4" x2="13" y2="92" stroke="${p.stripeRed}" stroke-width="2.1" opacity="0.78"/>
        <line x1="19" y1="-4" x2="19" y2="92" stroke="${p.stripeGold}" stroke-width="2.0" opacity="0.75"/>
        <!-- Subtle cel side shadow -->
        <path d="M 14,0 L 26,0 L 24,90 L 13,90 Z" fill="${p.shirtDark}" opacity="0.38"/>
      </g>
      <path d="${shirtPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
      <!-- Open casual shirt collar & center button placket -->
      <polygon points="-13,1 -3,16 2,12 -6,-1" fill="${p.shirt}" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
      <polygon points="13,1 3,16 -1,12 7,-1" fill="${p.shirt}" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
      <line x1="1" y1="15" x2="1" y2="86" stroke="${OUTLINE}" stroke-width="1.8" opacity="0.65"/>
      <circle cx="1" cy="30" r="1.6" fill="${OUTLINE}"/>
      <circle cx="1" cy="50" r="1.6" fill="${OUTLINE}"/>
      <circle cx="1" cy="70" r="1.6" fill="${OUTLINE}"/>
    </g>
  `;
}

// Short-sleeved shirt arm + optional frothy British pint glass OR lit cigarette!
function renderGavinArm(sx, sy, ex, ey, hx, hy, isFar = false, handStyle = 'normal', slosh = 0) {
  const p = GAVIN_PALETTE;
  const skin = isFar ? p.skinDark : p.skin;
  const sleeve = isFar ? p.shirtDark : p.shirt;
  const mx = sx + (ex - sx) * 0.65;
  const my = sy + (ey - sy) * 0.65;

  let handExtra = '';
  if (handStyle === 'pint') {
    // Classic British frothy amber pint glass!
    handExtra = `
      <g transform="translate(${(hx + 7).toFixed(1)}, ${(hy - 10).toFixed(1)}) rotate(${slosh.toFixed(1)})">
        <polygon points="-8,-14 9,-14 6,13 -5,13" fill="#d9822b" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
        <!-- Creamy frothy beer head -->
        <path d="M -8.5,-13 C -9,-19 -2,-20 0,-18 C 3,-21 10,-19 9.5,-13 Z" fill="#fffaf0" stroke="${OUTLINE}" stroke-width="1.8"/>
        <!-- Glossy glass shine -->
        <line x1="-4" y1="-9" x2="-2.5" y2="9" stroke="#ffe49e" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.8" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
    `;
  } else if (handStyle === 'cigarette') {
    handExtra = `
      <g transform="translate(${(hx + 4).toFixed(1)}, ${(hy - 3).toFixed(1)}) rotate(-20)">
        <rect x="0" y="-2.2" width="5.5" height="4.4" rx="1" fill="#e09a4a" stroke="${OUTLINE}" stroke-width="1.4"/>
        <rect x="5" y="-2.2" width="14" height="4.4" rx="1" fill="#faf7f0" stroke="${OUTLINE}" stroke-width="1.4"/>
        <rect x="17.5" y="-2.1" width="3.5" height="4.2" rx="1" fill="#ff5c2b" stroke="${OUTLINE}" stroke-width="1.2"/>
        <circle cx="20" cy="0" r="3.6" fill="#ff9e3d" opacity="0.48"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.8" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>
    `;
  } else {
    handExtra = `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.8" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.2"/>`;
  }

  return `
    <g>
      <!-- Bare lean forearm -->
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="16.5" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}"
            fill="none" stroke="${skin}" stroke-width="11.8" stroke-linecap="round"/>
      <!-- Short striped shirt sleeve -->
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} L ${mx.toFixed(1)},${my.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="19.5" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} L ${mx.toFixed(1)},${my.toFixed(1)}"
            fill="none" stroke="${sleeve}" stroke-width="14.5" stroke-linecap="round"/>
      ${handExtra}
    </g>
  `;
}

// Slim blue jeans leg + casual trainer
function renderGavinLeg(hx, hy, kx, ky, fx, fy, isFar = false, footAngle = 0) {
  const p = GAVIN_PALETTE;
  const jeans = isFar ? p.jeansDark : p.jeans;
  const shoe = isFar ? p.shoeDark : p.shoe;
  return `
    <g>
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} Q ${kx.toFixed(1)},${ky.toFixed(1)} ${fx.toFixed(1)},${(fy - 9).toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="21.5" stroke-linecap="round"/>
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} Q ${kx.toFixed(1)},${ky.toFixed(1)} ${fx.toFixed(1)},${(fy - 9).toFixed(1)}"
            fill="none" stroke="${jeans}" stroke-width="16.2" stroke-linecap="round"/>
      <g transform="translate(${fx.toFixed(1)}, ${fy.toFixed(1)}) rotate(${footAngle.toFixed(1)})">
        <path d="M -10,-10 C -11,-14 3,-15 14,-9 C 20,-5 20,0 15,2 L -10,2 C -13,2 -13,-5 -10,-10 Z"
              fill="${shoe}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M -10,-1 L 16,-1 C 18,-1 18,3 15,3 L -10,3 C -12,3 -12,-1 -10,-1 Z"
              fill="#f4f0e8" stroke="${OUTLINE}" stroke-width="1.8"/>
      </g>
    </g>
  `;
}

function renderGavinSVG(pose = {}) {
  const {
    posture = 'stand', // 'stand' | 'walk' | 'party_drink_smoke' | 'drunk_sway' | 'drunk_crawl'
    mood = 'laugh',
    phase = 0,
    facing = 1,
    speech = '',
    holding = '',      // '' | 'pint'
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
    const stride = 25;
    const liftA = Math.max(0, c) * 14;
    const liftB = Math.max(0, -c) * 14;
    const torsoY = 108 - bob;
    const headY = 74 - bob;
    const hipY = 198 - bob;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="38" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${renderGavinArm(124, torsoY + 14, 134 - s * 10, torsoY + 46, 132 - s * 22, torsoY + 72, true, holding === 'pint' ? 'pint' : 'normal')}
      <ellipse cx="110" cy="${hipY.toFixed(1)}" rx="23" ry="12" fill="${GAVIN_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.4"/>
      ${renderGavinLeg(118, hipY, 112 - s * 13 + 4, 246 - liftB * 0.5, 110 - s * stride, 294 - liftB, true)}
      ${renderGavinLeg(100, hipY, 110 + s * 13 + 4, 246 - liftA * 0.5, 110 + s * stride, 294 - liftA, false)}
      ${renderGavinShirtTorso(110, torsoY, 4)}
      ${renderGavinHead({ cx: 112, cy: headY, tilt: 2 + s * 2, mood: 'laugh' })}
      ${renderGavinArm(92, torsoY + 14, 86 + s * 10, torsoY + 46, 90 + s * 22, torsoY + 72, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'party_drink_smoke' || posture === 'party_watch_drink') {
    // V1.23: Gavin LOVES the music but CAN'T dance!
    // Stands chilled & planted (shades on!), gentle head-nod & subtle toe-tap while watching Kandy & the cats dance,
    // casually sipping his frothy pint & puffing his cigarette with rising smoke wisps!
    const nod = Math.sin(phase * 3.1) * 3.2;
    const pintLift = Math.sin(phase * 1.6) * 6.5;
    const puff = Math.max(0, Math.sin(phase * 1.5 - 0.8));
    const toeTap = Math.max(0, Math.sin(phase * 3.8)) * 5.5;
    const torsoY = 109 + breath * 0.4;
    const headY = 75 + breath * 0.4;
    const cigHx = 74 + puff * 18;
    const cigHy = torsoY + 26 - puff * 26;
    const smokeOff = (phase * 15) % 26;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="39" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      <!-- Far arm calmly holding frothy pint glass (gentle celebratory sip/toast while watching!) -->
      ${renderGavinArm(124, torsoY + 14, 154, torsoY + 24 - pintLift * 0.4, 170, torsoY + 4 - pintLift, true, 'pint', -4 + pintLift * 0.8)}
      <ellipse cx="110" cy="199" rx="23" ry="12" fill="${GAVIN_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.4"/>
      <!-- Grounded, planted non-dancer legs (zero jumping — just a relaxed subtle foot-tap to the music!) -->
      ${renderGavinLeg(118, 199, 124, 247, 128, 294, true, -toeTap)}
      ${renderGavinLeg(100, 199, 95, 247, 90, 294, false, 0)}
      <!-- Cool relaxed lean-back striped shirt torso -->
      ${renderGavinShirtTorso(108, torsoY, -5.0)}
      <!-- Amused nodding head with dark shades STILL ON watching Kandy & cats boogie! -->
      ${renderGavinHead({ cx: 109, cy: headY, tilt: -3.5 + nod, mood: 'laugh' })}
      <!-- Near arm casually puffing cigarette -->
      ${renderGavinArm(90, torsoY + 14, 72, torsoY + 42 - puff * 8, cigHx, cigHy, false, 'cigarette')}
      <!-- Curling cartoon smoke wisps rising cleanly from cigarette -->
      <g fill="none" stroke="#dde3eb" stroke-width="2.4" stroke-linecap="round" opacity="0.82">
        <path d="M ${(cigHx + 22).toFixed(1)},${(cigHy - 10 - smokeOff * 0.65).toFixed(1)}
                 Q ${(cigHx + 29).toFixed(1)},${(cigHy - 20 - smokeOff * 0.65).toFixed(1)}
                   ${(cigHx + 21).toFixed(1)},${(cigHy - 31 - smokeOff * 0.65).toFixed(1)}"/>
        <path d="M ${(cigHx + 26).toFixed(1)},${(cigHy - 18 - ((smokeOff + 13) % 26) * 0.55).toFixed(1)}
                 Q ${(cigHx + 32).toFixed(1)},${(cigHy - 26 - ((smokeOff + 13) % 26) * 0.55).toFixed(1)}
                   ${(cigHx + 25).toFixed(1)},${(cigHy - 35 - ((smokeOff + 13) % 26) * 0.55).toFixed(1)}" opacity="0.58"/>
      </g>
    `;
    speechY = headY - 56;
  } else if (posture === 'drunk_sway') {
    // Hilariously tipsy after too many pints & disco dancing — woozy sway, tilted shades & orbiting stars!!
    const wobble = Math.sin(phase * 2.5);
    const lean = wobble * 14;
    const torsoY = 112 + Math.abs(wobble) * 5;
    const headY = 78 + Math.abs(wobble) * 5;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="42" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${renderGavinArm(124 + lean * 0.4, torsoY + 16, 158, torsoY + 26 + wobble * 12, 174, torsoY + 12 + wobble * 16, true, 'pint', wobble * 24)}
      <ellipse cx="${(110 + lean * 0.3).toFixed(1)}" cy="200" rx="23" ry="12" fill="${GAVIN_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.4"/>
      ${renderGavinLeg(118 + lean * 0.2, 200, 128, 248, 134, 294, true)}
      ${renderGavinLeg(100 + lean * 0.2, 200, 90, 248, 84, 294, false)}
      ${renderGavinShirtTorso(110 + lean * 0.45, torsoY, lean)}
      ${renderGavinHead({ cx: 112 + lean * 0.8, cy: headY, tilt: lean * 1.2, mood: 'laugh', drunk: true, phase })}
      ${renderDizzyStars(112 + lean * 0.9, headY - 46, phase)}
      ${renderGavinArm(92 + lean * 0.4, torsoY + 16, 64, torsoY + 34 - wobble * 10, 48, torsoY + 24 - wobble * 14, false, 'cigarette')}
    `;
    speechY = headY - 68;
  } else if (posture === 'drunk_crawl') {
    // COMEDY GOLD: Drunk Gavin crawling on hands & knees all the way to the KANDY Front Door (shades still on!)!!
    const s = Math.sin(phase * 1.35);
    const c = Math.cos(phase * 1.35);
    const bob = Math.abs(s) * 4.5;
    const handA = 158 + s * 18;
    const handB = 148 - s * 18;
    const kneeA = 74 - s * 16;
    const kneeB = 84 + s * 16;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="74" ry="8.5" fill="${OUTLINE}" opacity="0.22"/>
      <!-- Far crawling arm reaching forward onto floor -->
      ${renderGavinArm(142, 232 - bob, 154, 260, handB, 292 - Math.max(0, -c) * 9, true)}
      <!-- Far crawling jeans leg & trailing trainer -->
      ${renderGavinLeg(70, 234 - bob, kneeB, 286 - Math.max(0, c) * 8, kneeB - 38, 288, true, -78)}
      <!-- Horizontal crawling striped shirt torso! -->
      <g transform="translate(108, ${(228 - bob).toFixed(1)}) rotate(76)">
        ${renderGavinShirtTorso(0, -44, 0)}
      </g>
      <!-- Near crawling jeans leg & knee on floor -->
      <ellipse cx="66" cy="${(234 - bob).toFixed(1)}" rx="18" ry="15" fill="${GAVIN_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.4"/>
      ${renderGavinLeg(64, 238 - bob, kneeA, 288 - Math.max(0, -c) * 8, kneeA - 40, 290, false, -82)}
      <!-- Near crawling arm & hand planted on floor -->
      ${renderGavinArm(136, 234 - bob, 148, 264, handA, 293 - Math.max(0, c) * 9, false)}
      <!-- Dizzy head looking ahead with dark sunglasses STILL ON & orbiting stars! -->
      ${renderGavinHead({ cx: 168, cy: 204 - bob, tilt: 14 + s * 5, mood: 'laugh', drunk: true, phase })}
      ${renderDizzyStars(168, 158 - bob, phase)}
    `;
    speechX = 156;
    speechY = 140 - bob;
  } else {
    // DEFAULT 'stand': Cool best-mate stance with dark shades & optional pint glass!
    const torsoY = 108 + breath * 0.4;
    const headY = 74 + breath * 0.4;
    const farArm = holding === 'pint'
      ? renderGavinArm(124, torsoY + 14, 154, torsoY + 26, 170, torsoY + 6, true, 'pint', 0)
      : renderGavinArm(124, torsoY + 14, 136, torsoY + 48, 132, torsoY + 78, true);

    bodySvg = `
      <ellipse cx="110" cy="297" rx="38" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${farArm}
      <ellipse cx="110" cy="198" rx="23" ry="12" fill="${GAVIN_PALETTE.jeans}" stroke="${OUTLINE}" stroke-width="2.4"/>
      ${renderGavinLeg(118, 198, 122, 246, 124, 294, true)}
      ${renderGavinLeg(100, 198, 98, 246, 96, 294, false)}
      ${renderGavinShirtTorso(110, torsoY, 0)}
      ${renderGavinHead({ cx: 112, cy: headY, tilt: Math.sin(phase * 0.85) * 1.8, mood })}
      ${renderGavinArm(92, torsoY + 14, 82, torsoY + 48, 86, torsoY + 78, false)}
    `;
    speechY = headY - 56;
  }

  const speechSvg = renderGavinSpeech(speech, speechX, speechY, facing);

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
global.BiddyBoo.renderGavinSVG = renderGavinSVG;
})(window);
