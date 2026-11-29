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
  const padX = 14;
  const estW = Math.max(60, text.length * 9.2 + padX * 2);
  const h = 34;
  const x = cx - estW / 2;
  const y = cy - h;
  const fill = text.includes('favourite') || text.includes('♥') ? '#ffe8ef'
    : (text.includes('Coming') || text.includes('Majesty') || text.includes('Rani') ? '#fff2b2' : '#fffdf5');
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

// Kandy's Clean 90s Cel Cartoon Head (Option 2 — crisp solid dark beard with smooth cel chin highlight, zero stripes!)
function renderKandyHead(p, opts) {
  const {
    cx, cy, tilt = 0, mood = 'happy', blink = 0, lookY = 0, wearingVR = false,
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
    const py = lookY * 2.0;
    eyesSvg = `
      <ellipse cx="-10.5" cy="-3.8" rx="6.3" ry="7.1" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.9"/>
      <ellipse cx="12.5" cy="-3.8" rx="6.3" ry="7.1" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.9"/>
      <circle cx="-9.0" cy="${(-3.4 + py).toFixed(1)}" r="3.4" fill="#3a2318"/>
      <circle cx="14.0" cy="${(-3.4 + py).toFixed(1)}" r="3.4" fill="#3a2318"/>
      <circle cx="-10.3" cy="${(-4.9 + py).toFixed(1)}" r="1.4" fill="#ffffff"/>
      <circle cx="12.7" cy="${(-4.9 + py).toFixed(1)}" r="1.4" fill="#ffffff"/>
    `;
  }

  const mouthSvg = mouthOpen
    ? `
      <path d="M -8.5,14.2 Q 2.5,17.5 13,14.2 C 12.2,22.5 7.2,26 2.2,26 C -3.8,26 -8.5,21.8 -8.5,14.2 Z"
            fill="#6b2528" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M -7,15 Q 2.5,17.5 11.5,15 L 10.6,18.4 Q 2.5,20 -6,18.4 Z" fill="#ffffff"/>
      <path d="M -2.2,22.4 Q 2.2,20.2 6.8,22.4 Q 2.2,25 -2.2,22.4 Z" fill="#e57882"/>
    `
    : isFocused
      ? `<path d="M -5.5,17 Q 2.5,18.6 10,16.8" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`
      : `<path d="M -7.5,15.2 Q 2.5,22 12,15.2" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
         <path d="M -7.5,15.2 Q 2.5,22 12,15.2" fill="none" stroke="${OUTLINE}" stroke-width="1.3" stroke-linecap="round"/>`;

  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Neck -->
      <rect x="-11.5" y="25" width="23" height="16" rx="6" fill="${p.skinDark}" stroke="${OUTLINE}" stroke-width="2.6"/>

      <!-- Left ear -->
      <ellipse cx="-28.5" cy="2.5" rx="7" ry="9.8" fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.6"/>
      <path d="M -30,-1 Q -26.8,2.5 -29.2,6.5" fill="none" stroke="${p.skinDark}" stroke-width="2" stroke-linecap="round"/>

      <!-- Clean classic oval cartoon head -->
      <path d="M -27.5,-10 C -27.5,-36.5 -13,-48 2.5,-47.2 C 18,-46.4 28.5,-35 28.5,-10 C 28.5,14.5 19.5,35.5 1.8,36.5 C -16.5,35.5 -27.5,16 -27.5,-10 Z"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
      <ellipse cx="3.2" cy="-31.5" rx="12.5" ry="6.6" fill="${p.skinLight}" opacity="0.52"/>

      <!-- Clean solid close-cropped buzz cut (Option 2 cel style) -->
      <path d="M -27.5,-10 C -27.5,-27 -20.2,-40 -8.2,-44.8 C 0.8,-48 11.4,-47.2 19.5,-42.2 C 25.2,-38.2 27.6,-31.8 28.4,-24.4
               C 22.8,-32.5 13,-36.6 1.8,-36.6 C -9,-36.6 -17,-31 -20.2,-21.2 C -22,-15.5 -22.8,-6.5 -22.8,3.2 L -27.5,3.2 Z"
            fill="#3d3938" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>

      <!-- Clean 90s Cel Solid Charcoal Beard + ONE smooth soft chin cel-highlight (ZERO stripes!) -->
      <path d="M -25.2,1.6 C -21.2,6.5 -15.5,10.5 -8.2,10.5 C -1.6,7.4 6.5,7.4 13,10.5 C 19.5,10.5 24.4,6.5 27.6,1.6
               C 28.4,16.2 21.2,30.8 10.6,35.8 C 4,38.2 -3.2,38.2 -9.8,35.8 C -20.4,30.8 -26.8,16.2 -25.2,1.6 Z"
            fill="#3a3635" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M -14.6,23.6 C -9.8,31 -3.2,34.2 3.2,34.2 C 9.8,34.2 15.5,31 18.7,24.4 C 13,29.3 7.3,31 2.4,31 C -3.2,31 -9.8,28.5 -14.6,23.6 Z"
            fill="#666261" opacity="0.68"/>

      <!-- Clean friendly curved brows -->
      <path d="M -18.8,-16.2 Q -10.6,-20.4 -2.4,-16.2" fill="none" stroke="${p.hairDark}" stroke-width="4.0" stroke-linecap="round"/>
      <path d="M 5.6,-16.2 Q 13.8,-20.4 22,-15.4" fill="none" stroke="${p.hairDark}" stroke-width="4.0" stroke-linecap="round"/>

      ${eyesSvg}

      <!-- Simple clean warm cartoon nose -->
      <path d="M 1.6,-5.6 C 5,-0.8 7.3,3.2 5.3,7.3 C 3.2,9.4 -0.8,9 -1.6,7"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

      ${mouthSvg}

      <!-- Sleek bold rectangular black eyeglasses (or cool white-and-cyan VR headset when playing VR with Hope!) -->
      ${wearingVR ? `
        <g>
          <path d="M -29,-5 L 27,-5" stroke="#2c3340" stroke-width="8.5" stroke-linecap="round"/>
          <rect x="-24" y="-17.5" width="52" height="24" rx="9" fill="#f3f7fc" stroke="${OUTLINE}" stroke-width="2.6"/>
          <rect x="-18" y="-12.5" width="42" height="14" rx="6" fill="#233142" stroke="${OUTLINE}" stroke-width="2"/>
          <rect x="-12" y="-9" width="30" height="7" rx="3.5" fill="#46e8ff" opacity="0.92"/>
          <line x1="-8" y1="-7" x2="6" y2="-7" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
          <circle cx="17" cy="-5.5" r="1.8" fill="#ff5fa2"/>
        </g>
      ` : `
        <g>
          <rect x="-21.5" y="-13" width="20.6" height="16.8" rx="4.2" fill="rgba(255,255,255,0.13)" stroke="${p.glasses}" stroke-width="3.5"/>
          <rect x="3.2" y="-13" width="20.6" height="16.8" rx="4.2" fill="rgba(255,255,255,0.13)" stroke="${p.glasses}" stroke-width="3.5"/>
          <path d="M -0.9,-7 Q 1.2,-9 3.2,-7" fill="none" stroke="${p.glasses}" stroke-width="3.4"/>
          <line x1="-28" y1="-6.2" x2="-21.5" y2="-7" stroke="${p.glasses}" stroke-width="3.5" stroke-linecap="round"/>
        </g>
      `}
    </g>
  `;
}

// Broader, cozier sand/beige pullover hoodie torso (with soft draped hood, drawstrings & kangaroo pocket!)
function renderHoodieTorso(p, tx, ty, lean = 0, drawSwing = 0, pivotWaist = false) {
  const rot = pivotWaist ? `rotate(${lean.toFixed(1)}, 0, 92)` : `rotate(${lean.toFixed(1)})`;
  return `
    <g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) ${rot}">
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
  } else if (handStyle === 'lego_brick') {
    handExtra = `
      <g transform="translate(${(hx + 6).toFixed(1)}, ${(hy - 4).toFixed(1)}) rotate(-12)">
        <rect x="-8" y="-5" width="16" height="10" rx="1.5" fill="#42c268" stroke="${OUTLINE}" stroke-width="1.8"/>
        <rect x="-5.5" y="-8" width="4" height="3" rx="0.8" fill="#42c268" stroke="${OUTLINE}" stroke-width="1.3"/>
        <rect x="1.5" y="-8" width="4" height="3" rx="0.8" fill="#42c268" stroke="${OUTLINE}" stroke-width="1.3"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'puzzle_piece') {
    handExtra = `
      <g transform="translate(${(hx + 6).toFixed(1)}, ${(hy - 4).toFixed(1)}) rotate(-14)">
        <rect x="-7" y="-7" width="14" height="14" rx="2" fill="#ffbe3b" stroke="${OUTLINE}" stroke-width="1.8"/>
        <circle cx="0" cy="-8.5" r="3.2" fill="#ffbe3b" stroke="${OUTLINE}" stroke-width="1.5"/>
        <circle cx="8.5" cy="0" r="3.2" fill="#ffbe3b" stroke="${OUTLINE}" stroke-width="1.5"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'high_five') {
    handExtra = `
      <ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="7.8" ry="10.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.3"/>
      <path d="M ${(hx - 3).toFixed(1)},${(hy - 8).toFixed(1)} L ${(hx - 4).toFixed(1)},${(hy - 16).toFixed(1)} M ${(hx + 1).toFixed(1)},${(hy - 9).toFixed(1)} L ${(hx + 1).toFixed(1)},${(hy - 17).toFixed(1)} M ${(hx + 5).toFixed(1)},${(hy - 7).toFixed(1)} L ${(hx + 6).toFixed(1)},${(hy - 14).toFixed(1)}"
            stroke="${OUTLINE}" stroke-width="2.3" stroke-linecap="round"/>
    `;
  } else if (handStyle === 'poo_bag') {
    // Classic bright emerald-green knotted doggy poo bag dangling from Kandy's fingers!
    handExtra = `
      <g transform="translate(${(hx + 2).toFixed(1)}, ${(hy + 4).toFixed(1)})">
        <!-- Cute tied bunny-ear green bag handles -->
        <path d="M -3,0 L -8,-7 L -1,-4 M 3,0 L 8,-7 L 1,-4" fill="#32b86a" stroke="${OUTLINE}" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Dangling weighted emerald-green poo bag -->
        <path d="M -3,0 C -11,5 -13,18 -8,25 C -4,29 5,29 9,25 C 14,18 11,5 3,0 Z"
              fill="#32b86a" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Sunlit green highlight streak & subtle tie knot -->
        <path d="M -6,8 C -8,14 -7,19 -4,22" fill="none" stroke="#75e8a3" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>
        <ellipse cx="0" cy="0.5" rx="4.2" ry="2.4" fill="#238e50" stroke="${OUTLINE}" stroke-width="1.5"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'spray_bottle') {
    // Bright sky-blue cel-shaded water spray bottle with trigger & animated water mist jet! (V1.22)
    handExtra = `
      <g transform="translate(${(hx + 10).toFixed(1)}, ${(hy - 4).toFixed(1)}) rotate(-6)">
        <!-- Translucent sky-blue bottle body filled with water -->
        <path d="M -9,4 C -11,10 -11,22 -8,26 L 8,26 C 11,22 11,10 9,4 L 5,-5 L -5,-5 Z"
              fill="#58c7f5" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M -9,12 Q 0,14 9,12 L 8,25 L -8,25 Z" fill="#2aa3de" opacity="0.65"/>
        <path d="M -5,6 L -6,21" stroke="#c8f2ff" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
        <!-- Crisp white trigger spray head & nozzle -->
        <path d="M -6,-5 L 6,-5 L 7,-13 L 15,-12 L 15,-7 L 6,-7 Z" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 6,-7 L 11,-1" stroke="#ff5c5c" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Bright animated cyan spray mist fan shooting straight out of the nozzle! -->
        <g stroke="#54dcff" stroke-width="2.2" stroke-linecap="round" opacity="0.92">
          <line x1="18" y1="-10" x2="40" y2="-18" stroke-dasharray="5 4"/>
          <line x1="19" y1="-9" x2="46" y2="-9" stroke-dasharray="6 4"/>
          <line x1="18" y1="-8" x2="41" y2="1" stroke-dasharray="5 4"/>
        </g>
        <g fill="#9eefff" stroke="#2488b8" stroke-width="1.1">
          <circle cx="44" cy="-19" r="2.8"/><circle cx="51" cy="-9" r="3.2"/><circle cx="45" cy="2" r="2.8"/>
          <circle cx="34" cy="-14" r="2.1"/><circle cx="37" cy="-3" r="2.1"/>
        </g>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'gamepad') {
    handExtra = `
      <g transform="translate(${(hx + 8).toFixed(1)}, ${(hy - 3).toFixed(1)}) rotate(-8)">
        <path d="M -15,-6 C -11,-11 11,-11 15,-6 L 19,6 C 20,11 13,13 9,8 L 5,4 L -5,4 L -9,8 C -13,13 -20,11 -19,6 Z"
              fill="#2a3040" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M -11,-2 L -7,-2 M -9,-4 L -9,0" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="8" cy="-3.5" r="1.8" fill="#5ce1e6"/>
        <circle cx="11.5" cy="-1" r="1.8" fill="#ff5e78"/>
        <circle cx="8" cy="1.2" r="1.8" fill="#ffe156"/>
        <circle cx="4.8" cy="-1" r="1.8" fill="#4fe078"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'popcorn') {
    handExtra = `
      <g transform="translate(${(hx + 8).toFixed(1)}, ${(hy - 12).toFixed(1)}) rotate(-5)">
        <circle cx="-8" cy="-12" r="5.5" fill="#fff5b8" stroke="${OUTLINE}" stroke-width="1.8"/>
        <circle cx="0" cy="-15" r="6.2" fill="#ffe878" stroke="${OUTLINE}" stroke-width="1.8"/>
        <circle cx="8" cy="-12" r="5.5" fill="#fff5b8" stroke="${OUTLINE}" stroke-width="1.8"/>
        <polygon points="-12,-9 12,-9 9,13 -9,13" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
        <polygon points="-10,-9 -5,-9 -4,13 -8,13" fill="#d93232"/>
        <polygon points="-1,-9 3,-9 2.5,13 -1,13" fill="#d93232"/>
        <polygon points="7,-9 11,-9 8.5,13 6,13" fill="#d93232"/>
        <polygon points="-12,-9 12,-9 9,13 -9,13" fill="none" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'wine') {
    handExtra = `
      <g transform="translate(${(hx + 7).toFixed(1)}, ${(hy - 14).toFixed(1)}) rotate(-6)">
        <ellipse cx="0" cy="15" rx="7.5" ry="2.4" fill="#e6f5ff" stroke="${OUTLINE}" stroke-width="1.8"/>
        <line x1="0" y1="3" x2="0" y2="14.5" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M -9,-12 L 9,-12 C 9.5,-2 6,4 0,4 C -6,4 -9.5,-2 -9,-12 Z"
              fill="rgba(232,248,255,0.72)" stroke="${OUTLINE}" stroke-width="2.0" stroke-linejoin="round"/>
        <path d="M -8,-5 C -4,-6 4,-6 8,-5 C 7.5,0 5,3 0,3 C -5,3 -7.5,0 -8,-5 Z" fill="#8e1635"/>
        <ellipse cx="0" cy="-5" rx="7.6" ry="2.0" fill="#d63e65" opacity="0.85"/>
        <path d="M -5.5,-9.5 Q -6,-4 -4,-0.5" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'pint') {
    handExtra = `
      <g transform="translate(${(hx + 7).toFixed(1)}, ${(hy - 10).toFixed(1)})">
        <polygon points="-8,-14 9,-14 6,13 -5,13" fill="#d9822b" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M -8.5,-13 C -9,-19 -2,-20 0,-18 C 3,-21 10,-19 9.5,-13 Z" fill="#fffaf0" stroke="${OUTLINE}" stroke-width="1.8"/>
        <line x1="-4" y1="-9" x2="-2.5" y2="9" stroke="#ffe49e" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'cigarette') {
    // Classic cel-cartoon cigarette held casually between fingers with tiny glowing ember tip
    handExtra = `
      <g transform="translate(${(hx + 4).toFixed(1)}, ${(hy - 3).toFixed(1)}) rotate(-12)">
        <rect x="-2" y="-2.2" width="7" height="4.4" rx="1" fill="#d99148" stroke="${OUTLINE}" stroke-width="1.5"/>
        <rect x="5" y="-2.2" width="14" height="4.4" rx="1" fill="#faf7f0" stroke="${OUTLINE}" stroke-width="1.5"/>
        <rect x="17.5" y="-2.1" width="3.5" height="4.2" rx="1" fill="#ff5c2b" stroke="${OUTLINE}" stroke-width="1.3"/>
        <circle cx="20" cy="0" r="3.6" fill="#ff9e3d" opacity="0.45"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'pack') {
    handExtra = `
      <g transform="translate(${(hx + 5).toFixed(1)}, ${(hy - 6).toFixed(1)}) rotate(-12)">
        <rect x="-12" y="-15" width="24" height="30" rx="2.5" fill="#e03a5a" stroke="${OUTLINE}" stroke-width="2.1"/>
        <rect x="-9" y="-6" width="18" height="12" rx="1.5" fill="#ffdf48" stroke="${OUTLINE}" stroke-width="1.4"/>
        <path d="M -12,-15 L -6,-11 L 0,-15 L 6,-11 L 12,-15" fill="none" stroke="#ffffff" stroke-width="2"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.2" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.4"/>
    `;
  } else if (handStyle === 'vr_ctrl') {
    handExtra = `
      <g transform="translate(${(hx + 4).toFixed(1)}, ${(hy - 2).toFixed(1)}) rotate(-20)">
        <path d="M -14,-15 Q 0,-24 14,-15" fill="none" stroke="#46e8ff" stroke-width="2.1" stroke-linecap="round" opacity="0.72"/>
        <rect x="-4.5" y="-9" width="9" height="19" rx="3.2" fill="#edf3fa" stroke="${OUTLINE}" stroke-width="2.1"/>
        <ellipse cx="0" cy="-11" rx="9" ry="5.8" fill="none" stroke="#f2f6fc" stroke-width="3.8"/>
        <ellipse cx="0" cy="-11" rx="9" ry="5.8" fill="none" stroke="#36e2ff" stroke-width="1.9"/>
      </g>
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
    cardStage = '',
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
    const carryingBag = holding === 'poo_bag';
    const farArm = carryingBag
      ? renderArm(p, 130, torsoY + 18, 158, torsoY + 26, 184, torsoY + 26 + s * 4, true, 'poo_bag')
      : renderArm(p, 130, torsoY + 18, 136 - armSwing * 0.5, torsoY + 52, 134 - armSwing, torsoY + 78, true);
    const nearArm = renderArm(p, 88, torsoY + 18, 84 + armSwing * 0.5, torsoY + 52, 88 + armSwing, torsoY + 78, false, carryingBag ? 'normal' : holding);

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
    // Relaxed on the navy sofa watching telly & having a casual smoke!
    const puffCycle = Math.sin(phase * 0.95);
    const raise = Math.max(0, puffCycle) * 28; // smoothly raises hand for a puff, then lowers!
    const cigHx = 152 - raise * 0.48;
    const cigHy = 176 - raise * 1.48;
    const smokeOff = (phase * 15) % 28;
    const headY = 106 + breath * 0.5;
    bodySvg = `
      ${renderArm(p, 126, 152, 146, 178 - raise * 0.45, cigHx, cigHy, true, 'cigarette')}
      <!-- Gentle curling cel-cartoon smoke wisps rising from the glowing tip -->
      <g fill="none" stroke="#dde3eb" stroke-width="2.6" stroke-linecap="round" opacity="0.76">
        <path d="M ${(cigHx + 22).toFixed(1)},${(cigHy - 10 - smokeOff * 0.65).toFixed(1)}
                 Q ${(cigHx + 29).toFixed(1)},${(cigHy - 20 - smokeOff * 0.65).toFixed(1)}
                   ${(cigHx + 21).toFixed(1)},${(cigHy - 31 - smokeOff * 0.65).toFixed(1)}"/>
        <path d="M ${(cigHx + 26).toFixed(1)},${(cigHy - 18 - ((smokeOff + 14) % 28) * 0.6).toFixed(1)}
                 Q ${(cigHx + 33).toFixed(1)},${(cigHy - 28 - ((smokeOff + 14) % 28) * 0.6).toFixed(1)}
                   ${(cigHx + 26).toFixed(1)},${(cigHy - 38 - ((smokeOff + 14) % 28) * 0.6).toFixed(1)}" opacity="0.55"/>
      </g>
      ${renderJeansPelvis(p, 104, 220)}
      ${renderLeg(p, 114, 220, 150, 228, 146, 288, true)}
      ${renderLeg(p, 96, 222, 134, 232, 128, 290, false)}
      ${renderHoodieTorso(p, 100, 134 + breath * 0.4, -7, -2)}
      ${renderKandyHead(p, { cx: 99, cy: headY, tilt: -4, mood: raise > 16 ? 'focus' : 'happy', blink })}
      ${renderArm(p, 80, 154, 94, 192, 118, 194, false)}
    `;
    speechY = headY - 56;
    speechX = 102;
  } else if (posture === 'bag_poop') {
    // Kandy crouching down scooping Milo's steaming poop into a green doggy poo bag!
    const scoop = Math.sin(phase * 5.2) * 8;
    const torsoY = 138 + breath * 0.4;
    const headY = 118 + breath * 0.4;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="44" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 136, torsoY + 28, 156, 212, 172 + scoop * 0.5, 258, true, 'poo_bag')}
      ${renderJeansPelvis(p, 98, 228)}
      ${renderLeg(p, 110, 228, 138, 250, 124, 295, true)}
      ${renderLeg(p, 92, 232, 118, 254, 90, 295, false)}
      ${renderHoodieTorso(p, 98, torsoY, 24, 5, true)}
      ${renderKandyHead(p, { cx: 138, cy: headY, tilt: 16, mood: 'laugh', blink, lookY: 1.0 })}
      ${renderArm(p, 112, torsoY + 30, 136, 214, 162 - scoop * 0.4, 260, false)}
    `;
    speechY = headY - 56;
    speechX = 136;
  } else if (posture === 'drop_in_bin') {
    // Kandy stepping on the kitchen pedal bin & dropping the green poo bag cleanly into the wide-open mouth!
    const drop = Math.max(0, Math.sin(phase * 3.8)) * 10;
    const headY = 76 + breath * 0.4;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="42" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130, 124, 158, 154, 178, 184 + drop, true, holding === 'poo_bag' ? 'poo_bag' : 'normal')}
      ${renderJeansPelvis(p, 108, 198)}
      ${renderLeg(p, 120, 198, 138, 246, 150, 292, true)}
      ${renderLeg(p, 98, 198, 94, 246, 94, 295, false)}
      ${renderHoodieTorso(p, 108, 106 + breath * 0.4, 10, 2, true)}
      ${renderKandyHead(p, { cx: 118, cy: headY, tilt: 8, mood: 'happy', blink, lookY: 0.85 })}
      ${renderArm(p, 88, 124, 78, 158, 92, 178, false)}
    `;
    speechY = headY - 56;
    speechX = 116;
  } else if (posture === 'spray_milo') {
    // Kandy leaning forward laughing, spritzing Milo off his teddy with a sky-blue water spray bottle! (V1.22)
    const sq = Math.sin(phase * 10) * 5;
    const headY = 79 + breath * 0.4;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="44" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130, 126, 158, 158, 182 + sq * 0.5, 194, true, 'spray_bottle')}
      ${renderJeansPelvis(p, 108, 198)}
      ${renderLeg(p, 120, 198, 134, 246, 144, 295, true)}
      ${renderLeg(p, 98, 198, 90, 246, 86, 295, false)}
      ${renderHoodieTorso(p, 108, 108 + breath * 0.4, 12, 2, true)}
      ${renderKandyHead(p, { cx: 120, cy: headY, tilt: 10, mood: 'laugh', blink, lookY: 0.9 })}
      ${renderArm(p, 88, 126, 72, 160, 86, 180, false)}
    `;
    speechY = headY - 56;
    speechX = 120;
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
  } else if (posture === 'jump_excited') {
    // Jumping up & down excitedly when Hope arrives at the door!!
    const hop = Math.abs(Math.sin(phase * 4.2));
    const lift = hop * 32;
    const hipY = 198 - lift;
    const torsoY = 106 - lift;
    const headY = 74 - lift;
    const kneeKick = hop * 16;
    const shadowR = 40 - hop * 12;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="${shadowR.toFixed(1)}" ry="7.5" fill="${OUTLINE}" opacity="${(0.24 - hop * 0.08).toFixed(2)}"/>
      ${renderArm(p, 130, torsoY + 16, 158, torsoY - 2, 172, torsoY - 26 - hop * 10, true, 'thumbsup')}
      ${renderJeansPelvis(p, 110, hipY)}
      ${renderLeg(p, 120, hipY, 138, hipY + 42 - kneeKick, 126, hipY + 90 - kneeKick * 1.4, true)}
      ${renderLeg(p, 98, hipY, 80, hipY + 42 - kneeKick, 92, hipY + 90 - kneeKick * 1.4, false)}
      ${renderHoodieTorso(p, 110, torsoY, -3 + hop * 6, hop * 4)}
      ${renderKandyHead(p, { cx: 112, cy: headY, tilt: -2 + hop * 4, mood: 'laugh', blink })}
      ${renderArm(p, 88, torsoY + 16, 62, torsoY - 2, 50, torsoY - 24 - hop * 10, false, 'thumbsup')}
    `;
    speechY = headY - 56;
  } else if (posture === 'open_cards') {
    // Ripping trading card packs ('rip') & cheering over rainbow holo pulls ('reveal') with Hope!
    const bounce = Math.abs(Math.sin(phase * 3.6)) * 9;
    const showHolo = cardStage === 'reveal' ? true : (cardStage === 'rip' ? false : Math.sin(phase * 1.4) > -0.25);
    const ripPull = showHolo ? 0 : Math.sin(phase * 7.5) * 7;
    const torsoY = 106 - bounce;
    const headY = 74 - bounce;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${showHolo
        ? renderArm(p, 130, torsoY + 18, 160, torsoY + 16, 174, torsoY - 12 - bounce * 0.4, true, 'card')
        : renderArm(p, 130, torsoY + 18, 150, torsoY + 42, 138 + ripPull, torsoY + 32, true, 'pack')}
      ${renderJeansPelvis(p, 110, 198 - bounce * 0.4)}
      ${renderLeg(p, 120, 198 - bounce * 0.4, 124, 246, 126, 295, true)}
      ${renderLeg(p, 98, 198 - bounce * 0.4, 94, 246, 92, 295, false)}
      ${renderHoodieTorso(p, 110, torsoY, showHolo ? 5 : 8, bounce * 0.3)}
      ${renderKandyHead(p, { cx: 114, cy: headY, tilt: showHolo ? 4 : 6, mood: 'laugh', blink, lookY: showHolo ? -0.1 : 0.45 })}
      ${showHolo
        ? renderArm(p, 88, torsoY + 18, 68, torsoY + 40, 86, torsoY + 18, false, 'thumbsup')
        : renderArm(p, 88, torsoY + 18, 102, torsoY + 46, 120 - ripPull, torsoY + 34, false, 'normal')}
    `;
    speechY = headY - 56;
  } else if (posture === 'hug') {
    // Warm, affectionate hug leaning warmly toward Maggie at the front door!
    const sway = Math.sin(phase * 2.6) * 2.5;
    const torsoY = 106 + breath * 0.4;
    const headY = 74 + breath * 0.4;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130, torsoY + 16, 162, torsoY + 26, 186, torsoY + 20 + sway, true)}
      ${renderJeansPelvis(p, 110, 198)}
      ${renderLeg(p, 120, 198, 124, 246, 126, 295, true)}
      ${renderLeg(p, 98, 198, 94, 246, 92, 295, false)}
      ${renderHoodieTorso(p, 110, torsoY, 8 + sway * 0.4, 2)}
      ${renderKandyHead(p, { cx: 118, cy: headY, tilt: 7 + sway * 0.5, mood: 'fond', blink: 1 })}
      ${renderArm(p, 88, torsoY + 16, 134, torsoY + 34, 178, torsoY + 32 - sway, false)}
    `;
    speechY = headY - 56;
    speechX = 114;
  } else if (posture === 'sit_armchair_coffee') {
    // Relaxed in the navy armchair sipping a steaming coffee mug & smiling warmly while Maggie chats!
    const sip = Math.max(0, Math.sin(phase * 1.15)) * 18;
    const nod = Math.sin(phase * 2.2) * 3.5;
    const headY = 106 + breath * 0.5;
    bodySvg = `
      ${renderArm(p, 126, 152, 152, 174 - sip * 0.4, 168 - sip * 0.3, 154 - sip, true, 'coffee')}
      ${renderJeansPelvis(p, 104, 220)}
      ${renderLeg(p, 114, 220, 148, 228, 144, 288, true)}
      ${renderLeg(p, 96, 222, 132, 232, 126, 290, false)}
      ${renderHoodieTorso(p, 100, 134 + breath * 0.4, -5, -1)}
      ${renderKandyHead(p, { cx: 100, cy: headY, tilt: -2 + nod, mood: 'laugh', blink })}
      ${renderArm(p, 80, 154, 96, 192, 122, 192, false)}
    `;
    speechY = headY - 56;
    speechX = 102;
  } else if (posture === 'party_drink_smoke') {
    // Partying & dancing with best mate Gavin: frothy pint glass + cigarette + disco groove!!
    const beat = Math.sin(phase * 4.4);
    const bounce = Math.abs(beat) * 10;
    const sway = beat * 8;
    const torsoY = 106 - bounce;
    const headY = 74 - bounce;
    const cigHx = 66 + beat * 8;
    const cigHy = torsoY + 32 - Math.max(0, -beat) * 18;
    const smokeOff = (phase * 16) % 26;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="${(42 - bounce * 0.4).toFixed(1)}" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130 + sway * 0.4, torsoY + 18, 160, torsoY + 14 - Math.max(0, beat) * 14, 178, torsoY - 10 - Math.max(0, beat) * 20, true, 'pint')}
      ${renderJeansPelvis(p, 110 + sway * 0.3, 198 - bounce * 0.4)}
      ${renderLeg(p, 120 + sway * 0.3, 198 - bounce * 0.4, 134, 246, 136, 295 - Math.max(0, beat) * 8, true)}
      ${renderLeg(p, 98 + sway * 0.3, 198 - bounce * 0.4, 86, 246, 84, 295 - Math.max(0, -beat) * 8, false)}
      ${renderHoodieTorso(p, 110 + sway * 0.5, torsoY, sway * 0.9, sway * 0.3)}
      ${renderKandyHead(p, { cx: 114 + sway * 0.7, cy: headY, tilt: sway * 1.1, mood: 'laugh', blink })}
      ${renderArm(p, 88 + sway * 0.4, torsoY + 18, 68, torsoY + 42, cigHx, cigHy, false, 'cigarette')}
      <g fill="none" stroke="#dde3eb" stroke-width="2.4" stroke-linecap="round" opacity="0.78">
        <path d="M ${(cigHx + 22).toFixed(1)},${(cigHy - 10 - smokeOff * 0.65).toFixed(1)}
                 Q ${(cigHx + 28).toFixed(1)},${(cigHy - 20 - smokeOff * 0.65).toFixed(1)}
                   ${(cigHx + 21).toFixed(1)},${(cigHy - 30 - smokeOff * 0.65).toFixed(1)}"/>
      </g>
    `;
    speechY = headY - 56;
  } else if (posture === 'drunk_wander') {
    // Hilarious tipsy wobble & stagger for 30 seconds after Gavin crawls home — spinning dizzy stars & rosy blush!!
    const s = Math.sin(phase * 1.25);
    const wobble = Math.sin(phase * 2.1);
    const lean = wobble * 13;
    const stride = 20;
    const liftA = Math.max(0, Math.cos(phase * 1.25)) * 12;
    const liftB = Math.max(0, -Math.cos(phase * 1.25)) * 12;
    const torsoY = 108 + Math.abs(wobble) * 5;
    const headY = 76 + Math.abs(wobble) * 5;
    const starA1 = phase * 3.8;
    const starA2 = starA1 + 2.1;
    const starA3 = starA1 + 4.2;
    const scx = 114 + lean * 0.85;
    const scy = headY - 46;
    const starAt = (a, col) => {
      const sx = scx + Math.cos(a) * 28;
      const sy = scy + Math.sin(a) * 8;
      return `<path d="M ${sx.toFixed(1)},${(sy - 5).toFixed(1)} L ${(sx + 1.8).toFixed(1)},${(sy - 1.5).toFixed(1)} L ${(sx + 5.5).toFixed(1)},${sy.toFixed(1)} L ${(sx + 1.8).toFixed(1)},${(sy + 1.5).toFixed(1)} L ${sx.toFixed(1)},${(sy + 5).toFixed(1)} L ${(sx - 1.8).toFixed(1)},${(sy + 1.5).toFixed(1)} L ${(sx - 5.5).toFixed(1)},${sy.toFixed(1)} L ${(sx - 1.8).toFixed(1)},${(sy - 1.5).toFixed(1)} Z"
                    fill="${col}" stroke="${OUTLINE}" stroke-width="1.2"/>`;
    };

    bodySvg = `
      <ellipse cx="110" cy="297" rx="42" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130 + lean * 0.4, torsoY + 18, 160, torsoY + 34 + wobble * 14, 178, torsoY + 24 + wobble * 18, true)}
      ${renderJeansPelvis(p, 110 + lean * 0.3, 198)}
      ${renderLeg(p, 120 + lean * 0.2, 198, 114 - s * 11, 246 - liftB * 0.5, 114 - s * stride, 295 - liftB, true)}
      ${renderLeg(p, 98 + lean * 0.2, 198, 108 + s * 11, 246 - liftA * 0.5, 108 + s * stride, 295 - liftA, false)}
      ${renderHoodieTorso(p, 110 + lean * 0.45, torsoY, lean, wobble * 4)}
      ${renderKandyHead(p, { cx: 114 + lean * 0.8, cy: headY, tilt: lean * 1.2, mood: 'laugh', blink })}
      <!-- Rosy tipsy cheek blushes & spinning cartoon dizzy stars! -->
      <ellipse cx="${(100 + lean * 0.8).toFixed(1)}" cy="${(headY + 6).toFixed(1)}" rx="6.5" ry="3.8" fill="#f07e86" opacity="0.62"/>
      <ellipse cx="${(132 + lean * 0.8).toFixed(1)}" cy="${(headY + 6).toFixed(1)}" rx="6.5" ry="3.8" fill="#f07e86" opacity="0.62"/>
      <ellipse cx="${scx.toFixed(1)}" cy="${scy.toFixed(1)}" rx="28" ry="8" fill="none" stroke="#ffd84d" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.8"/>
      ${starAt(starA1, '#ffe14a')}
      ${starAt(starA2, '#ff7ec4')}
      ${starAt(starA3, '#5ae8ff')}
      ${renderArm(p, 88 + lean * 0.4, torsoY + 18, 60, torsoY + 34 - wobble * 14, 44, torsoY + 26 - wobble * 18, false)}
    `;
    speechY = headY - 68;
  } else if (posture === 'high_five') {
    // Cheerful front-door High Five with neighbour Lacy!
    const pop = Math.max(0, Math.sin(phase * 5.2)) * 8;
    const torsoY = 106 - pop;
    const headY = 74 - pop;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="${(40 - pop * 0.4).toFixed(1)}" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130, torsoY + 16, 158, torsoY - 12, 178, torsoY - 40 - pop * 0.4, true, 'high_five')}
      ${renderJeansPelvis(p, 110, 198 - pop * 0.4)}
      ${renderLeg(p, 120, 198 - pop * 0.4, 124, 246, 126, 295, true)}
      ${renderLeg(p, 98, 198 - pop * 0.4, 94, 246, 92, 295, false)}
      ${renderHoodieTorso(p, 110, torsoY, 6, 2)}
      ${renderKandyHead(p, { cx: 114, cy: headY, tilt: 4, mood: 'laugh', blink })}
      ${renderArm(p, 88, torsoY + 16, 74, torsoY + 46, 86, torsoY + 64, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'jp_bow') {
    // Respectful warm Japanese-style bow greeting for godson Max returning from Japan!
    const bowDepth = 20 + Math.sin(phase * 2.2) * 4;
    const torsoY = 106;
    const rad = (bowDepth * Math.PI) / 180;
    const shDx = Math.sin(rad) * 74;
    const shDy = 92 - Math.cos(rad) * 74;
    const headX = 106 + Math.sin(rad) * 116;
    const headY = (torsoY + 92) - Math.cos(rad) * 116;
    bodySvg = `
      <ellipse cx="110" cy="297" rx="40" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 106 + shDx + 14, torsoY + shDy + 4, 106 + shDx + 12, torsoY + shDy + 44, 126, 212, true)}
      ${renderJeansPelvis(p, 106, 198)}
      ${renderLeg(p, 116, 198, 118, 246, 120, 295, true)}
      ${renderLeg(p, 96, 198, 94, 246, 94, 295, false)}
      ${renderHoodieTorso(p, 106, torsoY, bowDepth, 4, true)}
      ${renderKandyHead(p, { cx: headX, cy: headY, tilt: bowDepth * 0.72, mood: 'happy', blink: 1, lookY: 0.8 })}
      ${renderArm(p, 106 + shDx - 16, torsoY + shDy + 6, 106 + shDx - 12, torsoY + shDy + 46, 106, 214, false)}
    `;
    speechY = headY - 58;
    speechX = headX;
  } else if (posture === 'armchair_game') {
    // Seated in the navy armchair mashing a video game controller defending Man Utd vs Max!
    const mash = Math.sin(phase * 9.5) * 4.5;
    const lean = 7 + Math.cos(phase * 3.0) * 3;
    const headY = 102 + breath * 0.5;
    bodySvg = `
      ${renderArm(p, 128, 150, 154, 174, 168, 168 + mash, true, 'gamepad')}
      ${renderJeansPelvis(p, 104, 220)}
      ${renderLeg(p, 114, 220, 148, 228, 144, 288, true)}
      ${renderLeg(p, 96, 222, 132, 232, 126, 290, false)}
      ${renderHoodieTorso(p, 104, 130 + breath * 0.4, lean, 1, true)}
      ${renderKandyHead(p, { cx: 116, cy: headY, tilt: lean * 0.5, mood: mood || 'laugh', blink, lookY: 0.15 })}
      ${renderArm(p, 94, 152, 122, 180, 154, 172 - mash * 0.6, false)}
    `;
    speechY = headY - 56;
    speechX = 114;
  } else if (posture === 'armchair_movie') {
    // Seated comfortably in the navy armchair eating popcorn & watching Marvel movies hyped for Doomsday!
    const munch = Math.max(0, Math.sin(phase * 2.1 + 1.2)) * 20;
    const headY = 106 + breath * 0.5;
    bodySvg = `
      ${renderArm(p, 126, 152, 152, 176, 164, 170, true, 'popcorn')}
      ${renderJeansPelvis(p, 104, 220)}
      ${renderLeg(p, 114, 220, 148, 228, 144, 288, true)}
      ${renderLeg(p, 96, 222, 132, 232, 126, 290, false)}
      ${renderHoodieTorso(p, 100, 134 + breath * 0.4, -5, -1)}
      ${renderKandyHead(p, { cx: 100, cy: headY, tilt: -3, mood: 'laugh', blink })}
      ${renderArm(p, 80, 154, 108, 180 - munch * 0.4, 130 - munch * 0.7, 166 - munch * 1.1, false)}
    `;
    speechY = headY - 56;
    speechX = 102;
  } else if (posture === 'armchair_wine') {
    // Seated comfortably in the navy armchair sipping ruby red wine & chatting warmly with sister Suky!
    const sip = Math.max(0, Math.sin(phase * 1.45)) * 14;
    const headY = 106 + breath * 0.5;
    bodySvg = `
      ${renderArm(p, 126, 152, 150, 174 - sip * 0.4, 166, 162 - sip, true, 'wine')}
      ${renderJeansPelvis(p, 104, 220)}
      ${renderLeg(p, 114, 220, 148, 228, 144, 288, true)}
      ${renderLeg(p, 96, 222, 132, 232, 126, 290, false)}
      ${renderHoodieTorso(p, 100, 134 + breath * 0.4, -4, -1)}
      ${renderKandyHead(p, { cx: 101, cy: headY, tilt: mood === 'fond' ? 3 : -2, mood, blink })}
      ${renderArm(p, 80, 154, 94, 190, 118, 194, false)}
    `;
    speechY = headY - 56;
    speechX = 102;
  } else if (posture === 'armchair_lego') {
    // Seated comfortably in the navy armchair snapping colourful LEGO flower bricks together with Lacy!
    const snap = Math.sin(phase * 4.5) * 6;
    const headY = 106 + breath * 0.5;
    bodySvg = `
      ${renderArm(p, 126, 152, 150, 174, 166 - snap * 0.5, 166, true, 'lego_brick')}
      ${renderJeansPelvis(p, 104, 220)}
      ${renderLeg(p, 114, 220, 148, 228, 144, 288, true)}
      ${renderLeg(p, 96, 222, 132, 232, 126, 290, false)}
      ${renderHoodieTorso(p, 100, 134 + breath * 0.4, -3, -1)}
      ${renderKandyHead(p, { cx: 102, cy: headY, tilt: 3, mood: 'laugh', blink, lookY: 0.35 })}
      ${renderArm(p, 80, 154, 112, 180, 146 + snap * 0.5, 170, false, 'lego_brick')}
    `;
    speechY = headY - 56;
    speechX = 102;
  } else if (posture === 'floor_puzzle') {
    // Sitting happily on the sunny living-room floor placing jigsaw puzzle pieces opposite Lacy!
    const place = Math.sin(phase * 3.8) * 7;
    const torsoY = 166 + breath * 0.4;
    const headY = 132 + breath * 0.4;
    bodySvg = `
      <ellipse cx="106" cy="296" rx="54" ry="8.5" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 126, torsoY + 16, 154, torsoY + 48, 178 + place, 282, true, 'puzzle_piece')}
      ${renderJeansPelvis(p, 100, 260)}
      ${renderLeg(p, 108, 260, 144, 280, 96, 292, true)}
      ${renderLeg(p, 92, 262, 130, 286, 78, 294, false)}
      ${renderHoodieTorso(p, 102, torsoY, 14, 2)}
      ${renderKandyHead(p, { cx: 112, cy: headY, tilt: 14, mood: 'laugh', blink, lookY: 0.7 })}
      ${renderArm(p, 86, torsoY + 18, 112, torsoY + 58, 148 - place * 0.4, 284, false)}
    `;
    speechY = headY - 56;
    speechX = 114;
  } else if (posture === 'vr_play') {
    // Playing VR headset co-op with Hope (sleek white-and-cyan VR visor + waving glowing controllers!)
    const waveA = Math.sin(phase * 4.4);
    const waveB = Math.cos(phase * 3.9);
    const dodge = Math.sin(phase * 2.1) * 7;
    const torsoY = 108 + Math.abs(waveA) * 4;
    const headY = 76 + Math.abs(waveA) * 4;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="42" ry="8" fill="${OUTLINE}" opacity="0.22"/>
      ${renderArm(p, 130, torsoY + 18, 158, torsoY + 16 + waveA * 18, 182, torsoY - 2 + waveA * 26, true, 'vr_ctrl')}
      ${renderJeansPelvis(p, 110 + dodge * 0.4, 198)}
      ${renderLeg(p, 120 + dodge * 0.3, 198, 134, 246, 138, 295, true)}
      ${renderLeg(p, 98 + dodge * 0.3, 198, 86, 246, 82, 295, false)}
      ${renderHoodieTorso(p, 110 + dodge * 0.5, torsoY, dodge * 1.0, -dodge * 0.4)}
      ${renderKandyHead(p, { cx: 114 + dodge * 0.7, cy: headY, tilt: dodge * 1.4, mood: 'laugh', blink, wearingVR: true })}
      ${renderArm(p, 88 + dodge * 0.4, torsoY + 18, 118, torsoY + 34 + waveB * 14, 154, torsoY + 24 + waveB * 22, false, 'vr_ctrl')}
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
