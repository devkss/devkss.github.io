// Articulated 2D Cel-Cartoon Adult Avatar Renderer for MAGGIE (68 yrs old, Milo's Mum — www.biddyboo.co.uk V1.11)
// Styled directly from Maggie's photos in matching Clean 90s Saturday-Morning Cel style:
//   - Warm shoulder-length golden-honey blonde hair framing her face with sunny highlights
//   - Warm sunlit tan complexion, bright blue-grey eyes, rosy cheeks, radiant welcoming smile & tiny silver earrings
//   - Gorgeous ocean-teal & cobalt blue V-neck knee-length floral dress with flutter sleeves & stylized blossoms
//   - Silver bangle bracelets, casual smartwatch, & comfy pastel-teal summer sandals
//   - Signature feature: Holds miniature cartoon MILO (blue-merle Chihuahua + turquoise bow tie!) snugly in one arm!
//   - Expressive animated postures: stand, walk, hug, make_tea, sofa_feet_up

(function (global) {

const OUTLINE = global.BiddyBoo.OUTLINE || '#2b1e15';

const MAGGIE_PALETTE = {
  skin: '#ebb190',
  skinLight: '#fbd0b4',
  skinDark: '#cc8f6d',
  blush: '#e88b8d',
  hair: '#d9ae67',
  hairLight: '#f0cf8b',
  hairDark: '#a87d3c',
  eye: '#5a7a94',
  dress: '#1e6386',
  dressLight: '#3388ad',
  dressDark: '#124059',
  petalLight: '#7cd0f0',
  petalMid: '#3a90c4',
  petalCream: '#eef7fc',
  sandal: '#59c7cc',
  sandalDark: '#369ca2',
  mug: '#fff6e8',
  mugAccent: '#58b4d8',
};

function renderMaggieSpeech(text, cx, cy, facing) {
  if (!text) return '';
  const padX = 14;
  const estW = Math.max(62, text.length * 9.0 + padX * 2);
  const h = 34;
  const x = cx - estW / 2;
  const y = cy - h;
  const fill = text.includes('♥') || text.includes('Milo') ? '#ffe8f1'
    : (text.includes('kitchen') || text.includes('quartz') || text.includes('taps') || text.includes('cupboards') || text.includes('penny')
      ? '#e8f7ff' : '#fff5c4');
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

// Miniature authentic cartoon MILO snuggled happily in Maggie's arm!!
// Blue-merle dappled fur, giant Chihuahua radar ears, turquoise bow tie & green bell, happy tail wag!
function renderHeldMilo(cx, cy, phase = 0, scale = 1.0) {
  const earBob = Math.sin(phase * 3.8) * 3.5;
  const tailWag = Math.sin(phase * 9.5) * 14;
  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${scale.toFixed(2)})">
      <!-- Happy wagging tiny blue-merle Chihuahua tail -->
      <path d="M -24,6 Q -34,${(-4 + tailWag * 0.4).toFixed(1)} -32,${(-14 + tailWag * 0.5).toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M -24,6 Q -34,${(-4 + tailWag * 0.4).toFixed(1)} -32,${(-14 + tailWag * 0.5).toFixed(1)}"
            fill="none" stroke="#9097a2" stroke-width="2.6" stroke-linecap="round"/>

      <!-- Cozy cradled blue-merle body & white chest -->
      <ellipse cx="-6" cy="11" rx="20" ry="12" fill="#9097a2" stroke="${OUTLINE}" stroke-width="2.2"/>
      <circle cx="-13" cy="9" r="4.5" fill="#3f4550" opacity="0.82"/>
      <circle cx="-3" cy="13" r="3.6" fill="#bbc2cc" opacity="0.85"/>
      <ellipse cx="9" cy="12" rx="7.5" ry="8" fill="#f6f2ea" stroke="${OUTLINE}" stroke-width="1.6"/>
      <!-- Little tan paws resting happily over Maggie's arm -->
      <ellipse cx="14" cy="18" rx="5.5" ry="3.5" fill="#d4ab7c" stroke="${OUTLINE}" stroke-width="1.8"/>
      <ellipse cx="3" cy="20" rx="5" ry="3.2" fill="#d4ab7c" stroke="${OUTLINE}" stroke-width="1.8"/>

      <!-- Signature Turquoise Collar, Jaunty Bow Tie & Green Bell! -->
      <path d="M 1,3 Q 9,8 16,4" fill="none" stroke="#1f9ea8" stroke-width="3.6" stroke-linecap="round"/>
      <g transform="translate(13, 8) rotate(8)">
        <polygon points="-7,-4 0,0 -7,4" fill="#36c2cc" stroke="${OUTLINE}" stroke-width="1.3" stroke-linejoin="round"/>
        <polygon points="7,-4 0,0 7,4" fill="#36c2cc" stroke="${OUTLINE}" stroke-width="1.3" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="2.2" fill="#ec6d88" stroke="${OUTLINE}" stroke-width="1.1"/>
        <circle cx="0" cy="4.2" r="2.2" fill="#32b85c" stroke="${OUTLINE}" stroke-width="1.1"/>
      </g>

      <!-- Big Iconic Chihuahua Radar Ears & Adorable Head -->
      <g transform="translate(11, -7) rotate(${(-4 + earBob * 0.6).toFixed(1)})">
        <!-- Back radar ear -->
        <path d="M -5,-8 L -17,-26 L 3,-15 Z" fill="#3f4550" stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M -6,-10 L -13,-21 L 0,-14 Z" fill="#d8a898"/>
        <!-- Front radar ear -->
        <path d="M 4,-9 L 17,-27 L 13,-5 Z" fill="#9097a2" stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 6,-10 L 14,-21 L 11,-7 Z" fill="#d8a898"/>
        <!-- Rounded Chihuahua head with merle patch & tan cheeks -->
        <ellipse cx="2" cy="-2" rx="12.5" ry="11" fill="#9097a2" stroke="${OUTLINE}" stroke-width="2.2"/>
        <path d="M -9,-5 C -7,-12 0,-13 4,-7 C 1,-3 -5,-2 -9,-5 Z" fill="#3f4550"/>
        <ellipse cx="9" cy="2" rx="6.5" ry="4.8" fill="#d4ab7c"/>
        <ellipse cx="-2" cy="3" rx="4.5" ry="3.5" fill="#d4ab7c"/>
        <!-- Glossy happy dark eyes -->
        <circle cx="-1" cy="-2.5" r="2.4" fill="#241914"/>
        <circle cx="7.5" cy="-2.5" r="2.4" fill="#241914"/>
        <circle cx="-1.6" cy="-3.3" r="0.9" fill="#ffffff"/>
        <circle cx="6.9" cy="-3.3" r="0.9" fill="#ffffff"/>
        <!-- Shiny button nose & happy tiny pink tongue! -->
        <ellipse cx="11.5" cy="1" rx="2.8" ry="2.1" fill="#1e1918"/>
        <path d="M 7,4 Q 10,7 12,4" fill="none" stroke="${OUTLINE}" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse cx="9.8" cy="6.6" rx="2.3" ry="2.8" fill="#f0748c" stroke="${OUTLINE}" stroke-width="1.1"/>
      </g>
    </g>
  `;
}

// Maggie's warm, radiant cel-cartoon head with flowing shoulder-length honey-blonde hair!
function renderMaggieHead(opts) {
  const { cx, cy, tilt = 0, mood = 'happy', blink = 0, lookY = 0, hairSway = 0 } = opts;
  const p = MAGGIE_PALETTE;
  const mouthOpen = mood === 'laugh' || mood === 'excited' || mood === 'talk' || mood === 'happy';

  const eyesSvg = blink > 0.5
    ? `<path d="M -15,-3 Q -9,-7 -3,-3 M 6,-3 Q 12,-7 18,-3" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>`
    : `
      <ellipse cx="-8.5" cy="-4" rx="6.2" ry="6.8" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.9"/>
      <ellipse cx="12.5" cy="-4" rx="6.2" ry="6.8" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.9"/>
      <circle cx="-7.2" cy="${(-3.8 + lookY * 1.8).toFixed(1)}" r="3.6" fill="${p.eye}" stroke="${OUTLINE}" stroke-width="1.2"/>
      <circle cx="13.8" cy="${(-3.8 + lookY * 1.8).toFixed(1)}" r="3.6" fill="${p.eye}" stroke="${OUTLINE}" stroke-width="1.2"/>
      <circle cx="-7.0" cy="${(-3.8 + lookY * 1.8).toFixed(1)}" r="1.8" fill="#1e1b1c"/>
      <circle cx="14.0" cy="${(-3.8 + lookY * 1.8).toFixed(1)}" r="1.8" fill="#1e1b1c"/>
      <circle cx="-8.5" cy="${(-5.6 + lookY * 1.8).toFixed(1)}" r="1.5" fill="#ffffff"/>
      <circle cx="12.5" cy="${(-5.6 + lookY * 1.8).toFixed(1)}" r="1.5" fill="#ffffff"/>
      <!-- Warm gentle outer eye smile crinkles -->
      <path d="M -16,-2.5 Q -18.5,-1 -16.5,1 M 19.5,-2.5 Q 22,-1 20,1" fill="none" stroke="${p.skinDark}" stroke-width="1.4" stroke-linecap="round"/>
    `;

  const mouthSvg = mouthOpen
    ? `
      <path d="M -10,12 Q 2,15.5 14,12 C 13,20.5 7.5,24 2,24 C -4.5,24 -10,19.5 -10,12 Z"
            fill="#8b3440" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M -8.5,12.8 Q 2,15.2 12.5,12.8 L 11.4,16.4 Q 2,17.8 -7.4,16.4 Z" fill="#ffffff"/>
    `
    : `<path d="M -8,13.5 Q 2,20 12,13.5" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>`;

  return `
    <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Flowing golden-honey blonde back hair cascading down past shoulders! -->
      <g transform="rotate(${(hairSway * 0.5).toFixed(1)})">
        <path d="M -30,-16 C -38,6 -38,38 -30,58 C -20,64 -6,62 6,58 C 20,62 32,58 34,42 C 36,18 32,-12 24,-26 C 14,-44 -18,-44 -30,-16 Z"
              fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M -28,6 C -31,24 -30,42 -24,52 M 26,8 C 29,24 28,38 24,48"
              fill="none" stroke="${p.hairDark}" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
        <path d="M -22,-22 C -26,0 -26,24 -22,42" fill="none" stroke="${p.hairLight}" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
      </g>

      <!-- Neck -->
      <rect x="-9" y="23" width="18" height="18" rx="5.5" fill="${p.skinDark}" stroke="${OUTLINE}" stroke-width="2.4"/>

      <!-- Left ear + cute tiny silver dangle earring -->
      <ellipse cx="-24" cy="3" rx="5.5" ry="7.8" fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.3"/>
      <circle cx="-24" cy="13.5" r="2.5" fill="#e6eef5" stroke="${OUTLINE}" stroke-width="1.3"/>

      <!-- Warm friendly face silhouette -->
      <path d="M -24,-8 C -25,-31 -12,-42 2,-41 C 16,-40 26,-29 26,-8 C 26,14 17,31 2,32 C -13,31 -23,15 -24,-8 Z"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Warm sunlit forehead & rosy cheeks -->
      <ellipse cx="3" cy="-26" rx="12" ry="6" fill="${p.skinLight}" opacity="0.5"/>
      <ellipse cx="-14.5" cy="7" rx="6.6" ry="4.1" fill="${p.blush}" opacity="0.52"/>
      <ellipse cx="17.5" cy="7" rx="6.0" ry="3.9" fill="${p.blush}" opacity="0.48"/>

      <!-- Soft golden-blonde parted bangs sweeping smoothly down either side of face -->
      <path d="M -26,-10 C -28,-32 -14,-46 3,-46 C 18,-46 28,-33 28,-14
               C 25,-26 16,-33 4,-33 C -7,-32 -16,-24 -20,-8 C -21,8 -22,26 -26,42
               C -31,26 -30,4 -26,-10 Z"
            fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M -18,-34 C -5,-42 11,-41 20,-32" fill="none" stroke="${p.hairLight}" stroke-width="3.6" stroke-linecap="round" opacity="0.82"/>
      <!-- Front golden lock sweeping down right cheek -->
      <path d="M 24,-18 C 29,-2 30,22 25,44 C 21,32 21,14 20,-4 Z"
            fill="${p.hair}" stroke="${OUTLINE}" stroke-width="2.3" stroke-linejoin="round"/>

      <!-- Warm light-brown brows -->
      <path d="M -15.5,-15.5 Q -8.5,-19.5 -2,-15.5" fill="none" stroke="${p.hairDark}" stroke-width="2.7" stroke-linecap="round"/>
      <path d="M 6,-15.5 Q 13,-19.5 19.5,-15" fill="none" stroke="${p.hairDark}" stroke-width="2.7" stroke-linecap="round"/>

      ${eyesSvg}

      <!-- Soft rounded nose -->
      <path d="M 2,-2 C 5.5,1.5 6.8,5 4.2,7.2 C 2.4,8.6 -0.5,7.8 -1.2,6.2"
            fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>

      ${mouthSvg}
    </g>
  `;
}

// Gorgeous Blue Floral V-Neck Dress (ocean-teal & cobalt base with crisp cartoon floral print!)
function renderMaggieDress(tx, ty, lean = 0, skirtSway = 0, isSeated = false) {
  const p = MAGGIE_PALETTE;
  const dressPath = isSeated
    ? `M -24,6 C -28,28 -30,58 -28,84 C -10,92 18,92 34,82 C 32,56 30,26 24,6 C 14,-2 -14,-2 -24,6 Z`
    : `M -24,6 C -27,26 -29,50 -36,${(118 + skirtSway * 0.4).toFixed(1)}
       Q ${(skirtSway * 0.8).toFixed(1)},${(128).toFixed(1)} ${(36 + skirtSway * 0.5).toFixed(1)},${(116 - skirtSway * 0.3).toFixed(1)}
       C 30,52 28,26 24,6 C 14,-2 -14,-2 -24,6 Z`;

  return `
    <g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${lean.toFixed(1)})">
      <defs>
        <clipPath id="maggieDressClip_${Math.round(tx)}_${Math.round(ty)}">
          <path d="${dressPath}"/>
        </clipPath>
      </defs>
      <!-- Main rich ocean-teal blue dress body -->
      <path d="${dressPath}" fill="${p.dress}"/>

      <!-- Soft cel highlight & stylized blue/periwinkle/cream floral print clipped cleanly inside dress! -->
      <g clip-path="url(#maggieDressClip_${Math.round(tx)}_${Math.round(ty)})">
        <path d="M -22,6 C -24,38 -25,78 -28,120 L -6,120 C -9,78 -8,38 -6,6 Z" fill="${p.dressLight}" opacity="0.45"/>
        <!-- Stylized cartoon floral blossoms & botanical leaves matching Maggie's blue floral dress -->
        <g opacity="0.92">
          <!-- Blossom 1 (upper left) -->
          <g transform="translate(-14, 34) scale(0.85)">
            <circle cx="-5" cy="-2" r="4.5" fill="${p.petalLight}"/><circle cx="5" cy="-2" r="4.5" fill="${p.petalLight}"/>
            <circle cx="-3" cy="5" r="4.5" fill="${p.petalMid}"/><circle cx="3" cy="5" r="4.5" fill="${p.petalMid}"/>
            <circle cx="0" cy="-6" r="4.5" fill="${p.petalCream}"/>
            <circle cx="0" cy="0.5" r="2.8" fill="${p.dressDark}"/>
          </g>
          <!-- Blossom 2 (mid right) -->
          <g transform="translate(15, 48) scale(0.95)">
            <circle cx="-5" cy="-2" r="4.8" fill="${p.petalCream}"/><circle cx="5" cy="-2" r="4.8" fill="${p.petalLight}"/>
            <circle cx="-3" cy="5" r="4.8" fill="${p.petalLight}"/><circle cx="3" cy="5" r="4.8" fill="${p.petalMid}"/>
            <circle cx="0" cy="-6" r="4.6" fill="${p.petalLight}"/>
            <circle cx="0" cy="0.5" r="2.8" fill="${p.dressDark}"/>
          </g>
          <!-- Blossom 3 (center waist) -->
          <g transform="translate(-4, 68) scale(0.85)">
            <circle cx="-5" cy="-2" r="4.5" fill="${p.petalLight}"/><circle cx="5" cy="-2" r="4.5" fill="${p.petalCream}"/>
            <circle cx="-3" cy="5" r="4.5" fill="${p.petalMid}"/><circle cx="3" cy="5" r="4.5" fill="${p.petalLight}"/>
            <circle cx="0" cy="-6" r="4.5" fill="${p.petalLight}"/>
            <circle cx="0" cy="0.5" r="2.6" fill="${p.dressDark}"/>
          </g>
          <!-- Blossom 4 & 5 (skirt hem flowers) -->
          <g transform="translate(-19, 98) scale(0.95)">
            <circle cx="-5" cy="-2" r="4.6" fill="${p.petalCream}"/><circle cx="5" cy="-2" r="4.6" fill="${p.petalLight}"/>
            <circle cx="-3" cy="5" r="4.6" fill="${p.petalLight}"/><circle cx="3" cy="5" r="4.6" fill="${p.petalMid}"/>
            <circle cx="0" cy="0.5" r="2.7" fill="${p.dressDark}"/>
          </g>
          <g transform="translate(17, 94) scale(0.9)">
            <circle cx="-5" cy="-2" r="4.6" fill="${p.petalLight}"/><circle cx="5" cy="-2" r="4.6" fill="${p.petalCream}"/>
            <circle cx="-3" cy="5" r="4.6" fill="${p.petalMid}"/><circle cx="3" cy="5" r="4.6" fill="${p.petalLight}"/>
            <circle cx="0" cy="0.5" r="2.7" fill="${p.dressDark}"/>
          </g>
          <!-- Delicate botanical leaf sprigs & tiny white dots -->
          <path d="M -22,58 Q -15,54 -11,62 M 8,24 Q 16,20 20,28 M 2,84 Q 10,80 14,88 M -24,80 Q -17,76 -12,82"
                fill="none" stroke="#85e0e8" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
          <circle cx="-6" cy="48" r="1.8" fill="#ffffff"/><circle cx="22" cy="70" r="1.8" fill="#ffffff"/>
          <circle cx="-18" cy="74" r="1.6" fill="#ffffff"/><circle cx="4" cy="108" r="1.8" fill="#ffffff"/>
        </g>
        <!-- Subtle cinched empire waist seam -->
        <path d="M -26,56 Q 0,62 26,56" fill="none" stroke="${p.dressDark}" stroke-width="2.2" opacity="0.6"/>
      </g>

      <!-- Crisp cel dress outline -->
      <path d="${dressPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
      <!-- Flattering V-neckline skin cutout -->
      <polygon points="-12,1 12,1 0,24" fill="${p.skin}" stroke="${OUTLINE}" stroke-width="2.3" stroke-linejoin="round"/>
      <!-- Subtle silver necklace sparkle -->
      <path d="M -9,4 Q 0,14 9,4" fill="none" stroke="#eef4fa" stroke-width="1.7" stroke-linecap="round"/>
    </g>
  `;
}

// Maggie's flutter-sleeve arm (short floral sleeve + sunlit skin forearm + silver bangles/watch + optional steaming teacup!)
function renderMaggieArm(sx, sy, ex, ey, hx, hy, isFar = false, handStyle = 'normal') {
  const p = MAGGIE_PALETTE;
  const skin = isFar ? p.skinDark : p.skin;
  const sleeve = isFar ? p.dressDark : p.dress;

  // Midpoint for short flutter sleeve end
  const mx = sx + (ex - sx) * 0.62;
  const my = sy + (ey - sy) * 0.62;

  let handExtra = '';
  if (handStyle === 'tea') {
    // Cozy steaming porcelain teacup with delicate teal stripe!
    handExtra = `
      <g transform="translate(${(hx + 8).toFixed(1)}, ${(hy - 4).toFixed(1)})">
        <path d="M 8,-5 C 15,-5 15,6 8,6" fill="none" stroke="${OUTLINE}" stroke-width="2.4"/>
        <rect x="-8" y="-9" width="17" height="18" rx="3.5" fill="${p.mug}" stroke="${OUTLINE}" stroke-width="2.2"/>
        <rect x="-7" y="-2" width="15" height="4.5" fill="${p.mugAccent}" opacity="0.85"/>
        <!-- Tea bag tag dangling cutely over the rim! -->
        <path d="M -3,-9 L -4,1" stroke="#b89872" stroke-width="1.3"/>
        <rect x="-6.5" y="1" width="5" height="5" rx="1" fill="#e65353" stroke="${OUTLINE}" stroke-width="1"/>
        <!-- Gentle steam wisps -->
        <path d="M -3,-13 Q -6,-19 -2,-24 M 4,-13 Q 7,-19 3,-25" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.78"/>
      </g>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.4" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>
    `;
  } else {
    handExtra = `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6.4" fill="${skin}" stroke="${OUTLINE}" stroke-width="2.1"/>`;
  }

  return `
    <g>
      <!-- Bare forearm & upper arm -->
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="16.2" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${ex.toFixed(1)},${ey.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}"
            fill="none" stroke="${skin}" stroke-width="11.4" stroke-linecap="round"/>
      <!-- Short blue floral flutter sleeve -->
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} L ${mx.toFixed(1)},${my.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="19.5" stroke-linecap="round"/>
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} L ${mx.toFixed(1)},${my.toFixed(1)}"
            fill="none" stroke="${sleeve}" stroke-width="14.5" stroke-linecap="round"/>
      <!-- Silver bangles on near wrist (or dark smartwatch on far wrist — authentic from photos!) -->
      ${isFar
        ? `<circle cx="${(hx - (hx - ex) * 0.16).toFixed(1)}" cy="${(hy - (hy - ey) * 0.16).toFixed(1)}" r="5.5" fill="#2d343e" stroke="${OUTLINE}" stroke-width="1.6"/>`
        : `<circle cx="${(hx - (hx - ex) * 0.16).toFixed(1)}" cy="${(hy - (hy - ey) * 0.16).toFixed(1)}" r="6.2" fill="none" stroke="#e4edf5" stroke-width="2.4"/>`}
      ${handExtra}
    </g>
  `;
}

