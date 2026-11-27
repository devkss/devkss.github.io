// Main application bootstrapper for www.biddyboo.co.uk
// Drives the responsive 1376x768 living cartoon stage (Desktop, iPad/Android Tablet,
// iPhone/Android Portrait Pan & Fit modes), 60 FPS animation loop, and touch/mouse controls.

(function (global) {
const { ROOM, RoomWorld, CatHouseSimulation, soundFx, CAT_ORDER, CAT_PROFILES } = global.BiddyBoo;

function init() {
  const viewportEl = document.getElementById('stageViewport');
  const sizerEl = document.getElementById('stageSizer');
  const stageEl = document.getElementById('houseStage');
  const hudCatsEl = document.getElementById('hudCats');
  const mobileDeckEl = document.getElementById('mobileCatDeck');
  const hintTextEl = document.getElementById('hintText');
  const btnViewMode = document.getElementById('btnViewMode');
  const btnYarn = document.getElementById('btnYarn');
  const btnTreat = document.getElementById('btnTreat');
  const btnTidy = document.getElementById('btnTidy');
  const btnSound = document.getElementById('btnSound');
  const tidyBadge = document.getElementById('tidyBadge');

  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const urlParams = new URLSearchParams(window.location.search);

  // Portrait mode defaults to 'pan' (zoomed-in crisp swipeable Kitchen <-> Living Room!)
  // Visitor can toggle to 'fit' anytime with one tap on "Fit All / Swipe Pan".
  let portraitViewMode = urlParams.get('view') === 'fit' ? 'fit' : 'pan';
  let stageScale = 1;
  let isCurrentlyPannable = false;
  let initialPanCentered = false;

  function isPortraitCompact() {
    return window.innerHeight > window.innerWidth && window.innerWidth <= 900;
  }

  function updateViewModeButton() {
    if (!btnViewMode) return;
    if (portraitViewMode === 'pan') {
      btnViewMode.textContent = '🔍 Fit All';
      btnViewMode.classList.remove('active');
    } else {
      btnViewMode.textContent = '↔️ Zoom & Pan';
      btnViewMode.classList.add('active');
    }
  }

  function updateHintCopy() {
    if (!hintTextEl) return;
    if (isPortraitCompact()) {
      hintTextEl.textContent = portraitViewMode === 'pan'
        ? 'Swipe left & right to explore · Tap a cat or floor!'
        : 'Tap any cat to pet · Tap the floor to drop treats · Rotate for big view!';
    } else if (isTouchDevice) {
      hintTextEl.textContent = 'Tap any cat to pet · Tap the floor to drop a treat · Tap TV, lamp, or fallen items!';
    } else {
      hintTextEl.textContent = 'Click any cat to pet them · Click the floor to drop a treat · Click the TV, lamp, or fallen objects!';
    }
  }

  // Exact aspect-ratio layout using stageSizer so the DOM box NEVER overflows narrow mobile screens!
  function fitStage() {
    const rect = viewportEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const portrait = isPortraitCompact();
    const borderPx = 8; // account for stage-sizer border cleanly
    const availW = Math.max(100, rect.width - borderPx);
    const availH = Math.max(100, rect.height - borderPx);

    if (portrait && portraitViewMode === 'pan') {
      // Scale cleanly to fill the available vertical height (so cats are big & easy to tap!)
      // Cap scale slightly so horizontal pan feels comfy (~2.2x phone width, super smooth swipe!)
      const fitScale = availW / ROOM.STAGE_W;
      const heightScale = (availH - 8) / ROOM.STAGE_H; // leave 8px room for subtle scroll bar
      stageScale = Math.min(heightScale, Math.max(fitScale * 2.15, fitScale));
      isCurrentlyPannable = (ROOM.STAGE_W * stageScale) > (rect.width + 8);
    } else {
      stageScale = Math.min(availW / ROOM.STAGE_W, availH / ROOM.STAGE_H);
      isCurrentlyPannable = false;
    }

    const scaledW = Math.round(ROOM.STAGE_W * stageScale);
    const scaledH = Math.round(ROOM.STAGE_H * stageScale);

    viewportEl.classList.toggle('is-pannable', isCurrentlyPannable);
    sizerEl.style.width = `${scaledW}px`;
    sizerEl.style.height = `${scaledH}px`;
    stageEl.style.transform = `scale(${stageScale.toFixed(5)})`;

    // Vertically center the pannable house cleanly inside viewportEl if shorter than availH
    if (isCurrentlyPannable) {
      const topPad = Math.max(0, Math.floor((rect.height - scaledH - 10) / 2));
      sizerEl.style.marginTop = `${topPad}px`;
      if (!initialPanCentered) {
        initialPanCentered = true;
        // Start panned near the lively center of the house (between kitchen doorway, sofa, coffee table & front door!)
        const maxScroll = Math.max(0, scaledW - rect.width);
        viewportEl.scrollLeft = Math.round(maxScroll * 0.56);
      }
    } else {
      sizerEl.style.marginTop = '0px';
    }

    updateViewModeButton();
    updateHintCopy();
  }

  function panToStageX(stageX) {
    if (!isCurrentlyPannable) return;
    const rect = viewportEl.getBoundingClientRect();
    const targetCenter = stageX * stageScale - rect.width * 0.5;
    const maxScroll = Math.max(0, sizerEl.offsetWidth - rect.width);
    const clamped = Math.max(0, Math.min(maxScroll, targetCenter));
    viewportEl.scrollTo({ left: clamped, behavior: 'smooth' });
  }

  const ro = new ResizeObserver(fitStage);
  ro.observe(viewportEl);
  window.addEventListener('resize', fitStage);
  window.addEventListener('orientationchange', () => {
    initialPanCentered = false;
    setTimeout(fitStage, 120);
  });
  fitStage();

  // Convert client pointer coords -> exact 1376x768 logical stage coords
  function clientToStage(clientX, clientY) {
    const rect = sizerEl.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * ROOM.STAGE_W,
      y: ((clientY - rect.top) / rect.height) * ROOM.STAGE_H,
    };
  }

  // Build BOTH desktop top-bar pills AND portrait 3-column mobile cat cards!
  const statusEls = {};
  const mobileStatusEls = {};

  function focusAndPetCat(id) {
    const cat = sim.cats[id];
    if (!cat) return;
    if (isCurrentlyPannable && cat.visible) {
      panToStageX(cat.x);
    }
    sim.handleCatClick(cat);
    cat.el.classList.remove('cat-pulse');
    void cat.el.offsetWidth;
    cat.el.classList.add('cat-pulse');
  }

  for (const id of CAT_ORDER) {
    const p = CAT_PROFILES[id];
    const icon = p.accessory === 'tiara' ? '👑' : '👼';

    // Desktop/Landscape pill
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `cat-pill cat-pill-${id}`;
    pill.innerHTML = `
      <span class="cat-pill-icon">${icon}</span>
      <span class="cat-pill-name">${p.name}</span>
      <span class="cat-pill-status" id="status_${id}">...</span>
    `;
    hudCatsEl.appendChild(pill);
    statusEls[id] = pill.querySelector(`#status_${id}`);
    pill.addEventListener('click', () => focusAndPetCat(id));

    // Mobile Portrait live card
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `mobile-cat-card mobile-cat-card-${id}`;
    card.innerHTML = `
      <div class="mobile-cat-card-head">
        <span>${icon}</span>
        <span>${p.name}</span>
      </div>
      <div class="mobile-cat-card-status" id="mstatus_${id}">...</div>
    `;
    mobileDeckEl.appendChild(card);
    mobileStatusEls[id] = card.querySelector(`#mstatus_${id}`);
    card.addEventListener('click', () => focusAndPetCat(id));
  }

  // Initialize world & autonomous cat simulation
  const world = new RoomWorld(stageEl, soundFx);
  const sim = new CatHouseSimulation(stageEl, world, soundFx, (cats, knockedCount) => {
    for (const id of CAT_ORDER) {
      const txt = cats[id]?.statusText || '';
      if (statusEls[id]) statusEls[id].textContent = txt;
      if (mobileStatusEls[id]) mobileStatusEls[id].textContent = txt;
    }
    if (tidyBadge) {
      tidyBadge.textContent = knockedCount > 0 ? String(knockedCount) : '';
      tidyBadge.classList.toggle('visible', knockedCount > 0);
    }
    btnTidy.disabled = knockedCount === 0;
  });

  // Portrait Pan / Fit All toggle
  if (btnViewMode) {
    btnViewMode.addEventListener('click', () => {
      portraitViewMode = portraitViewMode === 'pan' ? 'fit' : 'pan';
      initialPanCentered = false;
      fitStage();
    });
  }

  // Action buttons
  let clickDropMode = 'treat';

  btnYarn.addEventListener('click', () => {
    clickDropMode = 'yarn';
    // In pannable mobile mode, toss yarn cleanly inside the currently visible horizontal slice!
    let x = 350 + Math.random() * 720;
    if (isCurrentlyPannable) {
      const rect = viewportEl.getBoundingClientRect();
      const visLeft = viewportEl.scrollLeft / stageScale;
      const visW = rect.width / stageScale;
      x = Math.max(150, Math.min(1180, visLeft + visW * (0.25 + Math.random() * 0.5)));
    }
    const y = 650 + Math.random() * 72;
    const toy = world.spawnToy('yarn', x, y);
    world.spawnBurst(toy.x, toy.floorY - 35, 'YARN!', '#ffd2dc');
    if (sim.cats.raja.visible && !sim.cats.raja.inSocialScript && sim.cats.raja.posture !== 'sleep') {
      sim.cats.raja.chaseToy(toy);
    }
  });

  btnTreat.addEventListener('click', () => {
    clickDropMode = 'treat';
    let x = 280 + Math.random() * 820;
    if (isCurrentlyPannable) {
      const rect = viewportEl.getBoundingClientRect();
      const visLeft = viewportEl.scrollLeft / stageScale;
      const visW = rect.width / stageScale;
      x = Math.max(150, Math.min(1180, visLeft + visW * (0.25 + Math.random() * 0.5)));
    }
    const y = 645 + Math.random() * 75;
    const toy = world.spawnToy('treat', x, y);
    world.spawnBurst(toy.x, toy.floorY - 35, 'TREAT!', '#ffe792');
    const awake = CAT_ORDER.map((id) => sim.cats[id]).filter((c) => c.visible && !c.inSocialScript && c.posture !== 'sleep');
    if (awake.length > 0) {
      awake.sort((a, b) => Math.hypot(a.x - toy.x, a.y - toy.floorY) - Math.hypot(a.x - toy.x, a.y - toy.floorY));
      awake[0].chaseToy(toy);
    }
  });

  btnTidy.addEventListener('click', () => {
    const n = world.resetAllProps();
    if (n > 0) soundFx.playClink();
  });

  btnSound.addEventListener('click', () => {
    const on = soundFx.toggle();
    btnSound.classList.toggle('active', on);
    btnSound.setAttribute('aria-pressed', String(on));
    btnSound.innerHTML = on ? '🔊 <span class="btn-label">On</span>' : '🔇 <span class="btn-label">Sound</span>';
    if (on) soundFx.playPurr();
  });

  // Distinguish clean taps from horizontal pan drags on mobile touchscreens!
  let pointerDownPos = null;
  let wasDragged = false;

  stageEl.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    wasDragged = false;
  }, { passive: true });

  stageEl.addEventListener('pointermove', (e) => {
    if (pointerDownPos) {
      const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moveDist > 12) wasDragged = true;
    }
    // Fast mouse/finger swoosh near skittish Raja can startle him!
    const pt = clientToStage(e.clientX, e.clientY);
    sim.handleMouseMove(pt.x, pt.y);
  }, { passive: true });

  stageEl.addEventListener('click', (e) => {
    if (wasDragged) {
      wasDragged = false;
      return;
    }
    const pt = clientToStage(e.clientX, e.clientY);
    if (pt.y >= 555 && pt.x >= 100 && pt.x <= 1255) {
      const toy = world.spawnToy(clickDropMode, pt.x, pt.y);
      const awake = CAT_ORDER.map((id) => sim.cats[id]).filter((c) => c.visible && !c.inSocialScript);
      if (awake.length > 0) {
        awake.sort((a, b) => Math.hypot(a.x - toy.x, a.y - toy.floorY) - Math.hypot(a.x - toy.x, a.y - toy.floorY));
        if (awake[0].posture !== 'sleep' || clickDropMode === 'treat') {
          awake[0].chaseToy(toy);
        }
      }
    }
  });

  global.BiddyBoo.app = { world, sim, panToStageX };

  // Optional screenshot/demo preview helper (?demo=chaos)
  if (urlParams.get('demo') === 'chaos') {
    world.knockProp('coffee_mug', -1);
    world.spawnToy('yarn', 610, 705);
    world.triggerKeyboardTyping();
    sim.cats.rani.x = 1292; sim.cats.rani.y = 542; sim.cats.rani.scale = 0.90; sim.cats.rani.claimSpot('pc_desk');
    sim.cats.rani.facing = -1; sim.cats.rani.posture = 'sleep'; sim.cats.rani.setSpeech('Zzz');
    sim.cats.rani.setStatus('Napping on PC Desk');
    sim.cats.raja.x = 882; sim.cats.raja.y = 562; sim.cats.raja.scale = 0.91; sim.cats.raja.claimSpot('coffee_table');
    sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit'; sim.cats.raja.mood = 'swat'; sim.cats.raja.setSpeech('BAP!');
    sim.cats.raja.setStatus('Knocked over Mug!');
    sim.cats.billie.x = 244; sim.cats.billie.y = 676; sim.cats.billie.scale = 1.04; sim.cats.billie.claimSpot('bowl_food_1');
    sim.cats.billie.facing = 1; sim.cats.billie.posture = 'quadruped'; sim.cats.billie.mood = 'eat'; sim.cats.billie.setSpeech('NOM');
    sim.cats.billie.setStatus('Eating from bowl');
    for (let i = 0; i < 60; i++) world.update(0.02);
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.cats, world.getKnockedCount());
  }

  // Silky 60 FPS loop
  let lastTime = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    world.update(dt);
    sim.update(dt);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
})(window);
