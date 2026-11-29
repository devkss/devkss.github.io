// Articulated 2D Saturday-Morning Cel-Cartoon Rig for Milo the Blue-Merle Chihuahua!
// Includes: Sit, Energetic Quadruped/Yap/Scared, Signature 2-Leg Waving Party Trick,
// Snuggled-Under-Blanket Nap, Hiding-Under-Sofa Peek, and Springy Hop!

(function (global) {
const { CAT_PROFILES, OUTLINE } = global.BiddyBoo;

let _miloUid = 0;

function renderBowTie(x, y, tilt = 0, phase = 0) {
  const p = CAT_PROFILES.milo.palette;
  const bellSwing = Math.sin(phase * 4.5) * 9;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <!-- Turquoise collar band -->
      <path d="M -15,-2 Q 0,4 15,-2" fill="none" stroke="${OUTLINE}" stroke-width="6.4" stroke-linecap="round"/>
      <path d="M -15,-2 Q 0,4 15,-2" fill="none" stroke="${p.collar}" stroke-width="3.6" stroke-linecap="round"/>
      <!-- Dangling tiny glossy green collar bell (from Milo's real photos!) -->
      <g transform="translate(0, 4) rotate(${bellSwing.toFixed(1)})">
        <circle cx="0" cy="4.2" r="4.0" fill="${p.bell}" stroke="${OUTLINE}" stroke-width="1.8"/>
        <circle cx="-1.3" cy="2.9" r="1.2" fill="#b4f5c7"/>
        <line x1="-2.5" y1="5.2" x2="2.5" y2="5.2" stroke="${OUTLINE}" stroke-width="1.1"/>
      </g>
      <!-- Jaunty turquoise plaid bow tie -->
      <path d="M -1,0 L -13,-6.5 C -15,-2 -15,3 -13,6.5 L -1,1.5 Z" fill="${p.bowtie}" stroke="${OUTLINE}" stroke-width="2.0" stroke-linejoin="round"/>
      <path d="M 1,0 L 13,-6.5 C 15,-2 15,3 13,6.5 L 1,1.5 Z" fill="${p.bowtie}" stroke="${OUTLINE}" stroke-width="2.0" stroke-linejoin="round"/>
      <!-- Subtle bow tie plaid stripes -->
      <path d="M -8,-3.5 L -8,3.5 M 8,-3.5 L 8,3.5" stroke="${p.bowtieDark}" stroke-width="1.6" stroke-linecap="round"/>
      <!-- Cute coral center knot -->
      <rect x="-3.4" y="-3.2" width="6.8" height="7.2" rx="2.2" fill="${p.bowtieKnot}" stroke="${OUTLINE}" stroke-width="1.8"/>
    </g>
  `;
}

function renderMiloTail(x, y, phase, mood, posture) {
  const p = CAT_PROFILES.milo.palette;
  const isScared = mood === 'scared' || mood === 'wary';
  if (isScared) {
    // Nervous tucked-down Chihuahua tail!
    return `
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
        <path d="M 2,2 C -8,10 -10,20 -2,26" fill="none" stroke="${OUTLINE}" stroke-width="10.5" stroke-linecap="round"/>
        <path d="M 2,2 C -8,10 -10,20 -2,26" fill="none" stroke="${p.merleBase}" stroke-width="6.0" stroke-linecap="round"/>
      </g>
    `;
  }
  const wagSpeed = (posture === 'party_trick' || mood === 'yap' || mood === 'playful') ? 14 : 6.5;
  const wag = Math.sin(phase * wagSpeed) * (posture === 'party_trick' ? 16 : 11);
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${wag.toFixed(1)})">
      <!-- Feathery curved merle Chihuahua tail -->
      <path d="M 0,2 C -12,-2 -22,-14 -20,-28 C -19,-34 -11,-34 -9,-26 C -7,-16 -2,-7 4,-3 Z"
            fill="${p.merleBase}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M -18,-18 C -21,-26 -17,-33 -11,-29 C -9,-24 -12,-17 -18,-18 Z" fill="${p.merleDark}"/>
    </g>
  `;
}

function renderMiloHead(x, y, opts) {
  const { tilt = 0, mood = 'happy', posture = 'sit', blink = 0, phase = 0, uid = 'm' } = opts;
  const p = CAT_PROFILES.milo.palette;
  const clipId = `miloHeadClip_${uid}`;
  const isScared = mood === 'scared';
  const isWary = mood === 'wary';
  const isSleeping = posture === 'sleep';
  const isParty = posture === 'party_trick';
  const isYap = mood === 'yap' || mood === 'guard';

  // Huge iconic wide-set Chihuahua radar ears (droop slightly back when scared of Rani!)
  const earDroop = isScared ? 16 : (isWary ? 8 : Math.sin(phase * 3.4) * 2.5);
  const leftEar = `M -17,-8 L -34,-45 C -23,-42 -11,-31 -4,-19 Z`;
  const leftEarIn = `M -16,-11 L -29,-39 C -21,-36 -12,-28 -7,-18 Z`;
  const rightEar = `M 5,-19 C 12,-31 24,-42 35,-45 L 18,-8 Z`;
  const rightEarIn = `M 8,-18 C 13,-28 22,-36 30,-39 L 16,-11 Z`;

  // Classic Chihuahua apple-domed head + neat projecting little snout
  const headPath = `M -20,-6 C -21,-20 -11,-24 1,-24 C 13,-24 22,-19 22,-6 C 23,3 24,8 20,14 C 15,19 8,21 2,21 C -6,21 -14,18 -18,12 C -22,6 -21,1 -20,-6 Z`;

  // Blue-merle crown + warm sandy-tan cheeks, muzzle & iconic tan eyebrow pips!
  const markings = `
    <rect x="-30" y="-30" width="60" height="58" fill="${p.merleBase}"/>
    <!-- Subtle silver-blue merle dapples & dark charcoal merle patches -->
    <ellipse cx="-12" cy="-14" rx="8" ry="6" fill="${p.merleDark}" opacity="0.82"/>
    <ellipse cx="14" cy="-13" rx="7.5" ry="6" fill="${p.merleDark}" opacity="0.78"/>
    <ellipse cx="2" cy="-18" rx="9" ry="5" fill="${p.merleLight}" opacity="0.7"/>
    <circle cx="-16" cy="-4" r="4.5" fill="${p.merleDark}" opacity="0.7"/>
    <circle cx="17" cy="-3" r="4" fill="${p.merleDark}" opacity="0.65"/>
    <!-- Warm sandy-tan cheeks & Chihuahua muzzle! -->
    <path d="M -22,2 C -14,-1 -6,2 -3,6 C 3,3 14,1 24,3 L 24,23 L -22,23 Z" fill="${p.tan}"/>
    <!-- Soft merle bridge running neatly down nose ridge -->
    <path d="M -3,-10 C 0,-12 6,-10 7,3 C 5,6 0,6 -3,3 Z" fill="${p.merleBase}"/>
    <ellipse cx="3" cy="-2" rx="3.2" ry="5" fill="${p.merleDark}" opacity="0.45"/>
    <!-- Crisp white chin edge -->
    <ellipse cx="3" cy="18" rx="10" ry="4" fill="${p.whiteChest}"/>
    <!-- Iconic warm-tan Chihuahua eyebrow pips! -->
    <ellipse cx="-8.5" cy="-10.5" rx="4.6" ry="2.6" transform="rotate(-14, -8.5, -10.5)" fill="${p.tan}"/>
    <ellipse cx="11.5" cy="-10.5" rx="4.6" ry="2.6" transform="rotate(14, 11.5, -10.5)" fill="${p.tan}"/>
  `;

  // Expressive soulful dark Chihuahua eyes!
  const isStrain = mood === 'strain';
  const isRelief = mood === 'relief';
  let eyesSvg = '';
  if (isSleeping) {
    eyesSvg = `
      <path d="M -13,-2 Q -8,3 -3,-2" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M 6,-2 Q 11,3 16,-2" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
    `;
  } else if (isStrain) {
    // Classic hilarious cartoon "> <" concentrating eyes + rosy straining cheeks!
    eyesSvg = `
      <path d="M -13,-6 L -5,-2 L -13,2" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 16,-6 L 8,-2 L 16,2" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="-14" cy="5.5" rx="4.2" ry="2.4" fill="#ef7e8e" opacity="0.52"/>
      <ellipse cx="17" cy="5.5" rx="4.2" ry="2.4" fill="#ef7e8e" opacity="0.52"/>
    `;
  } else if (isRelief) {
    // Blissful relaxed "^ ^" happy relief squint eyes while cocking his leg on the pee mat!
    eyesSvg = `
      <path d="M -13,0 Q -8,-6 -3,0" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M 6,0 Q 11,-6 16,0" fill="none" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>
    `;
  } else if (blink > 0.55) {
    eyesSvg = `
      <path d="M -13,-2 Q -8,-5 -3,-2" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M 6,-2 Q 11,-5 16,-2" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
    `;
  } else if (isScared) {
    // Huge saucer-wide terrified Chihuahua eyes!
    const jitter = Math.sin(phase * 18) * 0.9;
    eyesSvg = `
      <circle cx="-8.5" cy="-2" r="6.4" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.1"/>
      <circle cx="${(-8 + jitter).toFixed(1)}" cy="-2" r="2.7" fill="${p.eye}"/>
      <circle cx="-9.5" cy="-3.5" r="1.2" fill="#ffffff"/>
      <circle cx="11.5" cy="-2" r="6.4" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.1"/>
      <circle cx="${(12 + jitter).toFixed(1)}" cy="-2" r="2.7" fill="${p.eye}"/>
      <circle cx="10.2" cy="-3.5" r="1.2" fill="#ffffff"/>
    `;
  } else {
    const r = isParty ? 6.0 : 5.6;
    const waryLid = isWary
      ? `<path d="M -15,-9 L -2,-9 L -2,-3.5 L -15,-5 Z" fill="${p.merleBase}" stroke="${OUTLINE}" stroke-width="1.6"/>
         <path d="M 5,-9 L 18,-9 L 18,-5 L 5,-3.5 Z" fill="${p.merleBase}" stroke="${OUTLINE}" stroke-width="1.6"/>`
      : '';
    eyesSvg = `
      <circle cx="-8.5" cy="-2" r="${r}" fill="${p.eye}" stroke="${OUTLINE}" stroke-width="1.9"/>
      <circle cx="-10.2" cy="-3.8" r="2.1" fill="#ffffff"/>
      <circle cx="-6.8" cy="0.2" r="0.9" fill="#ffffff" opacity="0.75"/>
      <circle cx="11.5" cy="-2" r="${r}" fill="${p.eye}" stroke="${OUTLINE}" stroke-width="1.9"/>
      <circle cx="9.8" cy="-3.8" r="2.1" fill="#ffffff"/>
      <circle cx="13.2" cy="0.2" r="0.9" fill="#ffffff" opacity="0.75"/>
      ${waryLid}
    `;
  }

  // Cute doggie snout, glossy black button nose & mouth/lolling tongue!
  let mouthSvg = '';
  if (isParty) {
    // Signature Party Trick: Big happy smile with pink dog tongue lolling out & bouncing!
    const tongueWag = Math.sin(phase * 10) * 1.4;
    mouthSvg = `
      <path d="M -4,11 C -2,18 9,18 11,11 Q 3.5,9.5 -4,11 Z" fill="#822234" stroke="${OUTLINE}" stroke-width="1.9"/>
      <path d="M 0,12 C 0,22 7.5,22 7.5,12 Z" transform="translate(${(tongueWag * 0.4).toFixed(1)}, 0)"
            fill="${p.tongue}" stroke="${OUTLINE}" stroke-width="1.7"/>
      <line x1="3.8" y1="13" x2="3.8" y2="18.5" stroke="#c84c65" stroke-width="1.0" stroke-linecap="round"/>
    `;
  } else if (isYap) {
    const barkOpen = 3.5 + Math.abs(Math.sin(phase * 11)) * 4.5;
    mouthSvg = `
      <ellipse cx="3.5" cy="${(12.2 + barkOpen * 0.25).toFixed(1)}" rx="5.4" ry="${barkOpen.toFixed(1)}" fill="#822234" stroke="${OUTLINE}" stroke-width="1.9"/>
      <ellipse cx="3.5" cy="${(13.5 + barkOpen * 0.35).toFixed(1)}" rx="3.2" ry="2.0" fill="${p.tongue}"/>
    `;
  } else if (isScared) {
    mouthSvg = `<ellipse cx="3.5" cy="13.5" rx="3.2" ry="3.4" fill="#822234" stroke="${OUTLINE}" stroke-width="1.8"/>`;
  } else if (isStrain) {
    // Cute tiny wavy concentrating grimace mouth
    mouthSvg = `<path d="M -2.5,12.5 Q 0.5,10.5 3.5,12.5 Q 6.5,14.5 9.5,12.5" fill="none" stroke="${OUTLINE}" stroke-width="2.1" stroke-linecap="round"/>`;
  } else if (mood === 'eat') {
    const chew = Math.abs(Math.sin(phase * 6)) * 3.2;
    mouthSvg = `<ellipse cx="3.5" cy="13" rx="3.4" ry="${(1.4 + chew).toFixed(1)}" fill="#822234" stroke="${OUTLINE}" stroke-width="1.8"/>`;
  } else {
    // Playful happy Chihuahua grin (tiny pink tongue peek when energetic!)
    const tonguePeek = (mood === 'playful')
      ? `<path d="M 1.2,12.2 C 1.2,16.8 6.0,16.8 6.0,12.2 Z" fill="${p.tongue}" stroke="${OUTLINE}" stroke-width="1.4"/>`
      : '';
    mouthSvg = `
      <path d="M -3,11.2 Q 0.5,14.5 3.5,11.2 Q 6.5,14.5 10,11.2" fill="none" stroke="${OUTLINE}" stroke-width="1.9" stroke-linecap="round"/>
      ${tonguePeek}
    `;
  }

  // Shiny black doggie nose!
  const noseSvg = `
    <ellipse cx="3.5" cy="6.8" rx="4.8" ry="3.6" fill="${p.nose}" stroke="${OUTLINE}" stroke-width="1.6"/>
    <ellipse cx="2.0" cy="5.5" rx="1.6" ry="0.9" fill="#ffffff" opacity="0.55"/>
    <line x1="3.5" y1="10.0" x2="3.5" y2="11.6" stroke="${OUTLINE}" stroke-width="1.7" stroke-linecap="round"/>
  `;

  // Optional favourite scruffy brown teddy bear clenched adorably in Milo's mouth! (V1.22)
  const mouthTeddySvg = opts.carryingTeddy
    ? renderMiniBrownTeddy(18, 22, 16 + Math.sin(phase * 6) * 8, false, 0.86)
    : '';

  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})">
      <defs><clipPath id="${clipId}"><path d="${headPath}"/></clipPath></defs>

      <!-- Huge Chihuahua Radar Ears -->
      <g transform="rotate(${(-earDroop).toFixed(1)}, -15, -14)">
        <path d="${leftEar}" fill="${p.merleDark}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="${leftEarIn}" fill="${p.earInner}"/>
      </g>
      <g transform="rotate(${earDroop.toFixed(1)}, 15, -14)">
        <path d="${rightEar}" fill="${p.merleDark}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="${rightEarIn}" fill="${p.earInner}"/>
      </g>

      <!-- Head silhouette + Blue-Merle & Tan Clipped Markings -->
      <path d="${headPath}" fill="${p.merleBase}"/>
      <g clip-path="url(#${clipId})">${markings}</g>
      <path d="${headPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>

      ${eyesSvg}
      ${mouthSvg}
      ${noseSvg}
      ${mouthTeddySvg}
    </g>
  `;
}

// Reusable miniature scruffy brown teddy bear SVG (carried in Milo's mouth OR hilariously humped! V1.22)
function renderMiniBrownTeddy(x, y, rot = 0, blushing = false, scale = 1.0) {
  const eyes = blushing
    ? `<circle cx="-4.2" cy="-13" r="2.8" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.3"/>
       <circle cx="-4.2" cy="-13" r="1.2" fill="#1c1411"/>
       <circle cx="4.2" cy="-13" r="2.8" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.3"/>
       <circle cx="4.2" cy="-13" r="1.2" fill="#1c1411"/>
       <ellipse cx="-7.5" cy="-9.5" rx="2.6" ry="1.5" fill="#ff7fa0" opacity="0.72"/>
       <ellipse cx="7.5" cy="-9.5" rx="2.6" ry="1.5" fill="#ff7fa0" opacity="0.72"/>
       <path d="M 10,-22 Q 14,-18 11,-14 Q 8,-18 10,-22 Z" fill="#70d6ff" stroke="${OUTLINE}" stroke-width="1.1"/>`
    : `<circle cx="-4.2" cy="-13" r="1.7" fill="#1c1411"/><circle cx="4.2" cy="-13" r="1.7" fill="#1c1411"/>`;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scale.toFixed(2)})">
      <ellipse cx="-9" cy="8" rx="6" ry="5" fill="#8f5732" stroke="${OUTLINE}" stroke-width="2"/>
      <ellipse cx="9" cy="8" rx="6" ry="5" fill="#8f5732" stroke="${OUTLINE}" stroke-width="2"/>
      <ellipse cx="0" cy="2" rx="11.5" ry="10.5" fill="#9c6138" stroke="${OUTLINE}" stroke-width="2.2"/>
      <ellipse cx="0" cy="3" rx="6.5" ry="6" fill="#d9ab7c" stroke="${OUTLINE}" stroke-width="1.2"/>
      <ellipse cx="-12" cy="-1" rx="4.8" ry="3.8" transform="rotate(-24 -12 -1)" fill="#8f5732" stroke="${OUTLINE}" stroke-width="1.9"/>
      <ellipse cx="12" cy="-1" rx="4.8" ry="3.8" transform="rotate(24 12 -1)" fill="#8f5732" stroke="${OUTLINE}" stroke-width="1.9"/>
      <circle cx="-9" cy="-18" r="4.8" fill="#8f5732" stroke="${OUTLINE}" stroke-width="2"/>
      <circle cx="-9" cy="-18" r="2.2" fill="#cfa072"/>
      <circle cx="9" cy="-18" r="4.8" fill="#8f5732" stroke="${OUTLINE}" stroke-width="2"/>
      <circle cx="9" cy="-18" r="2.2" fill="#cfa072"/>
      <circle cx="0" cy="-11.5" r="10.2" fill="#a6683d" stroke="${OUTLINE}" stroke-width="2.2"/>
      <ellipse cx="0" cy="-8.5" rx="5" ry="3.8" fill="#e0b589" stroke="${OUTLINE}" stroke-width="1.2"/>
      <ellipse cx="0" cy="-9.8" rx="2.2" ry="1.5" fill="#3a2419"/>
      <path d="M -2,-7 Q 0,${blushing ? '-8.5' : '-5.4'} 2,-7" fill="none" stroke="#3a2419" stroke-width="1.3" stroke-linecap="round"/>
      ${eyes}
      <polygon points="0,-2 -4.8,-4.3 -4.8,0.4" fill="#d94848" stroke="${OUTLINE}" stroke-width="1.1"/>
      <polygon points="0,-2 4.8,-4.3 4.8,0.4" fill="#d94848" stroke="${OUTLINE}" stroke-width="1.1"/>
    </g>
  `;
}

// Slender nimble fawn Chihuahua leg
function renderDogLeg(hipX, hipY, angle, isFront, isNear) {
  const p = CAT_PROFILES.milo.palette;
  const col = isNear ? p.tan : p.tanDark;
  const legPath = isFront
    ? `M -4.2,-2 C -4.4,10 -3.2,22 -2.8,33 L 3.0,33 C 3.4,21 4.4,10 4.2,-2 Z`
    : `M -6.4,-3 C -8.2,7 -6.6,17 -3.4,22 C -3.0,27 -2.6,31 -2.4,34 L 2.8,34 C 3.0,26 4.0,19 5.2,12 C 6.2,6 5.6,0 4.8,-3 Z`;
  const outlinePath = isFront
    ? `M -4.2,2 C -4.2,12 -3.2,22 -2.8,33 M 3.0,33 C 3.4,21 4.2,11 4.2,2`
    : `M -6.8,2 C -8.0,9 -6.4,18 -3.4,22 C -3.0,27 -2.6,31 -2.4,34 M 2.8,34 C 3.0,26 4.0,19 5.2,12 C 6.0,7 5.6,2 5.0,0`;

  return `
    <g transform="translate(${hipX.toFixed(1)}, ${hipY.toFixed(1)}) rotate(${angle.toFixed(1)})">
      <path d="${legPath}" fill="${col}"/>
      <path d="${outlinePath}" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="2.0" cy="34.5" rx="5.8" ry="3.8" fill="${col}" stroke="${OUTLINE}" stroke-width="2.2"/>
    </g>
  `;
}

// Speech / Bark / Action bubble for Milo
function renderMiloSpeech(text, x, y) {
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
      </g>
    `;
  }
  const isBurst = text === 'YAP!' || text === 'TA-DA!' || text === 'YIPE!!' || text === 'MY BALL!';
  const bg = text === 'TA-DA!' ? '#ffe45e' : (text === 'YIPE!!' ? '#ffd1dc' : (isBurst ? '#d7f7ff' : '#ffffff'));
  const w = Math.max(62, text.length * 10.2 + 24);
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      <rect x="${(-w / 2).toFixed(1)}" y="-30" width="${w.toFixed(1)}" height="33" rx="14" fill="${bg}" stroke="${OUTLINE}" stroke-width="2.6"/>
      <path d="M -7,3 L -13,13 L 2,3 Z" fill="${bg}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M -6,2 L 1,2" stroke="${bg}" stroke-width="3.8"/>
      <text x="0" y="-8" text-anchor="middle" font-family="'Comic Sans MS', 'Trebuchet MS', sans-serif" font-weight="900" font-size="14.8" fill="${OUTLINE}">${text}</text>
    </g>
  `;
}

function renderMiloSVG(opts = {}) {
  const p = CAT_PROFILES.milo.palette;
  const uid = opts.uid || `milo_${++_miloUid}`;
  const posture = opts.posture || 'sit';
  const mood = opts.mood || 'happy';
  const phase = opts.phase ?? 0;
  const speed = opts.speed ?? (posture === 'quadruped' ? 1 : 0);
  const facing = opts.facing ?? 1;
  const blink = opts.blink ?? 0;
  const speech = opts.speech || '';
  const jumpTilt = opts.jumpTilt ?? 0;
  const underBlanket = opts.underBlanket !== false;
  const carryingTeddy = Boolean(opts.carryingTeddy);
  const width = opts.width || 220;
  const height = opts.height || 190;
  const bodyClip = `miloBodyClip_${uid}`;

  let bodySvg = '';
  let speechAnchor = { x: 164, y: 40 };

  if (posture === 'sofa_hide') {
    // Scared of Rani — hiding right beneath the dark navy sofa edge! Only giant nervous ears & wide eyes peek out!
    const tremble = Math.sin(phase * 22) * 1.4;
    bodySvg = `
      <!-- Deep dark shadow pool right beneath the sofa skirt -->
      <ellipse cx="110" cy="158" rx="48" ry="12" fill="#120e14" opacity="0.92"/>
      <g transform="translate(${(110 + tremble).toFixed(1)}, 148) scale(0.84)">
        <!-- Huge nervous Chihuahua radar ears peeking from under sofa -->
        <path d="M -16,-6 L -34,-34 C -22,-31 -10,-22 -4,-12 Z" fill="${p.merleDark}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M -15,-9 L -28,-28 C -20,-26 -12,-19 -7,-12 Z" fill="${p.earInner}"/>
        <path d="M 4,-12 C 10,-22 22,-31 34,-34 L 16,-6 Z" fill="${p.merleDark}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M 7,-12 C 12,-19 20,-26 28,-28 L 15,-9 Z" fill="${p.earInner}"/>
        <!-- Top of blue-merle head peeking out of darkness -->
        <path d="M -20,8 C -21,-10 -12,-18 0,-18 C 12,-18 21,-10 20,8 Z" fill="${p.merleBase}" stroke="${OUTLINE}" stroke-width="2.6"/>
        <ellipse cx="-8" cy="-9" rx="4.2" ry="2.2" fill="${p.tan}"/>
        <ellipse cx="8" cy="-9" rx="4.2" ry="2.2" fill="${p.tan}"/>
        <!-- Giant terrified peeking eyes -->
        <circle cx="-8.5" cy="-1" r="6.2" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.1"/>
        <circle cx="-7.5" cy="-1" r="2.6" fill="${p.eye}"/>
        <circle cx="-9.5" cy="-2.8" r="1.2" fill="#ffffff"/>
        <circle cx="8.5" cy="-1" r="6.2" fill="#ffffff" stroke="${OUTLINE}" stroke-width="2.1"/>
        <circle cx="9.5" cy="-1" r="2.6" fill="${p.eye}"/>
        <circle cx="7.5" cy="-2.8" r="1.2" fill="#ffffff"/>
        <!-- Tiny peeking black nose -->
        <ellipse cx="0" cy="6.5" rx="4.2" ry="3.0" fill="${p.nose}"/>
      </g>
    `;
    speechAnchor = { x: 145, y: 102 };
  } else if (posture === 'sleep') {
    const breath = Math.sin(phase * 1.6) * 2.0;
    if (underBlanket) {
      // MILO SNUGGLED COZILY UNDER HIS OWN SKY-BLUE PLAID BLANKET!!
      const blanketPath = `M 42,162 C 36,132 58,112 96,112 C 128,112 146,126 150,152 C 152,162 138,167 98,167 C 60,167 45,166 42,162 Z`;
      bodySvg = `
        <ellipse cx="104" cy="168" rx="64" ry="8.5" fill="#2b1e15" opacity="0.22"/>
        <!-- Cozy plaid blanket dome gently rising & falling with breathing! -->
        <g transform="translate(0, ${breath.toFixed(1)})">
          <defs><clipPath id="${bodyClip}"><path d="${blanketPath}"/></clipPath></defs>
          <path d="${blanketPath}" fill="${p.blanketMain}"/>
          <g clip-path="url(#${bodyClip})">
            <!-- Plaid stripes on Milo's blanket -->
            <path d="M 55,108 L 50,170 M 82,108 L 78,170 M 110,108 L 108,170 M 136,112 L 136,170" stroke="${p.blanketStripe}" stroke-width="5" opacity="0.55"/>
            <path d="M 35,134 Q 95,126 155,136 M 35,152 Q 95,146 155,154" fill="none" stroke="${p.blanketAccent}" stroke-width="4" opacity="0.65"/>
            <!-- Soft folded cuff edge around Milo's face -->
            <path d="M 118,120 C 134,124 146,136 148,154 L 135,160 C 132,142 122,130 110,126 Z" fill="${p.blanketAccent}" stroke="${OUTLINE}" stroke-width="2.2"/>
          </g>
          <path d="${blanketPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
        </g>
        <!-- Tiny wagging merle tail tip peeking out left side of blanket! -->
        <path d="M 45,158 C 34,154 30,146 37,142 C 42,140 46,146 48,153 Z" fill="${p.merleDark}" stroke="${OUTLINE}" stroke-width="2.3"/>
        <!-- Milo's adorable head & giant radar ears poking snugly out from beneath the blanket! -->
        ${renderMiloHead(146, 142 + breath * 0.5, { tilt: 12, mood: 'happy', posture: 'sleep', blink: 1, phase, uid })}
      `;
      speechAnchor = { x: 168, y: 98 };
    } else {
      // Curled-up Chihuahua ball (if napping on sofa/floor away from blanket)
      const bodyPath = `M 66,158 C 58,138 74,120 100,120 C 124,120 142,132 145,153 C 146,162 134,166 104,166 C 78,166 69,164 66,158 Z`;
      bodySvg = `
        <ellipse cx="106" cy="167" rx="50" ry="8" fill="#2b1e15" opacity="0.22"/>
        <g transform="translate(0, ${breath.toFixed(1)})">
          <defs><clipPath id="${bodyClip}"><path d="${bodyPath}"/></clipPath></defs>
          <path d="${bodyPath}" fill="${p.merleBase}"/>
          <g clip-path="url(#${bodyClip})">
            <ellipse cx="86" cy="134" rx="16" ry="11" fill="${p.merleDark}" opacity="0.78"/>
            <ellipse cx="114" cy="132" rx="14" ry="10" fill="${p.merleDark}" opacity="0.72"/>
            <ellipse cx="102" cy="156" rx="34" ry="11" fill="${p.tan}"/>
          </g>
          <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.7"/>
        </g>
        ${renderMiloHead(134, 140 + breath * 0.5, { tilt: 10, mood: 'happy', posture: 'sleep', blink: 1, phase, uid })}
      `;
      speechAnchor = { x: 158, y: 100 };
    }
  } else if (posture === 'party_trick') {
    // SIGNATURE PARTY TRICK: Standing proudly UP on 2 back hind legs, front legs waving, pink tongue out!!
    const bounce = Math.abs(Math.sin(phase * 6)) * -4.5;
    const waveL = -36 + Math.sin(phase * 12) * 28;
    const waveR = 36 - Math.sin(phase * 12) * 28;
    const bodyPath = `M 94,86 C 85,104 82,126 88,144 C 95,154 123,154 130,144 C 136,126 133,104 124,86 Z`;

    bodySvg = `
      <ellipse cx="109" cy="167" rx="32" ry="7.5" fill="#2b1e15" opacity="0.22"/>
      ${renderMiloTail(88, 140 + bounce, phase, 'playful', 'party_trick')}
      <g transform="translate(0, ${bounce.toFixed(1)})">
        <!-- Two sturdy little hind legs standing upright on floor! -->
        <path d="M 94,142 L 92,163 L 103,163 L 104,142 Z" fill="${p.tanDark}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="99" cy="164" rx="8.5" ry="4.5" fill="${p.tanDark}" stroke="${OUTLINE}" stroke-width="2.3"/>
        <path d="M 114,142 L 114,163 L 125,163 L 124,142 Z" fill="${p.tan}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="122" cy="164" rx="8.5" ry="4.5" fill="${p.tan}" stroke="${OUTLINE}" stroke-width="2.3"/>

        <!-- Upright Chihuahua torso (merle sides, tan tummy, crisp white chest!) -->
        <defs><clipPath id="${bodyClip}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.merleBase}"/>
        <g clip-path="url(#${bodyClip})">
          <ellipse cx="90" cy="122" rx="12" ry="18" fill="${p.merleDark}" opacity="0.72"/>
          <ellipse cx="128" cy="122" rx="12" ry="18" fill="${p.merleDark}" opacity="0.65"/>
          <ellipse cx="109" cy="126" rx="16" ry="22" fill="${p.tan}"/>
          <ellipse cx="109" cy="102" rx="15" ry="16" fill="${p.whiteChest}"/>
        </g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>

        <!-- Waving Left Front Paw! -->
        <g transform="translate(92, 102) rotate(${waveL.toFixed(1)})">
          <path d="M 2,0 L -22,-10 C -26,-11 -28,-6 -24,-3 L -2,8 Z" fill="${p.tan}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
          <ellipse cx="-24" cy="-7" rx="5.5" ry="4.2" fill="${p.tan}" stroke="${OUTLINE}" stroke-width="2.2"/>
          <path d="M -32,-16 Q -37,-8 -32,0" fill="none" stroke="${OUTLINE}" stroke-width="1.9" stroke-linecap="round"/>
        </g>

        <!-- Waving Right Front Paw! -->
        <g transform="translate(126, 102) rotate(${waveR.toFixed(1)})">
          <path d="M -2,0 L 22,-10 C 26,-11 28,-6 24,-3 L 2,8 Z" fill="${p.tan}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
          <ellipse cx="24" cy="-7" rx="5.5" ry="4.2" fill="${p.tan}" stroke="${OUTLINE}" stroke-width="2.2"/>
          <path d="M 32,-16 Q 37,-8 32,0" fill="none" stroke="${OUTLINE}" stroke-width="1.9" stroke-linecap="round"/>
        </g>

        ${renderBowTie(109, 93, 0, phase * 2)}
        ${renderMiloHead(109, 66, { tilt: Math.sin(phase * 5) * 5, mood: 'playful', posture: 'party_trick', blink, phase, uid })}
      </g>
    `;
    speechAnchor = { x: 162, y: 26 };
  } else if (posture === 'sit') {
    const breath = Math.sin(phase * 2.2) * 1.0;
    const bodyPath = `M 104,98 C 86,106 75,128 78,152 C 80,163 95,165 114,164 C 127,163 135,155 135,137 C 135,117 130,101 119,95 Z`;
    const headTilt = mood === 'yap' ? -12 : (mood === 'scared' ? -4 : 0);

    bodySvg = `
      <ellipse cx="107" cy="167" rx="38" ry="7.5" fill="#2b1e15" opacity="0.22"/>
      ${renderMiloTail(77, 150, phase, mood, 'sit')}
      <g transform="translate(0, ${breath.toFixed(1)})">
        <defs><clipPath id="${bodyClip}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.merleBase}"/>
        <g clip-path="url(#${bodyClip})">
          <ellipse cx="88" cy="126" rx="14" ry="15" fill="${p.merleDark}" opacity="0.78"/>
          <ellipse cx="96" cy="148" rx="16" ry="13" fill="${p.merleDark}" opacity="0.62"/>
          <ellipse cx="122" cy="136" rx="15" ry="22" fill="${p.tan}"/>
          <ellipse cx="122" cy="112" rx="14" ry="15" fill="${p.whiteChest}"/>
        </g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M 88,136 Q 100,145 96,158" fill="none" stroke="${OUTLINE}" stroke-width="2.1" stroke-linecap="round"/>
        <!-- Slender tan front legs -->
        <path d="M 114,126 L 115,161 L 122,161 L 123,126" fill="${p.tanDark}" stroke="${OUTLINE}" stroke-width="2.3" stroke-linejoin="round"/>
        <ellipse cx="119" cy="162" rx="6.2" ry="4.0" fill="${p.tanDark}" stroke="${OUTLINE}" stroke-width="2.2"/>
        <path d="M 124,124 L 126,161 L 134,161 L 134,123" fill="${p.tan}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="132" cy="162" rx="6.6" ry="4.2" fill="${p.tan}" stroke="${OUTLINE}" stroke-width="2.2"/>
        ${renderBowTie(122, 104, 4, phase)}
      </g>
      ${renderMiloHead(122, 77 + breath, { tilt: headTilt, mood, posture: 'sit', blink, phase, uid, carryingTeddy })}
    `;
    speechAnchor = { x: 168, y: 36 };
  } else if (posture === 'pee_mat') {
    // ACTION #1 (V1.20): Milo cocking his near hind leg high up & weeing onto his kitchen pee mat!
    const legLift = -76 + Math.sin(phase * 5.2) * 5;
    const streamDash = (phase * 42) % 14;
    const bodyPath = `M 76,118 C 78,103 102,101 128,103 C 142,105 147,114 143,126 C 139,136 122,138 102,137 C 84,136 74,129 76,118 Z`;

    bodySvg = `
      <ellipse cx="110" cy="167" rx="44" ry="7.5" fill="#2b1e15" opacity="0.22"/>
      <!-- Animated glistening golden cartoon pee arc onto the mat beneath him! -->
      <path d="M 90,136 Q 82,150 76,166" fill="none" stroke="#e8c83c" stroke-width="4.2" stroke-linecap="round" opacity="0.72"/>
      <path d="M 90,136 Q 82,150 76,166" fill="none" stroke="#fff49a" stroke-width="2.2" stroke-linecap="round"
            stroke-dasharray="5 5" stroke-dashoffset="${(-streamDash).toFixed(1)}"/>
      <ellipse cx="76" cy="167" rx="${(6 + Math.abs(Math.sin(phase * 7)) * 3.5).toFixed(1)}" ry="2.6" fill="#f5dc4e" opacity="0.78"/>
      <!-- Far hind leg planted steadily + both front legs planted -->
      ${renderDogLeg(94, 129, 4, false, false)}
      ${renderDogLeg(129, 129, -3, true, false)}
      ${renderMiloTail(78, 114, phase * 1.4, 'playful', 'quadruped')}
      <g>
        <defs><clipPath id="${bodyClip}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.merleBase}"/>
        <g clip-path="url(#${bodyClip})">
          <ellipse cx="92" cy="112" rx="14" ry="10" fill="${p.merleDark}" opacity="0.80"/>
          <ellipse cx="115" cy="115" rx="13" ry="10" fill="${p.merleDark}" opacity="0.72"/>
          <circle cx="104" cy="107" r="6" fill="${p.merleLight}" opacity="0.65"/>
          <path d="M 80,127 Q 112,138 140,126 L 142,140 L 80,140 Z" fill="${p.tan}"/>
          <ellipse cx="137" cy="119" rx="11" ry="13" fill="${p.whiteChest}"/>
        </g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
        <!-- COCKED NEAR HIND LEG lifted high sideways! -->
        ${renderDogLeg(88, 128, legLift, false, true)}
        ${renderDogLeg(133, 129, 4, true, true)}
        ${renderBowTie(139, 117, 14, phase)}
      </g>
      ${renderMiloHead(146, 92, { tilt: -6, mood: 'relief', posture: 'pee_mat', blink: 0, phase, uid })}
    `;
    speechAnchor = { x: 170, y: 38 };
  } else if (posture === 'poop_squat') {
    // ACTION #2 (V1.20): Classic hilarious arched-back Chihuahua poop squat!
    const wiggle = Math.sin(phase * 14) * 1.6;
    const squatBody = `M 72,135 C 76,108 100,98 128,103 C 142,106 147,116 141,128 C 134,137 112,140 94,145 C 80,149 69,145 72,135 Z`;

    bodySvg = `
      <ellipse cx="108" cy="167" rx="46" ry="7.5" fill="#2b1e15" opacity="0.22"/>
      <!-- Tail perked horizontally out behind -->
      <path d="M 73,134 Q 56,128 48,118" fill="none" stroke="${OUTLINE}" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M 73,134 Q 56,128 48,118" fill="none" stroke="${p.merleDark}" stroke-width="3.6" stroke-linecap="round"/>
      <g transform="translate(${wiggle.toFixed(1)}, 0)">
        <!-- Deeply crouched far hind leg & braced far front leg -->
        ${renderDogLeg(86, 138, -28, false, false)}
        ${renderDogLeg(130, 129, -8, true, false)}
        <defs><clipPath id="${bodyClip}"><path d="${squatBody}"/></clipPath></defs>
        <path d="${squatBody}" fill="${p.merleBase}"/>
        <g clip-path="url(#${bodyClip})">
          <ellipse cx="92" cy="116" rx="15" ry="11" fill="${p.merleDark}" opacity="0.80"/>
          <ellipse cx="115" cy="115" rx="13" ry="10" fill="${p.merleDark}" opacity="0.72"/>
          <path d="M 76,134 Q 112,142 139,128 L 142,148 L 74,148 Z" fill="${p.tan}"/>
          <ellipse cx="137" cy="119" rx="11" ry="13" fill="${p.whiteChest}"/>
        </g>
        <path d="${squatBody}" fill="none" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
        <!-- Deeply bent near hind leg & braced near front leg -->
        ${renderDogLeg(80, 140, -22, false, true)}
        ${renderDogLeg(134, 129, -4, true, true)}
        ${renderBowTie(139, 117, 16, phase)}
        ${renderMiloHead(146, 94, { tilt: 10, mood: 'strain', posture: 'poop_squat', blink: 0, phase, uid })}
      </g>
    `;
    speechAnchor = { x: 170, y: 40 };
  } else if (posture === 'hump_teddy') {
    // COMEDY ACTION (V1.22): Milo straddling his poor blushing brown teddy bear with hilarious hip wiggle!
    const thrust = Math.sin(phase * 18) * 5.2;
    const bounce = Math.abs(Math.sin(phase * 18)) * -3.5;
    const bodyPath = `M 78,128 C 82,108 106,96 130,98 C 142,100 148,110 143,124 C 138,136 116,142 96,142 C 82,142 75,137 78,128 Z`;

    bodySvg = `
      <ellipse cx="116" cy="167" rx="50" ry="8" fill="#2b1e15" opacity="0.24"/>
      <!-- Poor blushing wide-eyed brown teddy bear lying underneath Milo! -->
      ${renderMiniBrownTeddy(132, 152, 74 + Math.sin(phase * 18) * 4, true, 1.16)}
      <!-- Comical floating little pink hearts & motion lines -->
      <g fill="#ff6b9c" opacity="0.88">
        <path d="M 158,76 C 154,71 154,66 158,66 C 160,66 161,68 161,69 C 161,68 162,66 164,66 C 168,66 168,71 164,76 L 161,79 Z"
              transform="translate(0, ${(Math.sin(phase * 8) * 4).toFixed(1)})"/>
      </g>
      <g transform="translate(${(thrust * 0.7).toFixed(1)}, ${bounce.toFixed(1)})">
        ${renderDogLeg(88, 134, -14 + thrust * 2, false, false)}
        ${renderMiloTail(78, 126, phase * 2.8, 'playful', 'quadruped')}
        <defs><clipPath id="${bodyClip}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.merleBase}"/>
        <g clip-path="url(#${bodyClip})">
          <ellipse cx="94" cy="118" rx="14" ry="10" fill="${p.merleDark}" opacity="0.78"/>
          <ellipse cx="118" cy="112" rx="13" ry="10" fill="${p.merleDark}" opacity="0.72"/>
          <path d="M 80,131 Q 114,142 141,126 L 143,146 L 78,146 Z" fill="${p.tan}"/>
          <ellipse cx="137" cy="116" rx="11" ry="13" fill="${p.whiteChest}"/>
        </g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
        <!-- Hind legs braced & front paws clutching poor teddy bear! -->
        ${renderDogLeg(82, 135, -18 + thrust * 2.2, false, true)}
        <g transform="translate(132, 122) rotate(24)">
          <path d="M -4,-2 C -4,9 -2,18 -1,26 L 4,26 C 5,18 5,9 4,-2 Z" fill="${p.tan}" stroke="${OUTLINE}" stroke-width="2.3" stroke-linejoin="round"/>
          <ellipse cx="2" cy="27" rx="5.5" ry="3.8" fill="${p.tan}" stroke="${OUTLINE}" stroke-width="2.1"/>
        </g>
        ${renderBowTie(139, 112, 14, phase * 2)}
        ${renderMiloHead(146, 88, { tilt: 6 + Math.sin(phase * 18) * 4, mood: 'playful', posture: 'hump_teddy', blink: 0, phase, uid })}
      </g>
    `;
    speechAnchor = { x: 170, y: 36 };
  } else if (posture === 'jump') {
    const bodyPath = `M 74,114 C 78,99 104,97 132,100 C 144,102 148,113 142,124 C 136,133 116,135 96,132 C 80,130 70,123 74,114 Z`;
    bodySvg = `
      <g transform="translate(110, 115) rotate(${jumpTilt.toFixed(1)}) translate(-110, -115)">
        ${renderDogLeg(88, 124, 42, false, false)}
        ${renderDogLeg(132, 122, -45, true, false)}
        ${renderMiloTail(76, 112, phase * 1.8, mood, 'jump')}
        <defs><clipPath id="${bodyClip}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.merleBase}"/>
        <g clip-path="url(#${bodyClip})">
          <ellipse cx="94" cy="108" rx="15" ry="11" fill="${p.merleDark}" opacity="0.78"/>
          <ellipse cx="116" cy="112" rx="13" ry="10" fill="${p.merleDark}" opacity="0.68"/>
          <ellipse cx="114" cy="130" rx="28" ry="10" fill="${p.tan}"/>
          <ellipse cx="139" cy="116" rx="10" ry="12" fill="${p.whiteChest}"/>
        </g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.7"/>
        ${renderDogLeg(83, 124, 50, false, true)}
        ${renderDogLeg(136, 122, -52, true, true)}
        ${renderBowTie(141, 114, 14, phase)}
        ${renderMiloHead(148, 92, { tilt: -6, mood: 'playful', posture: 'jump', blink: 0, phase, uid })}
      </g>
    `;
    speechAnchor = { x: 168, y: 38 };
  } else {
    // QUADRUPED: Energetic Chihuahua Trot, Zoomie Sprint, Yap, Guard Ball, Eat, Scared Bolt!
    const isEat = mood === 'eat';
    const isScared = mood === 'scared';
    const strideAmp = speed > 1.5 ? 28 : (speed > 0.1 ? 20 : 0);
    const bounce = speed > 0.1 ? -Math.abs(Math.sin(phase * 1.25)) * (speed > 1.5 ? 8.5 : 4.0) : Math.sin(phase * 1.5) * 1.0;

    const flAngle = Math.sin(phase * 1.25) * strideAmp;
    const frAngle = -Math.sin(phase * 1.25) * strideAmp;
    const hlAngle = -Math.sin(phase * 1.25) * strideAmp;
    const hrAngle = Math.sin(phase * 1.25) * strideAmp;

    const bodyPath = `M 76,118 C 78,103 102,101 128,103 C 142,105 147,114 143,126 C 139,136 122,138 102,137 C 84,136 74,129 76,118 Z`;

    let headX = 146, headY = 93 + bounce, headTilt = 0;
    if (isEat) {
      headX = 154; headY = 132 + Math.sin(phase * 5.5) * 3; headTilt = 26;
    } else if (mood === 'yap' || mood === 'guard') {
      headX = 145; headY = 90 + bounce; headTilt = -12;
    } else if (isScared) {
      headX = 144; headY = 96 + bounce; headTilt = 6;
    } else if (speed > 1.5) {
      headX = 150; headY = 94 + bounce; headTilt = 5;
    }

    bodySvg = `
      <ellipse cx="110" cy="167" rx="44" ry="7.5" fill="#2b1e15" opacity="0.22"/>
      <g transform="translate(0, ${bounce.toFixed(1)})">
        ${renderDogLeg(92, 129, hrAngle, false, false)}
        ${renderDogLeg(129, 129, frAngle, true, false)}
      </g>
      ${renderMiloTail(78, 114 + bounce, phase, mood, 'quadruped')}
      <g transform="translate(0, ${bounce.toFixed(1)})">
        <defs><clipPath id="${bodyClip}"><path d="${bodyPath}"/></clipPath></defs>
        <path d="${bodyPath}" fill="${p.merleBase}"/>
        <g clip-path="url(#${bodyClip})">
          <ellipse cx="92" cy="112" rx="14" ry="10" fill="${p.merleDark}" opacity="0.80"/>
          <ellipse cx="115" cy="115" rx="13" ry="10" fill="${p.merleDark}" opacity="0.72"/>
          <circle cx="104" cy="107" r="6" fill="${p.merleLight}" opacity="0.65"/>
          <path d="M 80,127 Q 112,138 140,126 L 142,140 L 80,140 Z" fill="${p.tan}"/>
          <ellipse cx="137" cy="119" rx="11" ry="13" fill="${p.whiteChest}"/>
        </g>
        <path d="${bodyPath}" fill="none" stroke="${OUTLINE}" stroke-width="2.7" stroke-linejoin="round"/>
        ${renderDogLeg(86, 129, hlAngle, false, true)}
        ${renderDogLeg(133, 129, flAngle, true, true)}
        ${isEat ? '' : renderBowTie(139, 117, 14, phase)}
      </g>
      ${renderMiloHead(headX, headY, { tilt: headTilt, mood, posture: 'quadruped', blink, phase, uid, carryingTeddy })}
    `;
    speechAnchor = { x: 172, y: 40 };
  }

  const flipGroupStart = facing === -1 ? `<g transform="translate(220, 0) scale(-1, 1)">` : `<g>`;
  const bubbleX = facing === -1 ? (220 - speechAnchor.x) : speechAnchor.x;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 190" width="${width}" height="${height}" style="overflow:visible;">
    ${flipGroupStart}
      ${bodySvg}
    </g>
    ${renderMiloSpeech(speech, bubbleX, speechAnchor.y)}
  </svg>`;
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.renderMiloSVG = renderMiloSVG;
})(window);