// Sunlit tanned legs + comfy light-teal summer sandals (matching photo 6!)
function renderMaggieLeg(hx, hy, kx, ky, fx, fy, isFar = false, footAngle = 0) {
  const p = MAGGIE_PALETTE;
  const skin = isFar ? p.skinDark : p.skin;
  const sandal = isFar ? p.sandalDark : p.sandal;
  return `
    <g>
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} Q ${kx.toFixed(1)},${ky.toFixed(1)} ${fx.toFixed(1)},${(fy - 7).toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="17.5" stroke-linecap="round"/>
      <path d="M ${hx.toFixed(1)},${hy.toFixed(1)} Q ${kx.toFixed(1)},${ky.toFixed(1)} ${fx.toFixed(1)},${(fy - 7).toFixed(1)}"
            fill="none" stroke="${skin}" stroke-width="12.8" stroke-linecap="round"/>
      <g transform="translate(${fx.toFixed(1)}, ${fy.toFixed(1)}) rotate(${footAngle.toFixed(1)})">
        <!-- Comfy casual teal summer sandal with cork sole -->
        <path d="M -9,-2 L 15,-2 C 18,-2 18,3 14,3.5 L -9,3.5 C -12,3.5 -12,-2 -9,-2 Z"
              fill="#d6b48c" stroke="${OUTLINE}" stroke-width="2"/>
        <path d="M -4,-7 C 3,-9 10,-7 11,-2 L -3,-2 Z"
              fill="${sandal}" stroke="${OUTLINE}" stroke-width="1.9" stroke-linejoin="round"/>
      </g>
    </g>
  `;
}

