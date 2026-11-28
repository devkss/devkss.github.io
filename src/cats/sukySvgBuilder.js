// Articulated 2D Saturday-Morning Cel-Cartoon Rig for Suky (Kandy's 60-Year-Old Sister!)
// Modeled from Suky's portraits in Clean 90s Cel style:
// Sleek shoulder-length jet-black hair with side-swept fringe, warm golden-olive complexion,
// expressive dark eyes, berry-rose smile, gold hoop earrings, crimson bindi, gold bangles,
// and a vibrant colourful pink Indian silk sari with shimmering gold zari borders & draped pallu!

(function (global) {
const { OUTLINE } = global.BiddyBoo;

const SUKY_PALETTE = {
  skin: '#d99b6c',        // warm golden-olive sibling complexion matching portraits
  skinLight: '#ebb489',   // warm sunlit highlight
  skinDark: '#bd7c4e',    // cel shadow
  hair: '#1d1614',        // sleek glossy jet-black / deep espresso hair
  hairLight: '#463732',   // silky sheen highlight
  hairDark: '#100c0b',    // deepest hair underside
  lip: '#a84457',         // warm berry-rose lipstick from portraits
  sari: '#e83e8c',        // vibrant colourful hot-pink / magenta Indian silk sari!
  sariLight: '#ff77b7',   // bright sunlit pink silk highlight
  sariDark: '#b21f64',    // rich magenta fold shadow
  choli: '#d62e7c',       // matching fitted magenta sari blouse
  choliDark: '#9e1957',   // far sleeve shadow
  gold: '#f4c542',        // shimmering gold zari brocade border, hoops & bangles
  goldDark: '#c88c1e',    // rich antique gold shade
  accentTeal: '#1ec4b6',  // colourful Indian zari motif accent
  accentOrange: '#ff8a2b',// vibrant marigold motif accent
  bindi: '#d81b4a',       // classic sparkling crimson bindi
  wine: '#8e1635',        // rich ruby red wine
  wineLight: '#d63e65',   // wine glint
};

function renderSukySpeech(text, x, y, facing) {
  if (!text) return '';
  const padX = 14;
  const charW = 8.8;
  const boxW = Math.max(62, Math.min(280, text.length * charW + padX * 2));
  const boxH = 34;
  const rx = Math.round(x - boxW / 2);
  const ry = Math.round(y - boxH / 2);
  const unflip = facing < 0
    ? `transform="translate(${(x * 2).toFixed(1)}, 0) scale(-1, 1)"`
    : '';
  const isWarm = /mum|dad|miss|proud|heart|♥/i.test(text);
  const isStartle = /eek|whoa|get|fur|away|sari|😱|🐾/i.test(text);
  const isMatchmaker = /marriage|girl|single|wife|auntie|💍/i.test(text);
  const bg = isStartle ? '#fff2b8' : (isWarm ? '#fff0f6' : (isMatchmaker ? '#fff6e0' : '#fff7fb'));

  return `
    <g ${unflip}>
      <rect x="${rx}" y="${ry}" width="${boxW}" height="${boxH}" rx="15"
            fill="${bg}" stroke="${OUTLINE}" stroke-width="2.6"/>
      <polygon points="${x - 6},${ry + boxH - 1} ${x + 5},${ry + boxH - 1} ${x - 1},${ry + boxH + 9}"
               fill="${bg}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="${x - 5}" y1="${ry + boxH - 1}" x2="${x + 4}" y2="${ry + boxH - 1}" stroke="${bg}" stroke-width="3.5"/>
      <text x="${x}" y="${ry + 22}" text-anchor="middle"
            font-family="'Comic Sans MS','Trebuchet MS','Segoe UI',sans-serif"
            font-size="14.5" font-weight="900" fill="${OUTLINE}">${text}</text>
    </g>
  `;
}

// Elegant stemmed ruby red wine glass for Suky's sofa chat with Kandy!
function renderWineGlass(x, y, tilt = 0) {
  const p = SUKY_PALETTE;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Glass base & slender stem -->
      <ellipse cx="0" cy="15" rx="7.5" ry="2.4" fill="#e6f5ff" stroke="${OUTLINE}" stroke-width="1.8"/>
      <line x1="0" y1="3" x2="0" y2="14.5" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Bowl filled with rich ruby red wine -->
      <path d="M -9,-12 L 9,-12 C 9.5,-2 6,4 0,4 C -6,4 -9.5,-2 -9,-12 Z"
            fill="rgba(232,248,255,0.72)" stroke="${OUTLINE}" stroke-width="2.0" stroke-linejoin="round"/>
      <path d="M -8,-5 C -4,-6 4,-6 8,-5 C 7.5,0 5,3 0,3 C -5,3 -7.5,0 -8,-5 Z"
            fill="${p.wine}"/>
      <ellipse cx="0" cy="-5" rx="7.6" ry="2.0" fill="${p.wineLight}" opacity="0.85"/>
      <!-- Glass highlight glint -->
      <path d="M -5.5,-9.5 Q -6,-4 -4,-0.5" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
    </g>
  `;
}

// Fluffy colourful feather duster for Suky's cleaning & tidying action!
function renderFeatherDuster(x, y, tilt = 0) {
  const p = SUKY_PALETTE;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Wooden handle -->
      <line x1="0" y1="12" x2="0" y2="-10" stroke="${OUTLINE}" stroke-width="5.2" stroke-linecap="round"/>
      <line x1="0" y1="12" x2="0" y2="-10" stroke="${p.gold}" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Fluffy turquoise, pink & gold feather plumes -->
      <ellipse cx="-6" cy="-16" rx="7.5" ry="11" transform="rotate(-24 -6 -16)" fill="${p.accentTeal}" stroke="${OUTLINE}" stroke-width="1.9"/>
      <ellipse cx="6" cy="-16" rx="7.5" ry="11" transform="rotate(24 6 -16)" fill="${p.sariLight}" stroke="${OUTLINE}" stroke-width="1.9"/>
      <ellipse cx="0" cy="-21" rx="8.5" ry="12.5" fill="#fff078" stroke="${OUTLINE}" stroke-width="2.0"/>
      <path d="M 0,-28 L 0,-13 M -5,-23 L -2,-13 M 5,-23 L 2,-13" stroke="${OUTLINE}" stroke-width="1.2" opacity="0.45" stroke-linecap="round"/>
    </g>
  `;
}

// Suky's expressive cel-cartoon head: sleek jet-black shoulder-length hair, gold hoops, crimson bindi & berry smile!
function renderSukyHead({ cx, cy, tilt = 0, mood = 'happy', blink = 0, lookY = 0, hairSway = 0 }) {
  const p = SUKY_PALETTE;
  const isClosed = blink > 0.5;
  const isStartled = mood === 'startled';
  const isFond = mood === 'fond';
  const isLaugh = mood === 'laugh';

  let eyesSvg = '';
  if (isClosed) {
    eyesSvg = `
      <path d="M -14,-5 Q -9,-9.5 -4,-5" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M 6,-5 Q 11,-9.5 16,-5" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>
    `;
  } else if (isStartled) {
    eyesSvg = `
      <g>
        <ellipse cx="-9" cy="-5" rx="6.2" ry="7.2" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.1"/>
        <ellipse cx="11" cy="-5" rx="6.2" ry="7.2" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.1"/>
        <circle cx="-8" cy="-4.5" r="2.6" fill="#1d1410"/>
        <circle cx="12" cy="-4.5" r="2.6" fill="#1d1410"/>
        <circle cx="-9.5" cy="-6.8" r="1.3" fill="#ffffff"/>
        <circle cx="10.5" cy="-6.8" r="1.3" fill="#ffffff"/>
      </g>
    `;
  } else {
    const py = -4.5 + lookY * 1.8;
    eyesSvg = `
      <g>
        <ellipse cx="-9" cy="-5" rx="5.2" ry="5.0" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.0"/>
        <ellipse cx="11" cy="-5" rx="5.2" ry="5.0" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.0"/>
        <!-- Winged kohl-lined dark lashes -->
        <path d="M -15,-7.5 Q -9,-11 -3.5,-7.5" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M 5.5,-7.5 Q 11,-11 17,-7.5" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="-8.2" cy="${py.toFixed(1)}" r="3.1" fill="#2b1912"/>
        <circle cx="11.8" cy="${py.toFixed(1)}" r="3.1" fill="#2b1912"/>
        <circle cx="-9.5" cy="${(py - 1.5).toFixed(1)}" r="1.3" fill="#ffffff"/>
        <circle cx="10.5" cy="${(py - 1.5).toFixed(1)}" r="1.3" fill="#ffffff"/>
      </g>
    `;
  }

  let mouthSvg = '';
  if (isStartled) {
    mouthSvg = `
      <ellipse cx="2" cy="14.5" rx="6.2" ry="7.5" fill="#7c1d2e" stroke="${OUTLINE}" stroke-width="2.1"/>
      <ellipse cx="2" cy="18.2" rx="3.4" ry="2.2" fill="#e67387"/>
    `;
  } else if (isLaugh) {
    mouthSvg = `
      <path d="M -9,11 Q 2,23 13,11 Q 2,13 -9,11 Z" fill="#8b2638" stroke="${OUTLINE}" stroke-width="2.0" stroke-linejoin="round"/>
      <path d="M -6.5,12 Q 2,15.5 10.5,12" fill="none" stroke="#ffffff" stroke-width="2.7" stroke-linecap="round"/>
    `;
  } else if (isFond) {
    mouthSvg = `
      <path d="M -7,13 Q 2,19 11,13" fill="none" stroke="${p.lip}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M -7,13 Q 2,18.5 11,13" fill="none" stroke="${OUTLINE}" stroke-width="1.5" stroke-linecap="round"/>
    `;
  } else {
    mouthSvg = `
      <path d="M -8,12 Q 2,20 12,12" fill="none" stroke="${p.lip}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M -8,12 Q 2,19.2 12,12" fill="none" stroke="${OUTLINE}" stroke-width="1.5" stroke-linecap="round"/>
    `;
  }

  const browLift = isStartled ? -4.5 : (isFond ? -1.0 : 0);

  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Sleek glossy jet-black hair behind neck & flowing past shoulders -->
      <path d="M -29,-16 C -37,8 -37,42 -30,68 C -16,74 16,74 30,64 C 35,38 35,8 28,-16 C 18,-42 -18,-42 -29,-16 Z"
            fill="${p.hairDark}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M -27,-12 C -34,10 -33,40 -26,64 C -19,60 -15,36 -16,8 Z"
            fill="${p.hair}" stroke="${OUTLINE}" stroke-width="1.9" stroke-linejoin="round"/>
      <!-- Silky dark hair shine ribbons -->
      <path d="M -28,12 Q -29,34 -24,54" fill="none" stroke="${p.hairLight}" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>

      <!-- Slender neck -->
      <rect x="-8.5" y="21" width="17" height="16" rx="6" fill="${p.skinDark}" stroke="${OUTLINE}" stroke-width="2.2"/>

      <!-- Warm golden-olive face oval -->
      <path d="M -22,-13 C -23,-30 23,-30 24,-13 C 25,11 16,27 1,27 C -14,27 -23,11 -22,-13 Z"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M -18,-12 C -17,-24 14,-25 18,-15 C 12,-20 -11,-20 -18,-12 Z" fill="${p.skinLight}" opacity="0.48"/>

      <!-- Warm blush & chic gold hoop earrings (signature detail from Suky's photo!) -->
      <ellipse cx="-14" cy="7" rx="5.2" ry="2.8" fill="#e86f78" opacity="0.28"/>
      <ellipse cx="16" cy="7" rx="5.2" ry="2.8" fill="#e86f78" opacity="0.28"/>
      <circle cx="-23" cy="11" r="7.5" fill="none" stroke="${OUTLINE}" stroke-width="3.6"/>
      <circle cx="-23" cy="11" r="7.5" fill="none" stroke="${p.gold}" stroke-width="2.0"/>
      <circle cx="23" cy="10" r="6.8" fill="none" stroke="${OUTLINE}" stroke-width="3.4"/>
      <circle cx="23" cy="10" r="6.8" fill="none" stroke="${p.gold}" stroke-width="1.9"/>

      <!-- Sleek side-parted jet-black crown & sweeping fringe -->
      <path d="M -27,-12 C -26,-36 16,-43 27,-17 C 18,-23 4,-26 -6,-19 C -14,-13 -19,10 ${(hairSway * 0.45 - 26).toFixed(1)},42 C -32,20 -31,-2 -27,-12 Z"
            fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M -14,-31 C -2,-38 13,-37 21,-28" fill="none" stroke="${p.hairLight}" stroke-width="3.4" stroke-linecap="round" opacity="0.82"/>
      <path d="M 22,-16 C 28,2 30,28 24,52 C 19,36 20,16 19,-4 Z"
            fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>

      <!-- Sparkling crimson & gold Indian bindi -->
      <circle cx="1" cy="-14.5" r="2.7" fill="${p.bindi}" stroke="${p.gold}" stroke-width="1.1"/>
      <circle cx="0.3" cy="-15.3" r="0.8" fill="#ffe6ec"/>

      <!-- Graceful arched brows -->
      <path d="M -15,${(-14.5 + browLift).toFixed(1)} Q -9,${(-18.5 + browLift).toFixed(1)} -3,${(-14.5 + browLift).toFixed(1)}"
            fill="none" stroke="${p.hairDark}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M 5,${(-14.5 + browLift).toFixed(1)} Q 11,${(-18.5 + browLift).toFixed(1)} 17,${(-14.5 + browLift).toFixed(1)}"
            fill="none" stroke="${p.hairDark}" stroke-width="2.4" stroke-linecap="round"/>

      ${eyesSvg}

      <!-- Refined nose -->
      <path d="M 1.5,-1.5 C 4.8,2.2 6.0,5.2 3.8,7.2 C 2.0,8.3 -0.5,7.6 -1.1,6.2"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>

      ${mouthSvg}

      <!-- Startle shock lines around head when a pet gets too close! -->
      ${isStartled ? `
        <g stroke="${p.gold}" stroke-width="3.2" stroke-linecap="round">
          <line x1="-34" y1="-34" x2="-44" y2="-42"/>
          <line x1="0" y1="-44" x2="0" y2="-56"/>
          <line x1="34" y1="-34" x2="44" y2="-42"/>
        </g>
        <g stroke="${OUTLINE}" stroke-width="1.3" stroke-linecap="round">
          <line x1="-34" y1="-34" x2="-44" y2="-42"/>
          <line x1="0" y1="-44" x2="0" y2="-56"/>
          <line x1="34" y1="-34" x2="44" y2="-42"/>
        </g>
      ` : ''}
    </g>
  `;
}

// Vibrant Colourful Pink Indian Silk Sari with gold zari borders, pleated skirt & draped diagonal pallu!
function renderSukySari(tx, ty, lean = 0, sway = 0, mode = 'stand') {
  const p = SUKY_PALETTE;
  const isSeated = mode === 'seated';
  const isStartled = mode === 'startled';

  // Skirt hem adapts neatly to standing, jumping startled, or seated on the navy sofa!
  let skirtPath = '';
  let borderPath = '';
  let pleatsSvg = '';
  if (isSeated) {
    skirtPath = `M -21,62 L 22,62 C 30,82 36,104 34,122 C 14,129 -14,129 -29,120 C -29,100 -26,78 -21,62 Z`;
    borderPath = `M -28,113 C -13,121 14,121 33,114 L 34,122 C 14,129 -14,129 -29,120 Z`;
    pleatsSvg = `
      <path d="M -8,66 L -12,113 M 2,66 L 3,116 M 12,66 L 18,113"
            fill="none" stroke="${p.sariDark}" stroke-width="1.9" stroke-linecap="round" opacity="0.62"/>
    `;
  } else if (isStartled) {
    // Flared fluttering pink sari skirt as Suky leaps startled off the floor!
    skirtPath = `M -21,62 L 21,62 C 33,96 42,130 44,162 Q 0,174 -44,162 C -42,130 -33,96 -21,62 Z`;
    borderPath = `M -42,150 Q 0,162 42,150 L 44,162 Q 0,174 -44,162 Z`;
    pleatsSvg = `
      <path d="M -10,66 L -20,150 M 0,66 L 0,154 M 10,66 L 20,150"
            fill="none" stroke="${p.sariDark}" stroke-width="2.0" stroke-linecap="round" opacity="0.6"/>
    `;
  } else {
    const sw = sway * 0.7;
    skirtPath = `M -21,62 L 21,62 C 28,104 34,142 ${(35 + sw).toFixed(1)},178
                 Q ${sw.toFixed(1)},188 ${(-35 + sw * 0.8).toFixed(1)},178
                 C -33,142 -28,104 -21,62 Z`;
    borderPath = `M ${(-33 + sw * 0.75).toFixed(1)},166 Q ${sw.toFixed(1)},176 ${(33 + sw * 0.9).toFixed(1)},166
                  L ${(35 + sw).toFixed(1)},178 Q ${sw.toFixed(1)},188 ${(-35 + sw * 0.8).toFixed(1)},178 Z`;
    pleatsSvg = `
      <path d="M -9,66 L ${(-13 + sw * 0.6).toFixed(1)},166 M 1,66 L ${(1 + sw * 0.7).toFixed(1)},169 M 11,66 L ${(15 + sw * 0.75).toFixed(1)},166"
            fill="none" stroke="${p.sariDark}" stroke-width="2.0" stroke-linecap="round" opacity="0.62"/>
    `;
  }

  return `
    <g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${lean.toFixed(1)})">
      <!-- Graceful flowing sari pallu tail draped behind far shoulder -->
      <path d="M -22,8 C -36,34 -40,78 -33,116 L -18,110 C -20,76 -18,38 -12,12 Z"
            fill="${p.sariDark}" stroke="${OUTLINE}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M -33,106 L -19,101 L -18,110 L -33,116 Z" fill="${p.gold}" stroke="${OUTLINE}" stroke-width="1.5"/>

      <!-- Fitted magenta sari blouse (choli) with subtle midriff & gold neckline trim -->
      <path d="M -22,6 C -25,22 -23,40 -20,52 L 20,52 C 23,40 25,22 22,6 C 12,-2 -12,-2 -22,6 Z"
            fill="${p.choli}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Warm skin sliver at natural sari waist -->
      <rect x="-18" y="51" width="36" height="12" fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.0"/>
      <!-- Gold neckline & blouse hem zari piping -->
      <path d="M -12,2 Q 0,15 12,2" fill="none" stroke="${p.gold}" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="-19" y1="51" x2="19" y2="51" stroke="${p.gold}" stroke-width="2.6"/>

      <!-- Vibrant Pink Silk Sari Skirt -->
      <path d="${skirtPath}" fill="${p.sari}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Sunlit silk highlight -->
      <path d="M -17,66 L -24,${isSeated ? '110' : '158'} L -11,${isSeated ? '112' : '162'} L -8,66 Z" fill="${p.sariLight}" opacity="0.45"/>
      ${pleatsSvg}
      <!-- Rich Gold & Colourful Zari Brocade Hem Border -->
      <path d="${borderPath}" fill="${p.gold}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Colourful turquoise & marigold festive dots along zari hem -->
      <g>
        <circle cx="-18" cy="${isSeated ? '120' : (isStartled ? '160' : '175')}" r="2.6" fill="${p.accentTeal}"/>
        <circle cx="-6" cy="${isSeated ? '122' : (isStartled ? '163' : '178')}" r="2.6" fill="${p.accentOrange}"/>
        <circle cx="6" cy="${isSeated ? '122' : (isStartled ? '163' : '178')}" r="2.6" fill="${p.accentTeal}"/>
        <circle cx="18" cy="${isSeated ? '120' : (isStartled ? '160' : '175')}" r="2.6" fill="${p.accentOrange}"/>
      </g>

      <!-- Signature Diagonal Draped Silk Pallu sweeping from right waist over left shoulder! -->
      <path d="M -21,6 C -11,2 0,3 6,14 L 22,63 L 8,69 C -4,44 -14,24 -22,12 Z"
            fill="${p.sari}" stroke="${OUTLINE}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M -18,7 L 19,63 L 13,66 L -21,11 Z" fill="${p.gold}" opacity="0.92"/>
      <!-- Tiny shimmering gold zari motifs (butis) scattered on the silk -->
      <g fill="${p.gold}" opacity="0.86">
        <circle cx="-12" cy="84" r="2.0"/>
        <circle cx="8" cy="92" r="2.0"/>
        <circle cx="-4" cy="106" r="2.0"/>
        ${isSeated ? '' : '<circle cx="14" cy="128" r="2.0"/><circle cx="-15" cy="136" r="2.0"/>'}
      </g>
    </g>
  `;
}

// Suky's graceful arm with short magenta choli sleeve, sparkling gold bangles & optional duster or wine glass!
function renderSukyArm(sx, sy, ex, ey, hx, hy, isFar = false, handStyle = 'normal') {
  const p = SUKY_PALETTE;
  const sleeve = isFar ? p.choliDark : p.choli;
  const skin = isFar ? p.skinDark : p.skin;
  const slx = sx + (ex - sx) * 0.56;
  const sly = sy + (ey - sy) * 0.56;
  // Bangle wrist position slightly behind hand
  const dx = hx - ex;
  const dy = hy - ey;
  const len = Math.max(1, Math.hypot(dx, dy));
  const bx = hx - (dx / len) * 8.5;
  const by = hy - (dy / len) * 8.5;

  let handExtra = '';
  if (handStyle === 'wine') {
    handExtra = `
      ${renderWineGlass(hx + 7, hy - 14, -6)}
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.3" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>
    `;
  } else if (handStyle === 'duster') {
    handExtra = `
      ${renderFeatherDuster(hx + 10, hy - 14, 24)}
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.3" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>
    `;
  } else if (handStyle === 'open') {
    // Surprised open hands raised when jumping startled!
    handExtra = `
      <ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="6.8" ry="8.5" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>
      <path d="M ${(hx - 3).toFixed(1)},${(hy - 7).toFixed(1)} L ${(hx - 5).toFixed(1)},${(hy - 13).toFixed(1)} M ${(hx + 1).toFixed(1)},${(hy - 8).toFixed(1)} L ${(hx + 1).toFixed(1)},${(hy - 14).toFixed(1)} M ${(hx + 4).toFixed(1)},${(hy - 6).toFixed(1)} L ${(hx + 6).toFixed(1)},${(hy - 12).toFixed(1)}"
            stroke="${OUTLINE}" stroke-width="2.0" stroke-linecap="round"/>
    `;
  } else {
    handExtra = `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.3" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>`;
  }

  return `
    <g>
      <!-- Bare golden-olive forearm -->
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="14.5" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}"
            fill="none" stroke="${skin}" stroke-width="10.2" stroke-linecap="round"/>
      <!-- Short fitted magenta sari blouse sleeve with gold trim -->
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} L ${slx.toFixed(1)},${sly.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="17.5" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} L ${slx.toFixed(1)},${sly.toFixed(1)}"
            fill="none" stroke="${sleeve}" stroke-width="12.8" stroke-linecap="round"/>
      <circle cx="${slx.toFixed(1)}" cy="${sly.toFixed(1)}" r="5.6" fill="${p.gold}" stroke="${OUTLINE}" stroke-width="1.6"/>
      <!-- Shimmering gold Indian bangles (chooriyan) at wrist! -->
      <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5.8" fill="${p.gold}" stroke="${OUTLINE}" stroke-width="1.6"/>
      ${handExtra}
    </g>
  `;
}

// Graceful ankle & golden Indian jutti / heeled sandal peeking beneath the pink silk sari hem!
function renderSukyFoot(fx, fy, isFar = false, angle = 0) {
  const p = SUKY_PALETTE;
  const skin = isFar ? p.skinDark : p.skin;
  const shoe = isFar ? p.goldDark : p.gold;
  return `
    <g transform="translate(${fx.toFixed(1)}, ${fy.toFixed(1)}) rotate(${angle.toFixed(1)})">
      <rect x="-5" y="-16" width="10" height="14" rx="4" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>
      <path d="M -8,-5 L 5,-5 C 12,-4 17,0 16,3 L -9,3 C -11,3 -11,-3 -8,-5 Z"
            fill="${shoe}" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
      <circle cx="8" cy="-1.5" r="2.0" fill="${p.sari}"/>
    </g>
  `;
}

function renderSukySVG(pose = {}) {
  const {
    posture = 'stand', // 'stand' | 'walk' | 'hug' | 'clean_tidy' | 'pet_startle' | 'sofa_wine'
    mood = 'happy',
    phase = 0,
    facing = 1,
    blink = 0,
    speech = '',
    holding = '',      // '' | 'duster' | 'wine'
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
    const bob = Math.abs(c) * 4.8;
    const stride = 20;
    const liftA = Math.max(0, c) * 11;
    const liftB = Math.max(0, -c) * 11;
    const torsoY = 108 - bob;
    const headY = 74 - bob;

    const farArm = holding === 'duster'
      ? renderSukyArm(126, torsoY + 14, 152, torsoY + 34, 166, torsoY + 18, true, 'duster')
      : (holding === 'wine'
        ? renderSukyArm(126, torsoY + 14, 150, torsoY + 34, 164, torsoY + 24, true, 'wine')
        : renderSukyArm(126, torsoY + 14, 134 - s * 10, torsoY + 46, 132 - s * 18, torsoY + 72, true));

    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${farArm}
      ${renderSukyFoot(110 - s * stride, 294 - liftB, true)}
      ${renderSukyFoot(110 + s * stride, 294 - liftA, false)}
      ${renderSukySari(110, torsoY, 2.5, s * 6, 'stand')}
      ${renderSukyHead({ cx: 112, cy: headY, tilt: 2 + s * 1.8, mood: 'happy', blink, hairSway: -s * 8 })}
      ${renderSukyArm(92, torsoY + 14, 86 + s * 10, torsoY + 46, 90 + s * 18, torsoY + 72, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'hug') {
    const sway = Math.sin(phase * 2.2) * 2.4;
    const torsoY = 108 + breath * 0.4;
    const headY = 75 + breath * 0.4;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${renderSukyArm(126, torsoY + 14, 154, torsoY + 22, 168, torsoY + 32, true)}
      ${renderSukyFoot(122, 294, true)}
      ${renderSukyFoot(98, 294, false)}
      ${renderSukySari(110, torsoY, 6 + sway * 0.4, 2, 'stand')}
      ${renderSukyHead({ cx: 115, cy: headY, tilt: 7 + sway * 0.5, mood: 'laugh', blink })}
      ${renderSukyArm(92, torsoY + 16, 126, torsoY + 32, 156, torsoY + 40, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'clean_tidy') {
    // Enthusiastically dusting & tidying Kandy's house with her fluffy feather duster & sparkle stars!
    const sweep = Math.sin(phase * 6.8);
    const bob = Math.abs(Math.cos(phase * 6.8)) * 3.5;
    const torsoY = 110 - bob;
    const headY = 76 - bob;
    const spY = (phase * 24) % 28;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${renderSukyArm(126, torsoY + 14, 152, torsoY + 24 + sweep * 8, 174 + sweep * 10, torsoY + 14 - Math.abs(sweep) * 10, true, 'duster')}
      <!-- Sparkling clean shimmer stars flying off the feather duster! -->
      <g fill="#ffe45e" stroke="${OUTLINE}" stroke-width="1.2">
        <path d="M ${(184 + sweep * 6).toFixed(1)},${(torsoY - 12 - spY * 0.5).toFixed(1)} l 2,-6 l 2,6 l 6,2 l -6,2 l -2,6 l -2,-6 l -6,-2 z"/>
        <path d="M ${(168 - sweep * 5).toFixed(1)},${(torsoY - 26 - ((spY + 12) % 24) * 0.4).toFixed(1)} l 1.5,-4 l 1.5,4 l 4,1.5 l -4,1.5 l -1.5,4 l -1.5,-4 l -4,-1.5 z"/>
      </g>
      ${renderSukyFoot(122, 294, true)}
      ${renderSukyFoot(96, 294, false)}
      ${renderSukySari(110, torsoY, 7, sweep * 5, 'stand')}
      ${renderSukyHead({ cx: 115, cy: headY, tilt: 6, mood: 'happy', blink, lookY: 0.25, hairSway: -sweep * 6 })}
      ${renderSukyArm(92, torsoY + 16, 76, torsoY + 44, 88, torsoY + 62, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'pet_startle') {
    // HILARIOUS JUMPING STARTLED POSE whenever Milo or any cat walks near Suky!!
    const hop = 22 + Math.abs(Math.sin(phase * 10)) * 12;
    const torsoY = 104 - hop;
    const headY = 70 - hop;

    bodySvg = `
      <!-- Tiny shadow far underneath Suky's mid-air jump! -->
      <ellipse cx="110" cy="297" rx="${Math.max(22, 38 - hop * 0.45).toFixed(1)}" ry="6.2" fill="${OUTLINE}" opacity="0.18"/>
      ${renderSukyArm(126, torsoY + 14, 156, torsoY - 8, 174, torsoY - 34, true, 'open')}
      <!-- Feet lifted startled off the floor! -->
      ${renderSukyFoot(126, 286 - hop, true, 16)}
      ${renderSukyFoot(94, 284 - hop, false, -14)}
      ${renderSukySari(110, torsoY, -4, 0, 'startled')}
      ${renderSukyHead({ cx: 111, cy: headY, tilt: -5, mood: 'startled', blink: 0, hairSway: 12 })}
      ${renderSukyArm(92, torsoY + 14, 62, torsoY - 6, 46, torsoY - 32, false, 'open')}
    `;
    speechY = headY - 62;
  } else if (posture === 'sofa_wine') {
    // Seated comfortably on the navy sofa enjoying ruby red wine & heartfelt/funny sibling chat with Kandy!
    const sip = Math.max(0, Math.sin(phase * 1.4)) * 14;
    const torsoY = 124 + breath * 0.4;
    const headY = 91 + breath * 0.4;

    bodySvg = `
      ${renderSukyArm(122, torsoY + 14, 152, torsoY + 28 - sip * 0.4, 166, torsoY + 16 - sip, true, 'wine')}
      <!-- Seated feet in golden juttis resting neatly on the floor -->
      ${renderSukyFoot(146, 288, true)}
      ${renderSukyFoot(128, 290, false)}
      <!-- Seated draped pink silk sari legs connecting waist to ankles -->
      <path d="M 104,216 Q 142,224 146,276 L 122,278 Q 118,240 94,228 Z"
            fill="${SUKY_PALETTE.sariDark}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M 94,218 Q 130,228 130,280 L 106,280 Q 104,242 84,230 Z"
            fill="${SUKY_PALETTE.sari}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
      ${renderSukySari(100, torsoY, -4, 0, 'seated')}
      ${renderSukyHead({ cx: 102, cy: headY, tilt: mood === 'fond' ? 4 : -2, mood, blink })}
      ${renderSukyArm(84, torsoY + 16, 94, torsoY + 48, 118, torsoY + 50, false)}
    `;
    speechY = headY - 56;
    speechX = 104;
  } else {
    // DEFAULT 'stand': Elegant 60-year-old sister in vibrant pink & gold silk sari!
    const torsoY = 108 + breath * 0.4;
    const headY = 74 + breath * 0.4;
    const farArm = holding === 'duster'
      ? renderSukyArm(126, torsoY + 14, 152, torsoY + 32, 168, torsoY + 16, true, 'duster')
      : (holding === 'wine'
        ? renderSukyArm(126, torsoY + 14, 152, torsoY + 32, 168, torsoY + 20, true, 'wine')
        : renderSukyArm(126, torsoY + 14, 136, torsoY + 48, 132, torsoY + 78, true));

    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${farArm}
      ${renderSukyFoot(122, 294, true)}
      ${renderSukyFoot(98, 294, false)}
      ${renderSukySari(110, torsoY, 0, Math.sin(phase) * 1.2, 'stand')}
      ${renderSukyHead({ cx: 112, cy: headY, tilt: Math.sin(phase * 0.8) * 1.4, mood, blink })}
      ${renderSukyArm(92, torsoY + 14, 78, torsoY + 48, 84, torsoY + 76, false)}
    `;
    speechY = headY - 56;
  }

  const speechSvg = renderSukySpeech(speech, speechX, speechY, facing);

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
global.BiddyBoo.renderSukySVG = renderSukySVG;
})(window);
