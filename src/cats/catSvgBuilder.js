// Articulated 2D Saturday-Morning Cel-Cartoon Cat Rig Renderer
// Hand-crafted organic feline anatomy tailored to Rani, Raja & Billie.

(function (global) {
const { CAT_PROFILES, OUTLINE } = global.BiddyBoo;

let _uidCounter = 0;

// Dainty sparkling golden royal tiara perched snugly between Rani's ears
function renderTiara(x, y, tilt = 0, glint = 0) {
  const sparkleScale = 0.8 + 0.3 * Math.sin(glint * 2.2);
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <path d="M -12,2.5 L -14,-7 L -6,-2 L 0,-12.5 L 6,-2 L 14,-7 L 12,2.5 Q 0,5.2 -12,2.5 Z"
            fill="#ffd648" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M -11,1.6 Q 0,4.2 11,1.6 L 11.8,-0.8 Q 0,1.6 -11.8,-0.8 Z" fill="#e59c18"/>
      <circle cx="-14" cy="-7.8" r="2.0" fill="#fff2a6" stroke="${OUTLINE}" stroke-width="1.5"/>
      <circle cx="0" cy="-13.4" r="2.5" fill="#fff2a6" stroke="${OUTLINE}" stroke-width="1.6"/>
      <circle cx="14" cy="-7.8" r="2.0" fill="#fff2a6" stroke="${OUTLINE}" stroke-width="1.5"/>
      <!-- Center ruby jewel -->
      <polygon points="0,-7.6 3.1,-3.8 0,-0.4 -3.1,-3.8" fill="#eb3b67" stroke="${OUTLINE}" stroke-width="1.3"/>
      <polygon points="-0.6,-6.5 1.1,-4.4 -0.6,-3.5" fill="#ffb0c4"/>
      <g transform="translate(10, -12.5) scale(${sparkleScale.toFixed(2)})" opacity="0.92">
        <path d="M 0,-4 L 1.0,-1.0 L 4,0 L 1.0,1.0 L 0,4 L -1.0,1.0 L -4,0 L -1.0,-1.0 Z" fill="#fff8c4"/>
      </g>
    </g>
  `;
}

// Warm luminous floating golden halo for Raja & Billie
function renderHalo(x, y, tilt = 0, bob = 0) {
  const hy = y + Math.sin(bob) * 2.2;
  return `
    <g transform="translate(${x.toFixed(1)}, ${hy.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <ellipse cx="0" cy="0" rx="20" ry="6.2" fill="none" stroke="#ffe775" stroke-width="7.5" opacity="0.38"/>
      <ellipse cx="0" cy="0" rx="17.5" ry="4.7" fill="none" stroke="${OUTLINE}" stroke-width="5.2"/>
      <ellipse cx="0" cy="0" rx="17.5" ry="4.7" fill="none" stroke="#ffe156" stroke-width="3.0"/>
      <path d="M -11.5,-2.5 Q 0,-5.1 11.5,-2.5" fill="none" stroke="#fffbe0" stroke-width="1.3" stroke-linecap="round"/>
    </g>
  `;
}

// Small sweet cel-shaded white angel wing (properly proportioned small wings!)
function renderAngelWing(x, y, angleDeg = 0, scale = 0.78, isFar = false) {
  const fillMain = isFar ? '#e2edf7' : '#ffffff';
  const fillShade = isFar ? '#bfd5eb' : '#d5e7f8';
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angleDeg.toFixed(1)}) scale(${scale.toFixed(2)})">
      <path d="M 0,0 C -7,-11 -20,-19 -27,-13 C -30,-10 -25,-4 -19,-3 C -25,-1 -27,4 -21,6 C -17,7 -14,5 -11,4 C -15,7 -14,11 -8,11 C -3,11 1,6 2,2 Z"
            fill="${fillMain}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M -2,1.5 C -8,4.2 -14,4.2 -19,2.2 C -15,6.8 -9,8.8 -3.5,7.8 C 0,6.8 1,3.5 1,1.5 Z" fill="${fillShade}"/>
      <path d="M -11,-6 Q -17,-9 -22,-8" fill="none" stroke="${OUTLINE}" stroke-width="1.4" stroke-linecap="round" opacity="0.58"/>
      <path d="M -9,-0.5 Q -15,-0.5 -19,1" fill="none" stroke="${OUTLINE}" stroke-width="1.4" stroke-linecap="round" opacity="0.58"/>
    </g>
  `;
}

// Articulated curved feline tail (with soft organic plume for Rani, ringed black-tip for Raja, plush black for Billie)
function renderTail(profile, x, y, posture, phase, mood) {
  const p = profile.palette;
  const id = profile.id;

  if (posture === 'sleep') {
    if (id === 'rani') {
      return `
        <g>
          <path d="M 62,150 C 48,160 60,170 92,167 C 111,165 122,159 125,152 C 127,146 118,144 109,148 C 94,154 80,154 71,146 Z"
                fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
          <path d="M 101,152 C 111,149 121,146 123,152 C 122,159 111,164 98,165 Z" fill="${p.darkPatch}"/>
          <path d="M 70,157 Q 89,162 106,156" fill="none" stroke="${p.baseLight}" stroke-width="3.0" stroke-linecap="round" opacity="0.72"/>
        </g>
      `;
    }
    if (id === 'raja') {
      return `
        <g>
          <path d="M 64,153 C 56,163 70,169 101,166 C 115,164 123,160 124,154 C 124,150 116,151 105,154 C 90,158 76,156 70,149 Z"
                fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M 78,156 L 76,165 M 90,156 L 89,165 M 102,155 L 102,164" stroke="${p.stripe}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M 110,153 C 118,150 124,152 123,156 C 122,161 116,163 110,164 Z" fill="${p.tailTip}"/>
        </g>
      `;
    }
    return `
      <g>
        <path d="M 61,152 C 52,163 66,170 100,167 C 116,165 125,159 125,153 C 125,148 115,149 103,153 C 87,157 74,156 68,148 Z"
              fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M 72,159 Q 92,163 111,157" fill="none" stroke="${p.baseLight}" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
      </g>
    `;
  }

  if (posture === 'sit') {
    const wag = Math.sin(phase * 1.4) * 5;
    if (id === 'billie') {
      // Iconic Billie pose (Photo 1): thick velvety black tail wrapped neatly around his front toes!
      return `
        <g>
          <path d="M 74,154 C 60,161 70,171 102,170 C 122,169 138,167 142,160 C 145,155 135,152 122,157 C 108,161 90,161 82,153 Z"
                fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
          <path d="M 86,164 Q 108,167 130,162" fill="none" stroke="${p.baseLight}" stroke-width="2.8" stroke-linecap="round" opacity="0.82"/>
        </g>
      `;
    }
    if (id === 'rani') {
      // Luxurious fluffy tortie plume tail curving gracefully up behind her haunch!
      const tx = 36 + wag * 0.65;
      const ty = 109 - wag * 0.45;
      return `
        <g>
          <path d="M 76,152 C 50,156 30,141 ${tx.toFixed(1)},${ty.toFixed(1)} C ${(tx - 5).toFixed(1)},${(ty - 17).toFixed(1)} ${(tx + 15).toFixed(1)},${(ty - 21).toFixed(1)} ${(tx + 23).toFixed(1)},${(ty - 5).toFixed(1)} C 54,124 62,137 78,139 Z"
                fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
          <path d="M ${(tx + 1).toFixed(1)},${(ty + 4).toFixed(1)} C ${(tx - 4).toFixed(1)},${(ty - 12).toFixed(1)} ${(tx + 11).toFixed(1)},${(ty - 18).toFixed(1)} ${(tx + 20).toFixed(1)},${(ty - 5).toFixed(1)} C ${(tx + 16).toFixed(1)},${(ty + 3).toFixed(1)} ${(tx + 8).toFixed(1)},${(ty + 6).toFixed(1)} ${(tx + 1).toFixed(1)},${(ty + 4).toFixed(1)} Z"
                fill="${p.darkPatch}"/>
          <path d="M 68,145 Q 50,142 ${(tx + 11).toFixed(1)},${(ty + 9).toFixed(1)}" fill="none" stroke="${p.baseLight}" stroke-width="3.6" stroke-linecap="round" opacity="0.8"/>
        </g>
      `;
    }
    // Raja perky question-mark tabby tail with dark stripes & black tip
    const tx = 44 + wag;
    const ty = 98 + wag * 0.4;
    return `
      <g>
        <path d="M 76,153 C 54,152 46,134 50,118 C 53,107 ${tx.toFixed(1)},${ty.toFixed(1)} ${(tx + 7).toFixed(1)},${(ty - 5).toFixed(1)}"
              fill="none" stroke="${OUTLINE}" stroke-width="14.2" stroke-linecap="round"/>
        <path d="M 76,153 C 54,152 46,134 50,118 C 53,107 ${tx.toFixed(1)},${ty.toFixed(1)} ${(tx + 7).toFixed(1)},${(ty - 5).toFixed(1)}"
              fill="none" stroke="${p.base}" stroke-width="9.0" stroke-linecap="round"/>
        <path d="M 64,148 L 62,155 M 53,138 L 46,141 M 47,125 L 54,125 M 48,113 L 55,114" stroke="${p.stripe}" stroke-width="3.0" stroke-linecap="round"/>
        <circle cx="${(tx + 6).toFixed(1)}" cy="${(ty - 4).toFixed(1)}" r="4.9" fill="${p.tailTip}" stroke="${OUTLINE}" stroke-width="1.6"/>
      </g>
    `;
  }

  // Quadruped tail!
  const sway = Math.sin(phase * 1.6) * (mood === 'spook' ? 2 : 7);
  if (mood === 'spook' && id === 'raja') {
    return `
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
        <path d="M 0,4 C -14,-8 -27,-27 -24,-47 C -23,-57 -11,-59 -7,-48 C -3,-36 0,-16 6,-4 Z"
              fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M -22,-31 L -32,-36 L -24,-41 L -31,-48 L -20,-48 M -11,-37 L -4,-44 L -9,-49"
              fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M -18,-18 L -6,-15 M -22,-30 L -10,-28 M -22,-42 L -11,-41" stroke="${p.stripe}" stroke-width="3.3" stroke-linecap="round"/>
        <circle cx="-17" cy="-52" r="6.0" fill="${p.tailTip}" stroke="${OUTLINE}" stroke-width="2.1"/>
      </g>
    `;
  }

  if (id === 'rani') {
    const tipX = -27 + sway * 0.7;
    const tipY = -44 + Math.cos(phase * 1.6) * 3;
    return `
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
        <path d="M 2,4 C -17,0 -34,-17 ${tipX.toFixed(1)},${tipY.toFixed(1)} C ${(tipX + 4).toFixed(1)},${(tipY - 15).toFixed(1)} ${(tipX + 22).toFixed(1)},${(tipY - 13).toFixed(1)} ${(tipX + 22).toFixed(1)},${(tipY + 3).toFixed(1)} C -8,-18 -2,-8 6,-5 Z"
              fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M ${(tipX + 1).toFixed(1)},${(tipY + 2).toFixed(1)} C ${(tipX + 4).toFixed(1)},${(tipY - 12).toFixed(1)} ${(tipX + 20).toFixed(1)},${(tipY - 11).toFixed(1)} ${(tipX + 20).toFixed(1)},${(tipY + 4).toFixed(1)} C ${(tipX + 12).toFixed(1)},${(tipY + 8).toFixed(1)} ${(tipX + 4).toFixed(1)},${(tipY + 7).toFixed(1)} ${(tipX + 1).toFixed(1)},${(tipY + 2).toFixed(1)} Z"
              fill="${p.darkPatch}"/>
        <path d="M -5,-4 Q -17,-15 ${(tipX + 10).toFixed(1)},${(tipY + 12).toFixed(1)}" fill="none" stroke="${p.baseLight}" stroke-width="3.6" stroke-linecap="round" opacity="0.8"/>
      </g>
    `;
  }

  if (id === 'raja') {
    const tipX = -17 + sway;
    const tipY = -45 + Math.cos(phase * 1.6) * 3;
    return `
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
        <path d="M 2,2 C -14,-2 -24,-18 -20,-34 C -18,-42 ${tipX.toFixed(1)},${tipY.toFixed(1)} ${(tipX + 8).toFixed(1)},${(tipY - 4).toFixed(1)}"
              fill="none" stroke="${OUTLINE}" stroke-width="14.2" stroke-linecap="round"/>
        <path d="M 2,2 C -14,-2 -24,-18 -20,-34 C -18,-42 ${tipX.toFixed(1)},${tipY.toFixed(1)} ${(tipX + 8).toFixed(1)},${(tipY - 4).toFixed(1)}"
              fill="none" stroke="${p.base}" stroke-width="9.0" stroke-linecap="round"/>
        <path d="M -9,-4 L -12,2 M -18,-14 L -13,-18 M -22,-27 L -15,-27 M -21,-38 L -14,-37" stroke="${p.stripe}" stroke-width="3.1" stroke-linecap="round"/>
        <circle cx="${(tipX + 7).toFixed(1)}" cy="${(tipY - 3).toFixed(1)}" r="4.9" fill="${p.tailTip}" stroke="${OUTLINE}" stroke-width="1.6"/>
      </g>
    `;
  }

  // Billie calm dignified plush black tail
  const tipX = -35 + sway * 0.5;
  const tipY = -14 + Math.cos(phase * 1.3) * 3;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      <path d="M 2,3 C -14,7 -28,3 ${tipX.toFixed(1)},${tipY.toFixed(1)}"
            fill="none" stroke="${OUTLINE}" stroke-width="16.2" stroke-linecap="round"/>
      <path d="M 2,3 C -14,7 -28,3 ${tipX.toFixed(1)},${tipY.toFixed(1)}"
            fill="none" stroke="${p.base}" stroke-width="10.8" stroke-linecap="round"/>
      <path d="M -6,2 C -16,4 -25,0 ${(tipX + 3).toFixed(1)},${(tipY + 1).toFixed(1)}"
            fill="none" stroke="${p.baseLight}" stroke-width="2.8" stroke-linecap="round" opacity="0.82"/>
    </g>
  `;
}

// Expressive Saturday-morning cel-cartoon head — organic fur tufts, authentic markings, crisp expressions!
function renderHead(profile, x, y, opts) {
  const { tilt = 0, mood = profile.defaultMood, posture = 'sit', blink = 0, phase = 0, uid = 'c' } = opts;
  const p = profile.palette;
  const id = profile.id;
  const headClipId = `headClip_${id}_${uid}`;

  const earH = id === 'raja' ? 1.15 : 1.02;
  const earTwitch = Math.sin(phase * 3.1) > 0.92 ? 6 : 0;

  // Slightly wider-set ears for Rani so her gold Tiara sits proudly framed BETWEEN her ears!
  const earSpread = id === 'rani' ? 3 : 0;
  const leftEarPath = `M ${(-19 - earSpread)},-10 L ${(-25 * earH - earSpread).toFixed(1)},${(-34 * earH).toFixed(1)} L ${(-7 - earSpread)},-19 Z`;
  const leftEarInner = `M ${(-17 - earSpread)},-12 L ${(-21.5 * earH - earSpread).toFixed(1)},${(-29 * earH).toFixed(1)} L ${(-9.5 - earSpread)},-18 Z`;

  // Billie's signature deeper V-shaped battle notch on outer edge of his left (viewer-right) ear!
  const rightEarPath = profile.build.earNotch
    ? `M 7,-19 L 23,-36 L 25,-25 L 17.5,-21.5 L 25.5,-17.5 L 22,-8 Z`
    : `M ${(8 + earSpread)},-19 L ${(24 * earH + earSpread).toFixed(1)},${(-35 * earH).toFixed(1)} L ${(21 + earSpread)},-9 Z`;
  const rightEarInner = profile.build.earNotch
    ? `M 10,-18 L 20,-30 L 21,-24 L 15.5,-21.5 L 21.5,-18.5 L 19,-11 Z`
    : `M ${(10.5 + earSpread)},-18 L ${(20.5 * earH + earSpread).toFixed(1)},${(-29 * earH).toFixed(1)} L ${(18.5 + earSpread)},-11.5 Z`;

  // Distinct organic silhouettes per cat!
  let headPath;
  if (id === 'rani') {
    // Fluffy feathery cheek tufts & soft mane cheeks
    headPath = `M -23,-7 C -25,-20 -13,-24 0,-24 C 13,-24 25,-20 24,-7 C 29,-2 30,5 25,9 L 28,12 C 23,16 17,17 12,18 C 5,21 -5,21 -12,18 C -17,17 -23,16 -27,12 L -24,9 C -29,5 -28,-2 -23,-7 Z`;
  } else if (id === 'raja') {
    // Sleek, agile, expressive tabby face
    headPath = `M -21,-7 C -21,-20 -11,-24 1,-24 C 13,-24 23,-19 23,-6 C 24,5 19,15 11,18 C 5,20 -4,20 -10,18 C -19,15 -22,5 -21,-7 Z`;
  } else {
    // Billie: Broad chunky jowly old-stray tomcat cheeks!
    headPath = `M -24,-8 C -24,-21 -13,-25 0,-25 C 13,-25 25,-21 25,-8 C 31,1 29,14 19,19 C 10,23 -10,23 -19,19 C -29,14 -30,1 -24,-8 Z`;
  }

  // Clipped authentic face markings!
  let faceMarkings = '';
  if (id === 'rani') {
    // Organic mottled tortoiseshell (softer curves matching her real photos!)
    faceMarkings = `
      <rect x="-34" y="-30" width="68" height="60" fill="${p.darkPatch}"/>
      <!-- Warm glowing apricot-cream right cheek & under-eye fur -->
      <path d="M -32,-12 C -22,-18 -9,-14 -4,-2 C -2,6 -6,17 -19,20 L -32,19 Z" fill="${p.apricotFace}"/>
      <ellipse cx="-16" cy="5" rx="11" ry="8" fill="${p.baseLight}" opacity="0.65"/>
      <!-- Soft ginger-apricot flame bridging above her left eye & brow -->
      <path d="M 2,-22 C 11,-21 18,-13 17,-4 C 15,3 8,6 3,2 C 1,-6 0,-14 2,-22 Z" fill="${p.apricotFace}" opacity="0.92"/>
      <!-- Warm cinnamon mottling over crown & left fluffy cheek tuft -->
      <ellipse cx="-12" cy="-16" rx="8" ry="6" fill="${p.base}" opacity="0.82"/>
      <ellipse cx="21" cy="3" rx="9" ry="7" fill="${p.base}" opacity="0.72"/>
      <ellipse cx="-2" cy="14" rx="6.2" ry="4.5" fill="${p.creamChin}"/>
      <!-- Dark espresso nose bridge -->
      <path d="M -3,-10 C 0,-12 4,-10 5,5 C 3,10 -2,10 -4,5 Z" fill="${p.darkPatch}" opacity="0.9"/>
    `;
  } else if (id === 'raja') {
    faceMarkings = `
      <ellipse cx="4" cy="10" rx="15" ry="10" fill="${p.muzzle}"/>
      <ellipse cx="3" cy="16.5" rx="10.5" ry="5" fill="${p.belly}"/>
      <!-- Iconic crisp dark Tabby "M" on forehead -->
      <path d="M -7,-22 L -5,-12 M 1,-23 L 1,-11 M 9,-22 L 7,-12" stroke="${p.stripe}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M -9,-15 Q -3,-19 1,-13 Q 5,-19 11,-15" fill="none" stroke="${p.stripe}" stroke-width="2.0" stroke-linecap="round"/>
      <!-- Bold tabby cheek eyeliner stripes -->
      <path d="M -13,-1 Q -20,1 -24,4 M -14,5 Q -19,8 -23,11" fill="none" stroke="${p.stripe}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 17,-1 Q 21,1 25,3 M 16,5 Q 20,8 23,10" fill="none" stroke="${p.stripe}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="-4" cy="10" r="1.1" fill="${p.stripe}"/><circle cx="-7" cy="11.5" r="1.1" fill="${p.stripe}"/>
      <circle cx="11" cy="10" r="1.1" fill="${p.stripe}"/><circle cx="14" cy="11.5" r="1.1" fill="${p.stripe}"/>
    `;
  } else {
    // Billie: Rich velvet charcoal-black with crisp warm espresso sheen on his chunky cheeks & crown!
    faceMarkings = `
      <ellipse cx="-14" cy="7" rx="12" ry="9" fill="${p.baseLight}" opacity="0.58"/>
      <ellipse cx="16" cy="7" rx="11" ry="9" fill="${p.baseLight}" opacity="0.52"/>
      <path d="M -14,-19 Q 0,-23 14,-19" fill="none" stroke="${p.baseLight}" stroke-width="4.2" stroke-linecap="round" opacity="0.82"/>
      <ellipse cx="3" cy="12" rx="10" ry="7" fill="${p.baseDark}" opacity="0.45"/>
    `;
  }

  const isSleeping = posture === 'sleep';
  const isBlinking = blink > 0.55 || mood === 'happy' || mood === 'greet';
  let eyesSvg = '';

  if (isSleeping) {
    const strokeCol = id === 'billie' ? '#7a7278' : OUTLINE;
    eyesSvg = `
      <path d="M -13,-1 Q -8,4 -3,-1" fill="none" stroke="${strokeCol}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M 6,-1 Q 11,4 16,-1" fill="none" stroke="${strokeCol}" stroke-width="2.5" stroke-linecap="round"/>
    `;
  } else if (mood === 'dazed') {
    // Hilarious catnip-dazed spinning cartoon spiral eyes (@_@)! (V1.22)
    const spin = ((phase * 140) % 360).toFixed(1);
    eyesSvg = `
      <g transform="translate(-8, -2)">
        <circle cx="0" cy="0" r="6.8" fill="#ffffff" stroke="${p.eyeRim}" stroke-width="2.2"/>
        <g transform="rotate(${spin})">
          <path d="M 0,0 C 1.8,-1.8 3.6,0 2.6,2.2 C 1.4,4.2 -2.6,4.2 -3.8,1.4 C -4.8,-1.8 -2,-5 1.8,-4.4"
                fill="none" stroke="#228c45" stroke-width="1.9" stroke-linecap="round"/>
        </g>
      </g>
      <g transform="translate(11, -2)">
        <circle cx="0" cy="0" r="6.8" fill="#ffffff" stroke="${p.eyeRim}" stroke-width="2.2"/>
        <g transform="rotate(${(-Number(spin)).toFixed(1)})">
          <path d="M 0,0 C 1.8,-1.8 3.6,0 2.6,2.2 C 1.4,4.2 -2.6,4.2 -3.8,1.4 C -4.8,-1.8 -2,-5 1.8,-4.4"
                fill="none" stroke="#228c45" stroke-width="1.9" stroke-linecap="round"/>
        </g>
      </g>
    `;
  } else if (isBlinking) {
    const curveY = mood === 'greet' ? -6 : 2;
    const strokeCol = id === 'billie' ? '#95b8a4' : OUTLINE;
    eyesSvg = `
      <path d="M -13,-2 Q -8,${curveY} -3,-2" fill="none" stroke="${strokeCol}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M 6,-2 Q 11,${curveY} 16,-2" fill="none" stroke="${strokeCol}" stroke-width="2.6" stroke-linecap="round"/>
    `;
  } else {
    const eyeRy = (id === 'raja' || mood === 'spook') ? 6.8 : (id === 'billie' ? 6.2 : 6.0);
    const eyeRx = (id === 'raja' || mood === 'spook') ? 6.2 : (id === 'billie' ? 6.0 : 5.7);
    let pupilRx = mood === 'spook' ? 1.7 : (mood === 'playful' ? 3.3 : 2.3);
    let pupilRy = mood === 'spook' ? 2.1 : (mood === 'playful' ? 4.5 : 4.3);
    if (id === 'billie') { pupilRx = 2.1; pupilRy = 3.9; }

    let lidLeft = '', lidRight = '';
    const lidFill = id === 'billie' ? p.base : p.base;
    if (mood === 'regal' || (id === 'rani' && mood === 'normal')) {
      lidLeft = `<path d="M -15,-9 L -1,-9 L -1,-3.4 Q -8,-1.8 -15,-4.6 Z" fill="${p.apricotFace}" stroke="${OUTLINE}" stroke-width="1.8"/>`;
      lidRight = `<path d="M 4,-9 L 18,-9 L 18,-4.6 Q 11,-1.8 4,-3.4 Z" fill="${p.darkPatch}" stroke="${OUTLINE}" stroke-width="1.8"/>`;
    } else if (mood === 'stoic' || (id === 'billie' && mood === 'normal')) {
      lidLeft = `<path d="M -15,-9.5 L -1,-9.5 L -1,-2.8 L -15,-4.2 Z" fill="${lidFill}" stroke="${OUTLINE}" stroke-width="1.8"/>`;
      lidRight = `<path d="M 4,-9.5 L 18,-9.5 L 18,-4.2 L 4,-2.8 Z" fill="${lidFill}" stroke="${OUTLINE}" stroke-width="1.8"/>`;
    } else if (mood === 'swat') {
      lidLeft = `<path d="M -15,-10 L -1,-10 L -1,-0.5 L -15,-5.5 Z" fill="${id === 'rani' ? p.apricotFace : lidFill}" stroke="${OUTLINE}" stroke-width="2.0"/>`;
      lidRight = `<path d="M 4,-10 L 18,-10 L 18,-5.5 L 4,-0.5 Z" fill="${id === 'rani' ? p.darkPatch : lidFill}" stroke="${OUTLINE}" stroke-width="2.0"/>`;
    }

    eyesSvg = `
      <ellipse cx="-8" cy="-2" rx="${eyeRx}" ry="${eyeRy}" fill="${p.eye}" stroke="${p.eyeRim}" stroke-width="2.2"/>
      <ellipse cx="-7.2" cy="-1.6" rx="${pupilRx}" ry="${pupilRy}" fill="#141112"/>
      <circle cx="-9.8" cy="-4.0" r="1.9" fill="#ffffff"/>
      <ellipse cx="11" cy="-2" rx="${eyeRx}" ry="${eyeRy}" fill="${p.eye}" stroke="${p.eyeRim}" stroke-width="2.2"/>
      <ellipse cx="11.6" cy="-1.6" rx="${pupilRx}" ry="${pupilRy}" fill="#141112"/>
      <circle cx="9.2" cy="-4.0" r="1.9" fill="#ffffff"/>
      ${lidLeft}
      ${lidRight}
    `;
  }

  let mouthSvg = '';
  const noseHighlight = id === 'billie'
    ? `<ellipse cx="1.8" cy="5.1" rx="2.0" ry="1.0" fill="#7c727a" opacity="0.9"/>`
    : `<ellipse cx="1.2" cy="5.0" rx="1.3" ry="0.7" fill="#ffffff" opacity="0.45"/>`;

  if (mood === 'meow') {
    mouthSvg = `
      <path d="M -3.5,11 C -2,19 7,19 8.5,11 Q 2.5,9.5 -3.5,11 Z" fill="#8b2638" stroke="${OUTLINE}" stroke-width="2.0"/>
      <ellipse cx="2.5" cy="15.5" rx="3.4" ry="2.0" fill="#ec6f87"/>
      <path d="M -1.5,11 L -0.7,12.8 M 6.2,11 L 5.4,12.8" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>
    `;
  } else if (mood === 'spook') {
    mouthSvg = `<ellipse cx="2.5" cy="13.5" rx="3.4" ry="4.2" fill="#8b2638" stroke="${OUTLINE}" stroke-width="2.0"/>`;
  } else if (mood === 'eat') {
    const chew = Math.abs(Math.sin(phase * 5)) * 3.5;
    mouthSvg = `<ellipse cx="2.5" cy="${(12 + chew * 0.4).toFixed(1)}" rx="3.2" ry="${(1.4 + chew).toFixed(1)}" fill="#8b2638" stroke="${OUTLINE}" stroke-width="1.8"/>`;
  } else if (isSleeping && profile.personality.blepOnSleep) {
    mouthSvg = `
      <path d="M -3,11 Q 0,13.5 2.5,10.5 Q 5,13.5 8,11" fill="none" stroke="${OUTLINE}" stroke-width="2.0" stroke-linecap="round"/>
      <path d="M -0.2,11.6 C -0.2,17.2 5.4,17.2 5.4,11.6 Z" fill="${p.blep}" stroke="${OUTLINE}" stroke-width="1.6"/>
      <line x1="2.6" y1="12.2" x2="2.6" y2="15.0" stroke="#c95a6f" stroke-width="0.9" stroke-linecap="round"/>
    `;
  } else if (mood === 'stoic' || id === 'billie') {
    const mStroke = id === 'billie' ? '#6d646b' : OUTLINE;
    mouthSvg = `
      <line x1="2.5" y1="8.5" x2="2.5" y2="11.5" stroke="${mStroke}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M -3,12 Q 2.5,11.2 8,12" fill="none" stroke="${mStroke}" stroke-width="1.9" stroke-linecap="round"/>
    `;
  } else {
    mouthSvg = `
      <line x1="2.5" y1="8.2" x2="2.5" y2="10.8" stroke="${OUTLINE}" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M -3,10.6 Q 0,13.6 2.5,10.6 Q 5,13.6 8,10.6" fill="none" stroke="${OUTLINE}" stroke-width="1.9" stroke-linecap="round"/>
    `;
  }

  const noseSvg = `
    <path d="M -1.5,5.2 Q 2.5,3.6 6.5,5.2 L 2.5,9.0 Z" fill="${p.nose}" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>
    ${noseHighlight}
  `;

  const wCol = p.whiskers;
  const whiskersSvg = `
    <g stroke="${wCol}" stroke-width="${id === 'billie' ? '1.35' : '1.65'}" stroke-linecap="round" opacity="${id === 'billie' ? '0.88' : '0.96'}">
      <path d="M -11,8 Q -24,6 -34,8"/>
      <path d="M -11,11 Q -25,11 -35,14"/>
      <path d="M -10,13.5 Q -22,16 -31,20"/>
      <path d="M 15,8 Q 27,6 36,8"/>
      <path d="M 15,11 Q 28,11 37,14"/>
      <path d="M 14,13.5 Q 25,16 33,19.5"/>
    </g>
  `;

  let accessorySvg = '';
  if (profile.accessory === 'tiara') {
    accessorySvg = renderTiara(0.5, -24, -1, phase);
  } else if (profile.accessory === 'angel') {
    const haloY = id === 'raja' ? -44 : -41;
    accessorySvg = renderHalo(1, haloY, -3, phase * 1.8);
  }

  // Orbiting glowing cartoon stars & bright green catnip leaves when dazed & confused! (V1.22)
  const dazedOrbitSvg = mood === 'dazed'
    ? (() => {
        const a1 = phase * 3.4;
        const a2 = a1 + 2.1;
        const a3 = a1 + 4.2;
        const ox1 = Math.cos(a1) * 24, oy1 = -34 + Math.sin(a1) * 7;
        const ox2 = Math.cos(a2) * 24, oy2 = -34 + Math.sin(a2) * 7;
        const ox3 = Math.cos(a3) * 22, oy3 = -34 + Math.sin(a3) * 6;
        return `
          <g>
            <ellipse cx="1" cy="-34" rx="25" ry="7.5" fill="none" stroke="#8ff0a8" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.72"/>
            <g transform="translate(${ox1.toFixed(1)}, ${oy1.toFixed(1)})">
              <polygon points="0,-5 1.5,-1.5 5,0 1.5,1.5 0,5 -1.5,1.5 -5,0 -1.5,-1.5" fill="#ffe45c" stroke="${OUTLINE}" stroke-width="1.1"/>
            </g>
            <g transform="translate(${ox2.toFixed(1)}, ${oy2.toFixed(1)}) rotate(22)">
              <ellipse cx="0" cy="0" rx="4.5" ry="2.6" fill="#46d46c" stroke="${OUTLINE}" stroke-width="1.2"/>
            </g>
            <g transform="translate(${ox3.toFixed(1)}, ${oy3.toFixed(1)})">
              <polygon points="0,-4.5 1.3,-1.3 4.5,0 1.3,1.3 0,4.5 -1.3,1.3 -4.5,0 -1.3,-1.3" fill="#b894ff" stroke="${OUTLINE}" stroke-width="1.1"/>
            </g>
          </g>
        `;
      })()
    : '';

  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${profile.build.headScale.toFixed(2)})">
      <defs><clipPath id="${headClipId}"><path d="${headPath}"/></clipPath></defs>

      <!-- Ears -->
      <g transform="rotate(${(-earTwitch * 0.4).toFixed(1)}, -15, -16)">
        <path d="${leftEarPath}" fill="${id === 'rani' ? p.darkPatch : p.base}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="${leftEarInner}" fill="${p.earInner}"/>
      </g>
      <g transform="rotate(${(earTwitch).toFixed(1)}, 15, -16)">
        <path d="${rightEarPath}" fill="${id === 'rani' ? p.darkPatch : p.base}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="${rightEarInner}" fill="${p.earInner}"/>
      </g>

      <!-- Head Base + Clipped Markings + Crisp Outline -->
      <path d="${headPath}" fill="${p.base}"/>
      <g clip-path="url(#${headClipId})">${faceMarkings}</g>
      <path d="${headPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>

      ${eyesSvg}
      ${mouthSvg}
      ${noseSvg}
      ${whiskersSvg}
      ${accessorySvg}
      ${dazedOrbitSvg}
    </g>
  `;
}

// Clipped body coat patterns
function renderBodyCoatDetails(profile, posture) {
  const p = profile.palette;
  const id = profile.id;

  if (id === 'rani') {
    if (posture === 'sleep') {
      return `
        <ellipse cx="94" cy="128" rx="34" ry="18" fill="${p.baseLight}" opacity="0.72"/>
        <path d="M 60,136 C 72,124 88,130 93,144 C 96,155 76,162 58,156 Z" fill="${p.darkPatch}" opacity="0.88"/>
        <path d="M 106,120 C 122,120 136,130 136,144 C 124,148 112,140 106,120 Z" fill="${p.darkPatch}" opacity="0.92"/>
      `;
    }
    if (posture === 'sit') {
      return `
        <ellipse cx="87" cy="136" rx="28" ry="22" fill="${p.baseLight}" opacity="0.65"/>
        <path d="M 73,116 C 85,110 98,117 96,130 C 93,142 78,144 69,134 Z" fill="${p.darkPatch}" opacity="0.82"/>
        <path d="M 96,136 C 106,130 116,138 114,152 C 104,158 92,152 96,136 Z" fill="${p.darkPatchSoft}" opacity="0.75"/>
        <path d="M 102,90 C 118,86 138,94 140,115 C 141,127 128,133 114,129 C 102,124 96,108 102,90 Z" fill="${p.darkPatch}"/>
      `;
    }
    return `
      <ellipse cx="98" cy="110" rx="34" ry="16" fill="${p.baseLight}" opacity="0.62"/>
      <path d="M 68,104 C 81,95 96,100 94,114 C 92,126 76,128 65,118 Z" fill="${p.darkPatch}" opacity="0.85"/>
      <path d="M 103,100 C 117,95 130,104 126,118 C 122,128 108,128 101,116 Z" fill="${p.darkPatchSoft}" opacity="0.78"/>
      <path d="M 122,95 C 138,94 150,104 148,122 C 144,134 130,134 122,124 Z" fill="${p.darkPatch}"/>
      <path d="M 74,130 Q 108,139 138,130 L 138,144 L 74,144 Z" fill="${p.baseDark}" opacity="0.55"/>
    `;
  }

  if (id === 'raja') {
    if (posture === 'sleep') {
      return `
        <path d="M 76,122 Q 72,138 78,154 M 90,118 Q 88,136 93,154 M 104,118 Q 104,136 108,152 M 118,122 Q 120,136 122,148"
              fill="none" stroke="${p.stripe}" stroke-width="4.2" stroke-linecap="round"/>
        <circle cx="84" cy="144" r="3" fill="${p.stripe}"/>
        <circle cx="99" cy="146" r="3.2" fill="${p.stripe}"/>
        <ellipse cx="96" cy="126" rx="22" ry="6" fill="${p.baseLight}" opacity="0.4"/>
      `;
    }
    if (posture === 'sit') {
      return `
        <ellipse cx="122" cy="126" rx="14" ry="26" fill="${p.belly}"/>
        <path d="M 107,104 Q 122,110 135,103" fill="none" stroke="${p.stripe}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M 109,113 Q 122,119 135,112" fill="none" stroke="${p.stripe}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M 80,118 Q 92,124 100,134 M 75,130 Q 88,136 98,146 M 74,144 Q 86,148 96,154"
              fill="none" stroke="${p.stripe}" stroke-width="3.8" stroke-linecap="round"/>
        <circle cx="104" cy="126" r="2.8" fill="${p.stripe}"/>
        <circle cx="104" cy="138" r="2.8" fill="${p.stripe}"/>
      `;
    }
    return `
      <path d="M 76,126 Q 108,138 138,124 L 140,140 L 76,140 Z" fill="${p.belly}"/>
      <path d="M 80,100 Q 77,114 82,126 M 92,98 Q 91,113 94,126 M 104,98 Q 104,113 107,125 M 116,99 Q 117,113 119,124"
            fill="none" stroke="${p.stripe}" stroke-width="3.8" stroke-linecap="round"/>
      <circle cx="87" cy="124" r="2.6" fill="${p.stripe}"/>
      <circle cx="100" cy="125" r="2.8" fill="${p.stripe}"/>
      <circle cx="113" cy="124" r="2.6" fill="${p.stripe}"/>
      <path d="M 127,104 Q 138,110 146,105 M 128,113 Q 138,118 145,114" fill="none" stroke="${p.stripe}" stroke-width="3.4" stroke-linecap="round"/>
    `;
  }

  // Billie rich velvet black with warm sunlit espresso cel sheen
  if (posture === 'sleep') {
    return `
      <ellipse cx="95" cy="126" rx="34" ry="13" fill="${p.baseLight}" opacity="0.72"/>
      <path d="M 64,154 Q 100,164 136,154 L 136,166 L 64,166 Z" fill="${p.baseDark}" opacity="0.6"/>
    `;
  }
  if (posture === 'sit') {
    return `
      <path d="M 75,118 C 84,113 97,122 96,142 C 89,150 75,145 73,132 Z" fill="${p.baseLight}" opacity="0.65"/>
      <path d="M 116,100 C 128,104 134,120 132,140 C 125,142 118,128 116,100 Z" fill="${p.baseLight}" opacity="0.42"/>
      <path d="M 72,154 Q 104,166 136,158 L 136,168 L 72,168 Z" fill="${p.baseDark}" opacity="0.55"/>
    `;
  }
  return `
    <ellipse cx="104" cy="105" rx="35" ry="12" fill="${p.baseLight}" opacity="0.7"/>
    <path d="M 70,128 Q 108,138 142,126 L 142,142 L 70,142 Z" fill="${p.baseDark}" opacity="0.6"/>
  `;
}

// Organic curved feline leg (replaces wooden tubes — smooth curved feline thigh/shoulder, tapered ankle, soft paw!)
function renderFelineLeg(profile, hipX, hipY, angle, isFront, isNear) {
  const p = profile.palette;
  const id = profile.id;
  const thick = profile.build.legThick;
  const col = isNear ? (isFront && id === 'rani' ? p.darkPatch : p.base) : p.farLeg;
  const pawFill = (isFront && isNear && id === 'rani') ? p.blondePaw : col;

  // Curved natural feline leg shapes!
  const legPath = isFront
    ? `M ${(-6.2 * thick).toFixed(1)},-2 C ${(-6.5 * thick).toFixed(1)},12 ${(-4.5 * thick).toFixed(1)},24 ${(-4.0 * thick).toFixed(1)},36 L ${(4.4 * thick).toFixed(1)},36 C ${(5.0 * thick).toFixed(1)},23 ${(6.2 * thick).toFixed(1)},11 ${(5.8 * thick).toFixed(1)},-2 Z`
    : `M ${(-8.8 * thick).toFixed(1)},-4 C ${(-11.5 * thick).toFixed(1)},9 ${(-9.5 * thick).toFixed(1)},19 ${(-5.2 * thick).toFixed(1)},25 C ${(-4.8 * thick).toFixed(1)},30 ${(-4.2 * thick).toFixed(1)},34 ${(-3.6 * thick).toFixed(1)},37 L ${(4.2 * thick).toFixed(1)},37 C ${(4.2 * thick).toFixed(1)},29 ${(5.2 * thick).toFixed(1)},22 ${(6.8 * thick).toFixed(1)},14 C ${(8.2 * thick).toFixed(1)},7 ${(7.8 * thick).toFixed(1)},0 ${(6.8 * thick).toFixed(1)},-4 Z`;

  // Top edge stays open/blended cleanly inside torso for near legs (no ugly dark seam slicing the hip!)
  const legOutlinePath = isFront
    ? `M ${(-6.2 * thick).toFixed(1)},3 C ${(-6.2 * thick).toFixed(1)},14 ${(-4.5 * thick).toFixed(1)},25 ${(-4.0 * thick).toFixed(1)},36 M ${(4.4 * thick).toFixed(1)},36 C ${(5.0 * thick).toFixed(1)},23 ${(6.0 * thick).toFixed(1)},12 ${(5.8 * thick).toFixed(1)},2`
    : `M ${(-9.5 * thick).toFixed(1)},2 C ${(-11.2 * thick).toFixed(1)},11 ${(-9.2 * thick).toFixed(1)},20 ${(-5.2 * thick).toFixed(1)},25 C ${(-4.8 * thick).toFixed(1)},30 ${(-4.2 * thick).toFixed(1)},34 ${(-3.6 * thick).toFixed(1)},37 M ${(4.2 * thick).toFixed(1)},37 C ${(4.2 * thick).toFixed(1)},29 ${(5.2 * thick).toFixed(1)},22 ${(6.8 * thick).toFixed(1)},14 C ${(7.8 * thick).toFixed(1)},8 ${(7.8 * thick).toFixed(1)},3 ${(7.2 * thick).toFixed(1)},0`;

  const stripes = (id === 'raja' && isNear)
    ? `<path d="M ${(-4.8 * thick).toFixed(1)},15 L ${(4.4 * thick).toFixed(1)},15 M ${(-4.2 * thick).toFixed(1)},24 L ${(4.0 * thick).toFixed(1)},24" stroke="${p.stripe}" stroke-width="2.4" stroke-linecap="round"/>`
    : '';

  const toeStroke = id === 'billie' ? '#584f55' : OUTLINE;

  return `
    <g transform="translate(${hipX.toFixed(1)}, ${hipY.toFixed(1)}) rotate(${angle.toFixed(1)})">
      <path d="${legPath}" fill="${col}"/>
      ${stripes}
      <path d="${legOutlinePath}" fill="none" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Soft rounded feline paw with subtle toe lines -->
      <ellipse cx="2.6" cy="37.5" rx="${(7.6 * thick).toFixed(1)}" ry="5.1" fill="${pawFill}" stroke="${OUTLINE}" stroke-width="2.4"/>
      <path d="M ${(4.8 * thick).toFixed(1)},35.8 L ${(4.8 * thick).toFixed(1)},40.2 M ${(7.2 * thick).toFixed(1)},36.5 L ${(7.2 * thick).toFixed(1)},40.0" stroke="${toeStroke}" stroke-width="1.3" stroke-linecap="round"/>
    </g>
  `;
}

// Cute comic speech / action bubble
function renderSpeechBubble(text, x, y) {
  if (!text) return '';
  if (text === 'Zzz') {
    return `
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})" font-family="'Comic Sans MS', 'Trebuchet MS', sans-serif" font-weight="900">
        <text x="0" y="0" font-size="14" fill="#ffffff" stroke="${OUTLINE}" stroke-width="3.2" paint-order="stroke">z</text>
        <text x="11" y="-12" font-size="18" fill="#ffffff" stroke="${OUTLINE}" stroke-width="3.6" paint-order="stroke">Z</text>
        <text x="25" y="-27" font-size="22" fill="#ffe77a" stroke="${OUTLINE}" stroke-width="4" paint-order="stroke">Z</text>
      </g>
    `;
  }
  if (text === '♥') {
    return `
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
        <path d="M 0,6 C -11,-2 -13,-12 -6,-15 C -2,-17 0,-13 0,-11 C 0,-13 2,-17 6,-15 C 13,-12 11,-2 0,6 Z"
              fill="#ff5d87" stroke="${OUTLINE}" stroke-width="2.2"/>
        <circle cx="-4" cy="-10" r="2" fill="#ffc2d1"/>
      </g>
    `;
  }
  if (text === '!') {
    return `
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
        <path d="M -11,-27 L 11,-27 L 5.5,-4 L -5.5,-4 Z" fill="#ffdf45" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
        <circle cx="0" cy="4" r="4.8" fill="#ffdf45" stroke="${OUTLINE}" stroke-width="2.6"/>
      </g>
    `;
  }
  const isAction = text === 'BAP!' || text === 'BONK!' || text === 'EEK!';
  const bg = isAction ? '#ffdf4d' : (text === 'purr~' ? '#ffeef4' : '#ffffff');
  const w = Math.max(60, text.length * 10.2 + 24);
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      ${isAction
        ? `<polygon points="-38,-18 -20,-30 -6,-21 9,-32 22,-20 39,-25 30,-7 39,7 18,7 9,17 -4,7 -25,14 -20,-2 -39,-5" fill="${bg}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>`
        : `<rect x="${(-w / 2).toFixed(1)}" y="-30" width="${w.toFixed(1)}" height="33" rx="14" fill="${bg}" stroke="${OUTLINE}" stroke-width="2.6"/>
           <path d="M -8,3 L -14,13 L 2,3 Z" fill="${bg}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
           <path d="M -7,2 L 1,2" stroke="${bg}" stroke-width="3.8"/>`
      }
      <text x="0" y="${isAction ? -3 : -8}" text-anchor="middle" font-family="'Comic Sans MS', 'Trebuchet MS', sans-serif" font-weight="900" font-size="15" fill="${isAction ? '#c82424' : OUTLINE}">${text}</text>
    </g>
  `;
}

function renderCatSVG(catId, opts = {}) {
  if (catId === 'milo' && global.BiddyBoo.renderMiloSVG) {
    return global.BiddyBoo.renderMiloSVG(opts);
  }
  if (catId === 'kandy' && global.BiddyBoo.renderKandySVG) {
    return global.BiddyBoo.renderKandySVG(opts);
  }
  if (catId === 'hope' && global.BiddyBoo.renderHopeSVG) {
    return global.BiddyBoo.renderHopeSVG(opts);
  }
  if (catId === 'maggie' && global.BiddyBoo.renderMaggieSVG) {
    return global.BiddyBoo.renderMaggieSVG(opts);
  }
  if (catId === 'gavin' && global.BiddyBoo.renderGavinSVG) {
    return global.BiddyBoo.renderGavinSVG(opts);
  }
  if (catId === 'lacy' && global.BiddyBoo.renderLacySVG) {
    return global.BiddyBoo.renderLacySVG(opts);
  }
  if (catId === 'suky' && global.BiddyBoo.renderSukySVG) {
    return global.BiddyBoo.renderSukySVG(opts);
  }
  if (catId === 'max' && global.BiddyBoo.renderMaxSVG) {
    return global.BiddyBoo.renderMaxSVG(opts);
  }
  const profile = CAT_PROFILES[catId];
  if (!profile) throw new Error(`Unknown catId: ${catId}`);

  const uid = opts.uid || `${catId}_${++_uidCounter}`;
  const posture = opts.posture || 'sit';
  const phase = opts.phase ?? 0;
  const speed = opts.speed ?? (posture === 'quadruped' ? 1 : 0);
  const facing = opts.facing ?? 1;
  const mood = opts.mood || profile.defaultMood;
  const blink = opts.blink ?? 0;
  const speech = opts.speech || '';
  const jumpTilt = opts.jumpTilt ?? 0;
  const width = opts.width || 220;
  const height = opts.height || 190;

  const p = profile.palette;
  const id = profile.id;
  const bodyClipId = `bodyClip_${id}_${uid}`;

  const isAngel = profile.accessory === 'angel';
  const flapSpeed = (mood === 'spook' || posture === 'jump' || speed > 1.5) ? 9.5 : (speed > 0.2 ? 3.5 : 1.8);
  const flapAmp = (mood === 'spook' || posture === 'jump' || speed > 1.5) ? 26 : (speed > 0.2 ? 10 : 5);
  const wingFlap = Math.sin(phase * flapSpeed) * flapAmp;

  let bodySvg = '';
  let speechAnchor = { x: 162, y: 42 };

  if (posture === 'catnip_roll') {
    // JOYFUL CATNIP ROLL (V1.22): Upside-down on back, tummy up, all 4 paws waving blissfully in green catnip leaves!
    const rock = Math.sin(phase * 6.5) * 10;
    const pawWave = Math.sin(phase * 11) * 18;
    const rollBody = `M 64,132 C 62,114 82,106 112,107 C 138,108 156,118 156,136 C 156,154 134,160 108,160 C 82,160 66,150 64,132 Z`;
    const tummyCol = id === 'raja' ? p.belly : (id === 'rani' ? p.creamChin : p.baseLight);

    bodySvg = `
      <ellipse cx="110" cy="166" rx="56" ry="8.5" fill="#2b1e15" opacity="0.22"/>
      <!-- Scattered bright green catnip leaves fluttering around the rolling cat! -->
      <g fill="#4ad970" stroke="${OUTLINE}" stroke-width="1.5">
        <ellipse cx="56" cy="158" rx="6.5" ry="3.4" transform="rotate(-18 56 158)"/>
        <ellipse cx="164" cy="156" rx="6.5" ry="3.4" transform="rotate(24 164 156)"/>
        <ellipse cx="78" cy="102" rx="5.5" ry="2.8" transform="rotate(${(-25 + rock).toFixed(1)} 78 102)"/>
        <ellipse cx="144" cy="96" rx="5.5" ry="2.8" transform="rotate(${(28 - rock).toFixed(1)} 144 96)"/>
        <ellipse cx="110" cy="86" rx="5" ry="2.6" transform="rotate(${(rock * 2).toFixed(1)} 110 86)"/>
      </g>
      <g transform="translate(110, 138) rotate(${rock.toFixed(1)}) translate(-110, -138)">
        ${renderTail(profile, 64, 146, 'sit', phase * 2.2, 'playful')}
        <!-- 4 joyful upside-down paws kicking in the air! -->
        <g transform="translate(82, 112) rotate(${(-156 + pawWave).toFixed(1)}) scale(0.86)">${renderFelineLeg(profile, 0, 0, 0, false, false)}</g>
        <g transform="translate(126, 112) rotate(${(156 - pawWave).toFixed(1)}) scale(0.86)">${renderFelineLeg(profile, 0, 0, 0, true, false)}</g>
        <defs><clipPath id="${bodyClipId}"><path d="${rollBody}"/></clipPath></defs>
        <path d="${rollBody}" fill="${p.base}"/>
        <g clip-path="url(#${bodyClipId})">
          <ellipse cx="110" cy="122" rx="34" ry="15" fill="${tummyCol}" opacity="0.82"/>
        </g>
        <path d="${rollBody}" fill="none" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
        <g transform="translate(94, 114) rotate(${(-148 - pawWave).toFixed(1)}) scale(0.88)">${renderFelineLeg(profile, 0, 0, 0, false, true)}</g>
        <g transform="translate(136, 114) rotate(${(148 + pawWave).toFixed(1)}) scale(0.88)">${renderFelineLeg(profile, 0, 0, 0, true, true)}</g>
        <!-- Blissful tilted head rolling on back with happy/dazed face! -->
        ${renderHead(profile, 152, 128, { tilt: 24 + rock * 0.6, mood: 'dazed', posture: 'catnip_roll', blink: 0, phase, uid })}
      </g>
    `;
    speechAnchor = { x: 158, y: 74 };
  } else if (posture === 'stretch') {
    // Classic feline yoga stretch: front paws stretched far forward, chest low, rump & tail high!
    const stretchPulse = Math.sin(phase * 1.8) * 2.0;
    const bodyPath = `M 64,104 C 76,92 104,114 134,136 C 145,144 146,158 134,160 C 110,160 88,144 68,128 C 58,120 58,110 64,104 Z`;
    const farWing = isAngel ? renderAngelWing(106, 118, 22 + wingFlap * 0.4, 0.72, true) : '';
    const nearWing = isAngel ? renderAngelWing(99, 124, 12 - wingFlap * 0.4, 0.78, false) : '';
    const frontCol = id === 'rani' ? p.darkPatch : p.base;
    const frontPawCol = id === 'rani' ? p.blondePaw : p.base;
    bodySvg = `
      <ellipse cx="116" cy="167" rx="58" ry="8" fill="#2b1e15" opacity="0.22"/>
      ${renderFelineLeg(profile, 76, 124, 6, false, false)}
      ${renderTail(profile, 66, 106, 'quadruped', phase, 'happy')}
      ${farWing}
      <defs><clipPath id="${bodyClipId}"><path d="${bodyPath}"/></clipPath></defs>
      <path d="${bodyPath}" fill="${p.base}"/>
      <g clip-path="url(#${bodyClipId})">${renderBodyCoatDetails(profile, 'quadruped')}</g>
      <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
      ${renderFelineLeg(profile, 70, 124, -4, false, true)}
      <!-- Stretched front legs extended low along the floor -->
      <path d="M 132,148 L ${(170 + stretchPulse).toFixed(1)},157 L ${(170 + stretchPulse).toFixed(1)},164 L 130,160 Z"
            fill="${frontCol}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="${(174 + stretchPulse).toFixed(1)}" cy="161" rx="8.5" ry="5.0" fill="${frontPawCol}" stroke="${OUTLINE}" stroke-width="2.4"/>
      ${nearWing}
      ${renderHead(profile, 146 + stretchPulse * 0.5, 134, { tilt: 16, mood: 'happy', posture: 'quadruped', blink: 1, phase, uid })}
    `;
    speechAnchor = { x: 166, y: 96 };
  } else if (posture === 'jump') {
    // Graceful mid-air feline leap arc with outstretched front paws, trailing hind legs, & flapping angel wings!
    const bodyPath = `M 68,112 C 74,94 104,92 134,96 C 148,98 152,110 146,122 C 140,134 118,136 96,133 C 76,130 64,122 68,112 Z`;
    const farWing = isAngel ? renderAngelWing(108, 96, 16 + wingFlap, 0.78, true) : '';
    const nearWing = isAngel ? renderAngelWing(102, 102, -12 - wingFlap, 0.85, false) : '';
    bodySvg = `
      <g transform="translate(110, 114) rotate(${jumpTilt.toFixed(1)}) translate(-110, -114)">
        ${renderFelineLeg(profile, 84, 122, 48, false, false)}
        ${renderFelineLeg(profile, 134, 120, -48, true, false)}
        ${renderTail(profile, 70, 112, 'quadruped', phase * 2, mood)}
        ${farWing}
        <defs><clipPath id="${bodyClipId}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.base}"/>
        <g clip-path="url(#${bodyClipId})">${renderBodyCoatDetails(profile, 'quadruped')}</g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
        ${renderFelineLeg(profile, 78, 122, 56, false, true)}
        ${renderFelineLeg(profile, 138, 120, -58, true, true)}
        ${nearWing}
        ${renderHead(profile, 152, 88, { tilt: -6, mood: 'playful', posture: 'quadruped', blink: 0, phase, uid })}
      </g>
    `;
    speechAnchor = { x: 168, y: 40 };
  } else if (posture === 'sleep') {
    const breath = Math.sin(phase * 1.4) * 1.7;
    const bodyPath = `M 64,158 C 56,136 74,116 102,116 C 128,116 146,128 150,152 C 151,162 140,166 106,166 C 76,166 67,164 64,158 Z`;
    const farWing = isAngel ? renderAngelWing(106, 118 + breath, 12 + wingFlap * 0.3, 0.72, true) : '';
    const nearWing = isAngel ? renderAngelWing(98, 125 + breath, -8 + wingFlap * 0.35, 0.78, false) : '';

    const frontPawColor = id === 'rani' ? p.blondePaw : p.base;
    const tuckedPaws = `
      <ellipse cx="145" cy="158" rx="11.2" ry="6.0" fill="${frontPawColor}" stroke="${OUTLINE}" stroke-width="2.4"/>
      <path d="M 150,156 L 150,161 M 153,157 L 153,161" stroke="${id === 'billie' ? '#584f55' : OUTLINE}" stroke-width="1.4" stroke-linecap="round"/>
    `;

    bodySvg = `
      <ellipse cx="106" cy="167" rx="56" ry="8.5" fill="#2b1e15" opacity="0.22"/>
      ${farWing}
      <g transform="translate(0, ${breath.toFixed(1)})">
        <defs><clipPath id="${bodyClipId}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.base}"/>
        <g clip-path="url(#${bodyClipId})">${renderBodyCoatDetails(profile, 'sleep')}</g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
        ${nearWing}
      </g>
      ${renderTail(profile, 66, 152, 'sleep', phase, mood)}
      ${tuckedPaws}
      ${renderHead(profile, 134, 136 + breath * 0.6, { tilt: 9, mood, posture: 'sleep', blink: 1, phase, uid })}
    `;
    speechAnchor = { x: 158, y: 102 };
  } else if (posture === 'sit') {
    const breath = Math.sin(phase * 1.6) * 1.0;
    const isChunky = id === 'billie';
    const isSleek = id === 'raja';

    const bodyPath = isChunky
      ? `M 101,94 C 81,102 67,128 71,152 C 74,164 94,166 116,165 C 132,164 142,156 142,138 C 142,116 134,98 122,92 Z`
      : isSleek
        ? `M 106,96 C 88,104 75,128 78,152 C 80,163 96,165 114,164 C 128,163 135,155 135,136 C 135,116 130,98 120,93 Z`
        : `M 102,95 C 82,103 69,128 73,152 C 76,164 95,165 115,165 C 131,164 139,155 139,137 C 139,115 133,97 121,92 Z`;

    const farWing = isAngel ? renderAngelWing(96, 110 + breath, 10 + wingFlap * 0.35, 0.72, true) : '';
    const nearWing = isAngel ? renderAngelWing(92, 116 + breath, -5 - wingFlap * 0.4, 0.78, false) : '';

    const frontLeg1Color = id === 'rani' ? p.darkPatch : p.base;
    const paw1Tip = id === 'rani'
      ? `<ellipse cx="137" cy="161" rx="9.4" ry="5.6" fill="${p.blondePaw}" stroke="${OUTLINE}" stroke-width="2.4"/>
         <path d="M 140,159 L 140,163.5 M 143,160 L 143,163.5" stroke="${OUTLINE}" stroke-width="1.3" stroke-linecap="round"/>`
      : `<ellipse cx="135" cy="161" rx="${isChunky ? 9.6 : 8.2}" ry="5.4" fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.4"/>`;

    const frontLeg2Color = p.farLeg;
    const paw2Tip = `<ellipse cx="118" cy="162" rx="${isChunky ? 9.0 : 7.8}" ry="5.2" fill="${frontLeg2Color}" stroke="${OUTLINE}" stroke-width="2.4"/>`;

    const raniRuff = id === 'rani'
      ? `<path d="M 102,96 C 108,112 115,116 122,111 C 128,117 137,113 141,98 C 135,105 126,105 121,102 C 114,105 108,103 102,96 Z" fill="${p.darkPatch}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>`
      : '';

    const tailBehind = id === 'billie' ? '' : renderTail(profile, 74, 152, 'sit', phase, mood);
    const tailFront = id === 'billie' ? renderTail(profile, 74, 152, 'sit', phase, mood) : '';

    const isGroom = mood === 'groom';
    const groomY = Math.sin(phase * 5.2) * 5;
    const headY = (mood === 'meow' ? 71 : (isGroom ? 80 + groomY * 0.35 : 76)) + breath;
    const headTilt = mood === 'meow' ? -13 : (mood === 'greet' ? 8 : (isGroom ? 14 : 0));

    const swatPaw = mood === 'swat'
      ? `
        <g transform="translate(136, 118) rotate(-26)">
          <path d="M -8,0 L 18,-6 C 24,-7 27,-1 24,4 C 21,8 14,9 -6,11 Z" fill="${id === 'rani' ? p.darkPatch : p.base}" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
          ${id === 'rani' ? `<ellipse cx="20" cy="-1" rx="7.6" ry="5.6" fill="${p.blondePaw}" stroke="${OUTLINE}" stroke-width="2.2"/>` : ''}
          <path d="M 28,-13 Q 36,-4 31,7 M 34,-10 Q 41,-2 37,6" fill="none" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round"/>
        </g>
      `
      : isGroom
        ? `
          <g transform="translate(134, ${(116 + groomY).toFixed(1)}) rotate(-52)">
            <path d="M -6,0 L 16,-4 C 21,-5 23,0 20,4 C 17,7 10,8 -5,9 Z" fill="${id === 'rani' ? p.darkPatch : p.base}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
            ${id === 'rani' ? `<ellipse cx="18" cy="0" rx="6.8" ry="5.0" fill="${p.blondePaw}" stroke="${OUTLINE}" stroke-width="2.1"/>` : ''}
          </g>
        `
        : '';

    bodySvg = `
      <ellipse cx="107" cy="167" rx="44" ry="8" fill="#2b1e15" opacity="0.22"/>
      ${tailBehind}
      ${farWing}
      <g transform="translate(0, ${breath.toFixed(1)})">
        <defs><clipPath id="${bodyClipId}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.base}"/>
        <g clip-path="url(#${bodyClipId})">${renderBodyCoatDetails(profile, 'sit')}</g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M 86,134 Q 100,144 96,158" fill="none" stroke="${OUTLINE}" stroke-width="2.3" stroke-linecap="round"/>
        <!-- Tapered far front leg -->
        <path d="M 113,124 C 113,138 114,150 115,160 L 124,160 C 124,149 124,137 125,124" fill="${frontLeg2Color}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
        ${paw2Tip}
        <!-- Tapered near front leg -->
        ${(mood === 'swat' || isGroom) ? '' : `
          <path d="M 124,122 C 124,137 126,149 127,160 L 137,160 C 138,148 138,136 138,120" fill="${frontLeg1Color}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
          ${id === 'raja' ? `<path d="M 126,134 L 136,134 M 126,144 L 136,144" stroke="${p.stripe}" stroke-width="2.5" stroke-linecap="round"/>` : ''}
          ${paw1Tip}
        `}
        ${raniRuff}
        ${nearWing}
      </g>
      ${swatPaw}
      ${tailFront}
      ${renderHead(profile, 123, headY, { tilt: headTilt, mood: isGroom ? 'happy' : mood, posture: 'sit', blink: isGroom ? 1 : blink, phase, uid })}
    `;
    speechAnchor = { x: 168, y: 40 };
  } else if (posture === 'dance') {
    // Joyful disco boogie on hind legs (for Queen Rani & groovy Billie dancing with Kandy & Gavin!)
    const beat = Math.sin(phase * 5.2);
    const bounce = Math.abs(beat) * 11;
    const sway = beat * 8;
    const pawLiftA = -32 + beat * 24;
    const pawLiftB = -32 - beat * 24;
    const isChunky = id === 'billie';
    const bodyPath = isChunky
      ? `M 94,82 C 78,94 74,128 82,150 C 90,162 128,162 136,150 C 142,128 136,94 122,82 Z`
      : `M 96,84 C 82,96 78,128 85,150 C 92,161 124,161 131,150 C 138,128 132,96 120,84 Z`;
    const farWing = isAngel ? renderAngelWing(84, 102 - bounce, 18 + beat * 22, 0.78, true) : '';
    const nearWing = isAngel ? renderAngelWing(82, 108 - bounce, -14 - beat * 22, 0.84, false) : '';
    const pawCol = id === 'rani' ? p.darkPatch : p.base;

    bodySvg = `
      <ellipse cx="109" cy="167" rx="${(40 - bounce * 0.5).toFixed(1)}" ry="7.5" fill="#2b1e15" opacity="0.22"/>
      ${renderTail(profile, 82, 146 - bounce, 'quadruped', phase * 2.2, 'playful')}
      ${farWing}
      <g transform="translate(${(sway * 0.5).toFixed(1)}, ${(-bounce).toFixed(1)}) rotate(${(sway * 0.9).toFixed(1)} 108 138)">
        <!-- Back dancing paw raised in the air! -->
        <g transform="translate(132, 104) rotate(${pawLiftA.toFixed(1)})">
          <path d="M -4,-5 L 22,-7 C 27,-7 29,0 25,5 C 21,9 12,9 -4,9 Z" fill="${p.farLeg}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
          <ellipse cx="23" cy="-1" rx="7" ry="5" fill="${p.farLeg}" stroke="${OUTLINE}" stroke-width="2.1"/>
        </g>
        <!-- Standing hind legs grooving! -->
        <path d="M 94,144 L 91,162 L 104,162 L 105,146 Z" fill="${p.farLeg}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M 114,144 L 116,162 L 129,162 L 126,144 Z" fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="97" cy="163" rx="9" ry="5" fill="${p.farLeg}" stroke="${OUTLINE}" stroke-width="2.3"/>
        <ellipse cx="123" cy="163" rx="9.5" ry="5.2" fill="${p.base}" stroke="${OUTLINE}" stroke-width="2.3"/>
        <defs><clipPath id="${bodyClipId}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.base}"/>
        <g clip-path="url(#${bodyClipId})">${renderBodyCoatDetails(profile, 'sit')}</g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
        <!-- Front dancing paw waving high (showing Rani's blonde paw tip!) -->
        <g transform="translate(88, 106) rotate(${(180 - pawLiftB).toFixed(1)})">
          <path d="M -4,-5 L 22,-7 C 27,-7 29,0 25,5 C 21,9 12,9 -4,9 Z" fill="${pawCol}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
          <ellipse cx="23" cy="-1" rx="7.6" ry="5.4" fill="${id === 'rani' ? p.blondePaw : p.base}" stroke="${OUTLINE}" stroke-width="2.2"/>
        </g>
        ${nearWing}
        ${renderHead(profile, 110, 66, { tilt: sway * 1.1, mood: 'happy', posture: 'sit', blink, phase, uid })}
      </g>
    `;
    speechAnchor = { x: 148, y: 24 };
  } else {
    // QUADRUPED: Walking, Zoomies, Eating, Swatting, Spook Jump, Dig!
    const isSpook = mood === 'spook';
    const isEat = mood === 'eat';
    const isSwat = mood === 'swat';
    const isDig = mood === 'dig';

    const strideAmp = speed > 1.5 ? 24 : (speed > 0.1 ? 17 : 0);
    const bounce = isSpook ? -22 : (speed > 0.1 ? -Math.abs(Math.sin(phase)) * (speed > 1.5 ? 7.5 : 3.2) : Math.sin(phase) * 0.8);

    const flAngle = isSwat ? -56 + Math.sin(phase * 10) * 18 : (isDig ? -22 + Math.sin(phase * 8) * 20 : (isSpook ? 16 : Math.sin(phase) * strideAmp));
    const frAngle = isSpook ? 6 : (isDig ? -12 - Math.sin(phase * 8) * 18 : -Math.sin(phase) * strideAmp);
    const hlAngle = isSpook ? -18 : -Math.sin(phase) * strideAmp;
    const hrAngle = isSpook ? -8 : Math.sin(phase) * strideAmp;

    const bh = profile.build.bodyHeight;
    const bodyPath = isSpook
      ? `M 72,118 C 82,76 126,74 142,114 C 146,128 134,134 118,124 C 104,116 90,124 80,132 C 70,134 68,126 72,118 Z`
      : `M 70,115 C 72,${(96 / bh).toFixed(1)} 98,${(94 / bh).toFixed(1)} 126,${(97 / bh).toFixed(1)} C 144,${(99 / bh).toFixed(1)} 150,110 146,125 C 142,137 124,139 102,138 C 80,137 68,128 70,115 Z`;

    const farWing = isAngel ? renderAngelWing(108, (isSpook ? 88 : 99) + bounce, 14 + wingFlap * 0.8, 0.74, true) : '';
    const nearWing = isAngel ? renderAngelWing(102, (isSpook ? 94 : 105) + bounce, -10 - wingFlap, 0.80, false) : '';

    let headX = 148, headY = 90 + bounce;
    let headTilt = 0;
    if (isEat) {
      headX = 156; headY = 128 + Math.sin(phase * 5) * 3; headTilt = 28;
    } else if (isSpook) {
      headX = 148; headY = 92 + bounce; headTilt = -12;
    } else if (mood === 'meow') {
      headX = 146; headY = 85 + bounce; headTilt = -14;
    } else if (speed > 1.5) {
      headX = 152; headY = 92 + bounce; headTilt = 6;
    } else {
      headY += Math.sin(phase * 2) * 1.4;
    }

    const swatEffects = isSwat
      ? `<g transform="translate(174, ${(116 + bounce).toFixed(1)})">
           <path d="M 0,-12 Q 10,-2 4,10 M 7,-8 Q 16,0 11,10" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
         </g>`
      : '';

    // Cute cartoon spring/motion lines under Raja's paws during a spook jump!
    const spookLines = isSpook
      ? `<g stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round" opacity="0.65">
           <path d="M 78,154 L 74,162 M 94,155 L 92,163 M 126,155 L 128,163 M 142,154 L 146,162"/>
         </g>`
      : '';

    const shadowScale = isSpook ? 0.68 : 1.0;

    bodySvg = `
      <ellipse cx="110" cy="167" rx="${(52 * shadowScale).toFixed(1)}" ry="${(8.5 * shadowScale).toFixed(1)}" fill="#2b1e15" opacity="${isSpook ? '0.15' : '0.22'}"/>
      ${spookLines}

      <g transform="translate(0, ${bounce.toFixed(1)})">
        ${renderFelineLeg(profile, 89, 125, hrAngle, false, false)}
        ${renderFelineLeg(profile, 131, 125, frAngle, true, false)}
      </g>

      ${renderTail(profile, 72, (isSpook ? 114 : 108) + bounce, 'quadruped', phase, mood)}
      ${farWing}

      <g transform="translate(0, ${bounce.toFixed(1)})">
        <defs><clipPath id="${bodyClipId}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.base}"/>
        <g clip-path="url(#${bodyClipId})">${renderBodyCoatDetails(profile, 'quadruped')}</g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
        ${renderFelineLeg(profile, 83, 125, hlAngle, false, true)}
        ${renderFelineLeg(profile, 135, 125, flAngle, true, true)}
        ${nearWing}
      </g>

      ${swatEffects}
      ${renderHead(profile, headX, headY, { tilt: headTilt, mood, posture: 'quadruped', blink, phase, uid })}
    `;
    speechAnchor = { x: isSpook ? 166 : 174, y: isSpook ? 38 : 44 };
  }

  const flipGroupStart = facing === -1 ? `<g transform="translate(220, 0) scale(-1, 1)">` : `<g>`;
  const bubbleX = facing === -1 ? (220 - speechAnchor.x) : speechAnchor.x;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 190" width="${width}" height="${height}" style="overflow:visible;">
    ${flipGroupStart}
      ${bodySvg}
    </g>
    ${renderSpeechBubble(speech, bubbleX, speechAnchor.y)}
  </svg>`;
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.renderCatSVG = renderCatSVG;
})(window);