function renderMaggieSVG(pose = {}) {
  const {
    posture = 'stand', // 'stand' | 'walk' | 'hug' | 'make_tea' | 'sofa_feet_up'
    mood = 'happy',
    phase = 0,
    facing = 1,
    blink = 0,
    speech = '',
    holding = '',      // '' | 'tea'
    holdingMilo = false,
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
    const stride = 24;
    const liftA = Math.max(0, c) * 13;
    const liftB = Math.max(0, -c) * 13;
    const torsoY = 112 - bob;
    const headY = 78 - bob;
    const hipY = 208 - bob;

    const farArm = holding === 'tea'
      ? renderMaggieArm(128, torsoY + 14, 152, torsoY + 38, 166, torsoY + 26, true, 'tea')
      : renderMaggieArm(128, torsoY + 14, 134 - s * 10, torsoY + 46, 132 - s * 20, torsoY + 72, true);

    const nearArm = holdingMilo
      ? `
        ${renderHeldMilo(124, torsoY + 42, phase, 0.96)}
        ${renderMaggieArm(90, torsoY + 14, 96, torsoY + 52, 132, torsoY + 54, false)}
      `
      : renderMaggieArm(90, torsoY + 14, 86 + s * 10, torsoY + 46, 90 + s * 20, torsoY + 72, false);

    bodySvg = `
      <ellipse cx="110" cy="297" rx="38" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${farArm}
      ${renderMaggieLeg(118, hipY, 112 - s * 12 + 4, 250 - liftB * 0.5, 110 - s * stride, 294 - liftB, true)}
      ${renderMaggieLeg(100, hipY, 110 + s * 12 + 4, 250 - liftA * 0.5, 110 + s * stride, 294 - liftA, false)}
      ${renderMaggieDress(110, torsoY, 3, s * 6, false)}
      ${renderMaggieHead({ cx: 112, cy: headY, tilt: 2 + s * 2, mood: 'happy', blink, hairSway: -s * 8 })}
      ${nearArm}
    `;
    speechY = headY - 56;
  } else if (posture === 'hug') {
    // Warm, affectionate welcome hug leaning slightly toward Kandy!
    const sway = Math.sin(phase * 2.6) * 2.5;
    const torsoY = 112 + breath * 0.4;
    const headY = 78 + breath * 0.4;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="38" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${renderMaggieArm(126, torsoY + 14, 158, torsoY + 26, 182, torsoY + 22 + sway, true)}
      ${renderMaggieLeg(118, 210, 124, 252, 126, 294, true)}
      ${renderMaggieLeg(100, 210, 96, 252, 92, 294, false)}
      ${renderMaggieDress(110, torsoY, 8 + sway * 0.4, 2, false)}
      ${renderMaggieHead({ cx: 118, cy: headY, tilt: 8 + sway * 0.6, mood: 'laugh', blink: 1, hairSway: 4 })}
      ${renderMaggieArm(92, torsoY + 14, 134, torsoY + 34, 174, torsoY + 32 - sway, false)}
    `;
    speechY = headY - 56;
    speechX = 116;
  } else if (posture === 'make_tea') {
    // Standing happily at the kitchen kettle brewing tea while cradling Milo in one arm!
    const pour = Math.sin(phase * 2.6) * 6;
    const torsoY = 112 + breath * 0.4;
    const headY = 78 + breath * 0.4;

    bodySvg = `
      <ellipse cx="110" cy="297" rx="38" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${renderMaggieArm(128, torsoY + 14, 156, torsoY + 28 + pour * 0.5, 176, torsoY + 14 + pour, true, 'tea')}
      ${renderMaggieLeg(118, 210, 122, 252, 124, 294, true)}
      ${renderMaggieLeg(100, 210, 98, 252, 96, 294, false)}
      ${renderMaggieDress(110, torsoY, 4, 0, false)}
      ${renderMaggieHead({ cx: 113, cy: headY, tilt: 4, mood: 'happy', blink, lookY: 0.25 })}
      ${holdingMilo ? renderHeldMilo(118, torsoY + 44, phase, 0.96) : ''}
      ${renderMaggieArm(90, torsoY + 14, 92, torsoY + 54, 126, torsoY + 56, false)}
    `;
    speechY = headY - 56;
  } else if (posture === 'sofa_feet_up') {
    // Signature pose: Relaxed on the navy sofa with legs stretched comfortably UP onto the wooden coffee table,
    // Milo snuggled peacefully in one arm, raising her steaming teacup & excitedly chatting about her new expensive kitchen!!
    const chatGest = Math.sin(phase * 3.4) * 9;
    const sip = Math.max(0, Math.sin(phase * 1.1)) * 12;
    const torsoY = 128 + breath * 0.4;
    const headY = 96 + breath * 0.4;

    bodySvg = `
      <!-- Far arm gesturing happily with her steaming cup of tea! -->
      ${renderMaggieArm(122, torsoY + 16, 154, torsoY + 24 - sip * 0.5, 172 - sip * 0.3, torsoY + 4 - sip + chatGest * 0.5, true, 'tea')}
      <!-- Stretched-out legs kicked up comfortably RIGHT ON TOP of the wooden coffee table!! -->
      ${renderMaggieLeg(116, 214, 178, 210, 240, 224, true, -26)}
      ${renderMaggieLeg(102, 216, 168, 204, 230, 216, false, -30)}
      <!-- Seated blue floral dress draped naturally over hips -->
      ${renderMaggieDress(100, torsoY, -10, 0, true)}
      <!-- Animated joyful head chatting animatedly about her new kitchen! -->
      ${renderMaggieHead({ cx: 99, cy: headY, tilt: -5 + chatGest * 0.35, mood: 'laugh', blink, hairSway: -3 })}
      <!-- Beloved Milo nestled securely in Maggie's near arm! -->
      ${holdingMilo ? renderHeldMilo(118, torsoY + 46, phase, 0.96) : ''}
      ${renderMaggieArm(82, torsoY + 18, 92, torsoY + 56, 128, torsoY + 58, false)}
    `;
    speechY = headY - 56;
    speechX = 104;
  } else {
    // DEFAULT 'stand': Warm smiling Maggie (with optional held Milo & steaming teacup!)
    const torsoY = 112 + breath * 0.4;
    const headY = 78 + breath * 0.4;

    const farArm = holding === 'tea'
      ? renderMaggieArm(128, torsoY + 14, 152, torsoY + 34, 168, torsoY + 18, true, 'tea')
      : renderMaggieArm(128, torsoY + 14, 138, torsoY + 48, 134, torsoY + 78, true);

    const nearArm = holdingMilo
      ? `
        ${renderHeldMilo(122, torsoY + 44, phase, 0.96)}
        ${renderMaggieArm(90, torsoY + 14, 94, torsoY + 54, 130, torsoY + 56, false)}
      `
      : renderMaggieArm(90, torsoY + 14, 82, torsoY + 48, 86, torsoY + 78, false);

    bodySvg = `
      <ellipse cx="110" cy="297" rx="38" ry="7.5" fill="${OUTLINE}" opacity="0.22"/>
      ${farArm}
      ${renderMaggieLeg(118, 210, 122, 252, 124, 294, true)}
      ${renderMaggieLeg(100, 210, 98, 252, 96, 294, false)}
      ${renderMaggieDress(110, torsoY, 0, 0, false)}
      ${renderMaggieHead({ cx: 112, cy: headY, tilt: Math.sin(phase * 0.85) * 1.8, mood, blink, hairSway: Math.sin(phase) * 2.5 })}
      ${nearArm}
    `;
    speechY = headY - 56;
  }

  const speechSvg = renderMaggieSpeech(speech, speechX, speechY, facing);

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
global.BiddyBoo.renderMaggieSVG = renderMaggieSVG;
})(window);
