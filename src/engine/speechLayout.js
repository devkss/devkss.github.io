// Large, Crisp, Collision-Free Comic Speech Bubble Overlay Engine (www.biddyboo.co.uk V1.15)
// Renders all live cast & visitor speech bubbles in a dedicated 1376x768 top stage layer at a
// consistent, effortless-to-read font size, with real-time 2D anti-overlap separation so Kandy,
// visitors, and pets NEVER clash or clip off the house walls!

(function (global) {
const ROOM = global.BiddyBoo.ROOM;

const STAGE_W = ROOM?.STAGE_W || 1376;
const STAGE_H = ROOM?.STAGE_H || 768;
const MARGIN_X = 16;
const MARGIN_TOP = 14;
const MARGIN_BOTTOM = 20;
const GAP_X = 12;
const GAP_Y = 10;

// Classify speech text into its themed comic bubble palette (matching each character's personality!)
function classifySpeechTheme(actorId, text) {
  if (text === 'Zzz') return 'zzz';
  if (text === '♥') return 'heart-only';
  if (text === 'BAP!' || text === '!' || text === 'MEOW!!!') return 'action';
  if (text === 'purr~' || text === 'purr~ ♥') return 'purr';
  if (actorId === 'milo') {
    if (text === 'TA-DA!') return 'gold';
    if (text === 'YIPE!!') return 'warm';
    if (text === 'YAP!' || text === 'MY BALL!') return 'sky';
    return 'white';
  }
  if (actorId === 'rani' || actorId === 'raja' || actorId === 'billie') {
    return 'white';
  }
  if (/EEK|WHOA|AAH|😱|🐾|Coming|Majesty/i.test(text)) return 'startle';
  if (/Mum|Dad|favourite|♥|cuddle|Milo|Hope|Raja|Billie|Konnichiwa|Okaeri|Japan|Mata ne|🇯🇵/i.test(text)) return 'warm';
  if (/DISCO|TUNES|🎵|🎶/i.test(text)) return 'disco';
  if (/hic|Crawling|😵/i.test(text)) return 'tipsy';
  if (/VR|FLYING|kitchen|quartz|taps|cupboards|penny|Marvel|Doomsday|Doom|🍿|🎬|PSST|spray|💦/i.test(text)) return 'sky';
  if (/LEGO|🌷|puzzle|🧩|bag|🛍️|CLEAN|bin|🗑️|CATNIP|🌿|purring|helicopter|purple/i.test(text)) return 'mint';
  if (/marriage|girl|single|wife|auntie|💍|West Ham|Man Utd|Irons|GOAAAL|⚒|🎮|poop|💩|accident|teddy|🧸|Has she gone|protect|🛡️|bodyguard|Phase 1|plotting/i.test(text)) return 'gold';
  if (actorId === 'hope' || actorId === 'maggie' || actorId === 'gavin' || actorId === 'lacy' || actorId === 'max') return 'sunny';
  return 'cream';
}

// Compute exact stage coordinates directly above any actor's head (accounting for exact posture!)
function getActorHeadAnchor(actor) {
  const isHuman = actor.id === 'kandy' || actor.profile?.species === 'visitor' || actor.profile?.species === 'human';
  if (isHuman) {
    const isChild = actor.id === 'hope';
    const vbH = isChild ? 310 : 334;
    const footRatio = isChild ? (292 / 310) : (310 / 334);
    const w = 180 * actor.scale;
    const h = w * (vbH / 220);
    const top = actor.y - h * footRatio;

    let headTopRatio = 44 / vbH;
    let xOffset = 0;
    const p = actor.posture || 'stand';
    if (p === 'pet_startle') {
      headTopRatio = 16 / vbH;
    } else if (p === 'jump_excited' || p === 'high_five') {
      headTopRatio = 34 / vbH;
    } else if (p === 'jp_bow') {
      headTopRatio = 56 / vbH;
      xOffset = (actor.facing || 1) * 14 * actor.scale;
    } else if (p === 'sit_pc' || p === 'sit_tv' || p === 'sit_armchair_coffee' || p === 'armchair_lego' || p === 'armchair_wine' || p === 'armchair_game' || p === 'armchair_movie' || p === 'sofa_feet_up' || p === 'sofa_lego' || p === 'sofa_wine' || p === 'sofa_game' || p === 'sofa_movie') {
      headTopRatio = 66 / vbH;
    } else if (p === 'pet_pet' || p === 'pet_love' || p === 'bag_poop') {
      headTopRatio = 86 / vbH;
    } else if (p === 'floor_puzzle') {
      headTopRatio = 98 / vbH;
    } else if (p === 'drunk_crawl') {
      headTopRatio = 158 / vbH;
      xOffset = (actor.facing || 1) * 26 * actor.scale;
    }

    return {
      x: actor.x + xOffset,
      y: top + h * headTopRatio,
    };
  }

  // Pet anchor (Rani, Raja, Billie, Milo)
  const w = 152 * actor.scale;
  const h = w * (190 / 220);
  const top = actor.y - h * (166 / 190);
  const p = actor.posture || 'sit';
  let headRatio = 48 / 190;
  if (p === 'sleep' || p === 'stretch' || p === 'sofa_hide') {
    headRatio = 98 / 190;
  } else if (p === 'dance' || p === 'party_trick') {
    headRatio = 26 / 190;
  }
  return {
    x: actor.x + (actor.facing || 1) * 18 * actor.scale,
    y: top + h * headRatio,
  };
}

class SpeechOverlayManager {
  constructor(stageEl) {
    this.stageEl = stageEl;
    this.layer = document.createElement('div');
    this.layer.className = 'layer-speech';
    this.layer.setAttribute('aria-hidden', 'true');
    this.stageEl.appendChild(this.layer);

    this.nodes = new Map(); // slotKey -> { el, textEl, tailEl, lastText, lastTheme, w, h }
    this.lastLayout = new Map(); // slotKey -> { left, top, right, bottom, text, actorId }
  }

  _getNode(slotKey) {
    let entry = this.nodes.get(slotKey);
    if (entry) return entry;

    const el = document.createElement('div');
    el.className = 'stage-speech-bubble';
    el.dataset.speaker = slotKey;
    el.style.display = 'none';

    const textEl = document.createElement('span');
    textEl.className = 'stage-speech-text';
    const tailEl = document.createElement('span');
    tailEl.className = 'stage-speech-tail';

    el.appendChild(textEl);
    el.appendChild(tailEl);
    this.layer.appendChild(el);

    entry = { el, textEl, tailEl, lastText: '', lastTheme: '', w: 0, h: 0 };
    this.nodes.set(slotKey, entry);
    return entry;
  }

  _syncNodeContent(entry, actorId, text) {
    const theme = classifySpeechTheme(actorId, text);
    if (entry.lastText !== text || entry.lastTheme !== theme) {
      entry.lastText = text;
      entry.lastTheme = theme;
      entry.el.className = `stage-speech-bubble speech-theme-${theme}`;
      if (theme === 'zzz') {
        entry.textEl.innerHTML = '<span class="zzz-s">z</span><span class="zzz-m">Z</span><span class="zzz-l">Z</span>';
      } else {
        entry.textEl.textContent = text;
      }
      // Show briefly to measure exact rendered size inside 1376x768 coordinate space
      entry.el.style.display = 'block';
      entry.w = Math.max(46, entry.el.offsetWidth || (text.length * 10 + 30));
      entry.h = Math.max(32, entry.el.offsetHeight || 36);
    } else if (entry.el.style.display === 'none') {
      entry.el.style.display = 'block';
      if (!entry.w || !entry.h) {
        entry.w = Math.max(46, entry.el.offsetWidth || (text.length * 10 + 30));
        entry.h = Math.max(32, entry.el.offsetHeight || 36);
      }
    }
  }

  update(sim) {
    const sc = global.BiddyBoo.studioConfig;
    const spScale = sc ? Number(sc.getRule('speechScale', 1.0)) : 1.0;
    if (this.layer && Number.isFinite(spScale) && spScale > 0.5) {
      this.layer.style.setProperty('--speech-scale', spScale.toFixed(2));
    }
    const activeSlots = new Set();
    const items = [];

    const addActor = (slotKey, actor, priority) => {
      if (!actor || !actor.visible) return;
      if (actor.state === 'upstairs' || actor.state === 'held_by_visitor' || actor.state === 'rani_avoiding_lacy') return;
      const text = (actor.speech || '').trim();
      if (!text) return;

      activeSlots.add(slotKey);
      const entry = this._getNode(slotKey);
      this._syncNodeContent(entry, actor.id, text);

      const anchor = getActorHeadAnchor(actor);
      const w = entry.w;
      const h = entry.h;
      const desiredCx = Math.max(MARGIN_X + w * 0.5, Math.min(STAGE_W - MARGIN_X - w * 0.5, anchor.x));
      const desiredBottom = Math.max(MARGIN_TOP + h, Math.min(STAGE_H - MARGIN_BOTTOM, anchor.y - 12));

      items.push({
        slotKey,
        actorId: actor.id,
        actor,
        entry,
        text,
        priority,
        anchorX: anchor.x,
        anchorY: anchor.y,
        w,
        h,
        cx: desiredCx,
        bottom: desiredBottom,
      });
    };

    // Collect humans (highest layout priority) + all 4 pets!
    const visitor = sim.visitorManager?.activeVisitor;
    if (visitor) addActor('visitor', visitor, 3);
    if (sim.kandy) addActor('kandy', sim.kandy, 2);
    for (const cid of ['rani', 'raja', 'billie', 'milo']) {
      if (sim.cats?.[cid]) addActor(cid, sim.cats[cid], 1);
    }

    // Hide any silent actor bubbles cleanly
    for (const [slotKey, entry] of this.nodes.entries()) {
      if (!activeSlots.has(slotKey)) {
        entry.el.style.display = 'none';
        this.lastLayout.delete(slotKey);
      }
    }

    if (items.length === 0) return;

    const clampItem = (it) => {
      it.cx = Math.max(MARGIN_X + it.w * 0.5, Math.min(STAGE_W - MARGIN_X - it.w * 0.5, it.cx));
      it.bottom = Math.max(MARGIN_TOP + it.h, Math.min(STAGE_H - MARGIN_BOTTOM, it.bottom));
    };

    // 1. Dedicated Kandy <-> Active Visitor cooperative pre-separation!
    // Keeps side-by-side conversations symmetrically spaced left/right and diagonal sofa/armchair
    // conversations cleanly staggered vertically with zero clash!
    const kItem = items.find((i) => i.slotKey === 'kandy');
    const vItem = items.find((i) => i.slotKey === 'visitor');
    if (kItem && vItem) {
      const leftItem = kItem.anchorX <= vItem.anchorX ? kItem : vItem;
      const rightItem = leftItem === kItem ? vItem : kItem;
      const ovX = (leftItem.cx + leftItem.w * 0.5 + GAP_X) - (rightItem.cx - rightItem.w * 0.5);
      const ovY = Math.min(leftItem.bottom, rightItem.bottom) - Math.max(leftItem.bottom - leftItem.h, rightItem.bottom - rightItem.h) + GAP_Y;
      if (ovX > 0 && ovY > 0) {
        const yDiff = Math.abs(leftItem.anchorY - rightItem.anchorY);
        const xDiff = Math.abs(leftItem.anchorX - rightItem.anchorX);
        if (yDiff < 28 && xDiff >= 48 && ovX <= 155) {
          // Side-by-side (High Five, Floor Puzzle, Cards, VR, Disco, Hug, Goodbye, Cleaning): push apart horizontally!
          const shift = ovX * 0.5 + 3;
          leftItem.cx -= shift;
          rightItem.cx += shift;
          clampItem(leftItem);
          clampItem(rightItem);
        } else {
          // Diagonal (Sofa vs Armchair) or tight doorway: gentle horizontal nudge + crisp vertical stagger!
          leftItem.cx -= 22;
          rightItem.cx += 22;
          clampItem(leftItem);
          clampItem(rightItem);
        }
      }
    }

    // 1B. TV Keep-Clear Obstacle Guard (V1.23): whenever the large flat-screen wall TV is ON,
    // keep speech bubbles cleanly OUTSIDE the TV screen so Kandy & Max's football game,
    // Marvel superheroes, Action film, and Cat TV are NEVER hidden behind dialogue!
    const tvRect = sim.world?.tvOn ? { left: 646, top: 298, right: 816, bottom: 412 } : null;
    const clearTvForItem = (it) => {
      if (!tvRect) return false;
      const iLeft = it.cx - it.w * 0.5;
      const iRight = it.cx + it.w * 0.5;
      const iTop = it.bottom - it.h;
      const iBottom = it.bottom;
      if (iRight <= tvRect.left || iLeft >= tvRect.right || iBottom <= tvRect.top || iTop >= tvRect.bottom) {
        return false;
      }
      const candidates = [];
      const cxLeft = tvRect.left - it.w * 0.5 - 4;
      if (cxLeft - it.w * 0.5 >= MARGIN_X) {
        candidates.push({ cx: cxLeft, bottom: it.bottom, cost: Math.abs(cxLeft - it.anchorX) + (it.anchorX > 760 ? 85 : 0) });
      }
      const cxRight = tvRect.right + it.w * 0.5 + 4;
      if (cxRight + it.w * 0.5 <= STAGE_W - MARGIN_X) {
        candidates.push({ cx: cxRight, bottom: it.bottom, cost: Math.abs(cxRight - it.anchorX) + (it.anchorX < 700 ? 85 : 0) });
      }
      const bottomAbove = tvRect.top - 6;
      if (bottomAbove - it.h >= MARGIN_TOP) {
        candidates.push({ cx: it.cx, bottom: bottomAbove, cost: Math.abs(bottomAbove - (it.anchorY - 12)) + 36 });
      }
      if (candidates.length > 0) {
        candidates.sort((c1, c2) => c1.cost - c2.cost);
        it.cx = candidates[0].cx;
        it.bottom = candidates[0].bottom;
        clampItem(it);
        return true;
      }
      return false;
    };

    if (tvRect) {
      for (const it of items) clearTvForItem(it);
    }

    // 2. General multi-pass 2D anti-overlap solver across ALL visible bubbles (Humans + Pets!)
    for (let iter = 0; iter < 8; iter++) {
      let moved = false;
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i];
          const b = items[j];
          const aLeft = a.cx - a.w * 0.5;
          const aRight = a.cx + a.w * 0.5;
          const aTop = a.bottom - a.h;
          const bLeft = b.cx - b.w * 0.5;
          const bRight = b.cx + b.w * 0.5;
          const bTop = b.bottom - b.h;

          const overlapX = Math.min(aRight, bRight) - Math.max(aLeft, bLeft) + GAP_X;
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(aTop, bTop) + GAP_Y;
          if (overlapX <= 0 || overlapY <= 0) continue;

          moved = true;
          const leftIt = a.cx <= b.cx ? a : b;
          const rightIt = leftIt === a ? b : a;
          const canSlideHoriz =
            overlapX < overlapY * 1.45 &&
            (leftIt.cx - leftIt.w * 0.5 - overlapX * 0.5 >= MARGIN_X) &&
            (rightIt.cx + rightIt.w * 0.5 + overlapX * 0.5 <= STAGE_W - MARGIN_X);

          if (canSlideHoriz) {
            if (a.priority > b.priority) {
              if (b.cx >= a.cx) b.cx += overlapX;
              else b.cx -= overlapX;
            } else if (b.priority > a.priority) {
              if (a.cx >= b.cx) a.cx += overlapX;
              else a.cx -= overlapX;
            } else {
              leftIt.cx -= overlapX * 0.52;
              rightIt.cx += overlapX * 0.52;
            }
          } else {
            // Stack cleanly vertically: elevate the higher/upper speaker cleanly above the lower bubble!
            const upper = a.anchorY <= b.anchorY ? a : b;
            const lower = upper === a ? b : a;
            const targetUpperBottom = (lower.bottom - lower.h) - GAP_Y;
            if (targetUpperBottom - upper.h >= MARGIN_TOP) {
              upper.bottom = targetUpperBottom;
            } else {
              // Near ceiling fallback: push lower bubble down or separate horizontally!
              const targetLowerBottom = upper.bottom + lower.h + GAP_Y;
              if (targetLowerBottom <= STAGE_H - MARGIN_BOTTOM) {
                lower.bottom = targetLowerBottom;
              } else {
                leftIt.cx -= overlapX * 0.52;
                rightIt.cx += overlapX * 0.52;
              }
            }
          }
          clampItem(a);
          clampItem(b);
        }
      }
      if (tvRect) {
        for (const it of items) {
          if (clearTvForItem(it)) moved = true;
        }
      }
      if (!moved) break;
    }

    // 3. Commit final positions + dynamically aimed speech tails!
    this.lastLayout.clear();
    for (const it of items) {
      const left = Math.round(it.cx - it.w * 0.5);
      const top = Math.round(it.bottom - it.h);
      const tailX = Math.max(18, Math.min(it.w - 18, Math.round(it.anchorX - left)));

      it.entry.el.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      it.entry.el.style.zIndex = String(it.priority >= 2 ? 20 + it.priority : 10);
      it.entry.tailEl.style.left = `${tailX}px`;

      this.lastLayout.set(it.slotKey, {
        actorId: it.actorId,
        text: it.text,
        left,
        top,
        right: left + it.w,
        bottom: top + it.h,
      });
    }
  }
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.SpeechOverlayManager = SpeechOverlayManager;
})(window);
