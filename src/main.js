// Main application bootstrapper for www.biddyboo.co.uk
// Drives the responsive 1376x768 living cartoon stage, 60 FPS loop, and playful HUD controls.

(function (global) {
const { ROOM, RoomWorld, CatHouseSimulation, soundFx, CAT_ORDER, CAT_PROFILES } = global.BiddyBoo;

function init() {
  const viewportEl = document.getElementById('stageViewport');
  const stageEl = document.getElementById('houseStage');
  const hudCatsEl = document.getElementById('hudCats');
  const btnYarn = document.getElementById('btnYarn');
  const btnTreat = document.getElementById('btnTreat');
  const btnTidy = document.getElementById('btnTidy');
  const btnSound = document.getElementById('btnSound');
  const tidyBadge = document.getElementById('tidyBadge');

  // 1. Responsive exact aspect-ratio scaling (1376 x 768 logical stage)
  let stageScale = 1;
  function fitStage() {
    const rect = viewportEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    stageScale = Math.min(rect.width / ROOM.STAGE_W, rect.height / ROOM.STAGE_H);
    stageEl.style.transform = `scale(${stageScale.toFixed(4)})`;
  }
  const ro = new ResizeObserver(fitStage);
  ro.observe(viewportEl);
  window.addEventListener('resize', fitStage);
  fitStage();

  // Helper: convert client pointer coords -> exact 1376x768 logical stage coords
  function clientToStage(clientX, clientY) {
    const rect = stageEl.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * ROOM.STAGE_W,
      y: ((clientY - rect.top) / rect.height) * ROOM.STAGE_H,
    };
  }

  // 2. Build live cat status pills in the top comic HUD
  const statusEls = {};
  for (const id of CAT_ORDER) {
    const p = CAT_PROFILES[id];
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `cat-pill cat-pill-${id}`;
    const icon = p.accessory === 'tiara' ? '👑' : '👼';
    pill.innerHTML = `
      <span class="cat-pill-icon">${icon}</span>
      <span class="cat-pill-name">${p.name}</span>
      <span class="cat-pill-status" id="status_${id}">...</span>
    `;
    hudCatsEl.appendChild(pill);
    statusEls[id] = pill.querySelector(`#status_${id}`);

    pill.addEventListener('click', () => {
      const cat = sim.cats[id];
      if (!cat) return;
      sim.handleCatClick(cat);
      cat.el.classList.remove('cat-pulse');
      void cat.el.offsetWidth;
      cat.el.classList.add('cat-pulse');
    });
  }

  // 3. Initialize world & autonomous simulation
  const world = new RoomWorld(stageEl, soundFx);
  const sim = new CatHouseSimulation(stageEl, world, soundFx, (cats, knockedCount) => {
    for (const id of CAT_ORDER) {
      if (statusEls[id] && cats[id]) {
        statusEls[id].textContent = cats[id].statusText;
      }
    }
    if (tidyBadge) {
      tidyBadge.textContent = knockedCount > 0 ? String(knockedCount) : '';
      tidyBadge.classList.toggle('visible', knockedCount > 0);
    }
    btnTidy.disabled = knockedCount === 0;
  });

  // 4. Interactive controls
  let clickDropMode = 'treat'; // clicking floor drops a treat or yarn ball!

  btnYarn.addEventListener('click', () => {
    clickDropMode = 'yarn';
    const x = 350 + Math.random() * 720;
    const y = 650 + Math.random() * 75;
    const toy = world.spawnToy('yarn', x, y);
    world.spawnBurst(toy.x, toy.floorY - 35, 'YARN!', '#ffd2dc');
    // Nearby idle/roaming Raja loves pouncing immediately!
    if (sim.cats.raja.visible && !sim.cats.raja.inSocialScript && sim.cats.raja.posture !== 'sleep') {
      sim.cats.raja.chaseToy(toy);
    }
  });

  btnTreat.addEventListener('click', () => {
    clickDropMode = 'treat';
    const x = 280 + Math.random() * 820;
    const y = 645 + Math.random() * 78;
    const toy = world.spawnToy('treat', x, y);
    world.spawnBurst(toy.x, toy.floorY - 35, 'TREAT!', '#ffe792');
    // Pick closest awake cat to trot over for the treat!
    const awake = CAT_ORDER.map((id) => sim.cats[id]).filter((c) => c.visible && !c.inSocialScript && c.posture !== 'sleep');
    if (awake.length > 0) {
      awake.sort((a, b) => Math.hypot(a.x - toy.x, a.y - toy.floorY) - Math.hypot(b.x - toy.x, b.y - toy.floorY));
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
    btnSound.innerHTML = on ? '🔊 Sound On' : '🔇 Sound Off';
    if (on) soundFx.playPurr();
  });

  // Click open floor inside the house to toss a treat/yarn right where you clicked!
  stageEl.addEventListener('click', (e) => {
    const pt = clientToStage(e.clientX, e.clientY);
    if (pt.y >= 555 && pt.x >= 100 && pt.x <= 1255) {
      const toy = world.spawnToy(clickDropMode, pt.x, pt.y);
      const awake = CAT_ORDER.map((id) => sim.cats[id]).filter((c) => c.visible && !c.inSocialScript);
      if (awake.length > 0) {
        awake.sort((a, b) => Math.hypot(a.x - toy.x, a.y - toy.floorY) - Math.hypot(b.x - toy.x, b.y - toy.floorY));
        if (awake[0].posture !== 'sleep' || clickDropMode === 'treat') {
          awake[0].chaseToy(toy);
        }
      }
    }
  });

  // Track quick pointer movement for skittish Raja!
  stageEl.addEventListener('mousemove', (e) => {
    const pt = clientToStage(e.clientX, e.clientY);
    sim.handleMouseMove(pt.x, pt.y);
  });

  // Expose debug handle cleanly for tweaking & future Phase 3 portal hooks
  global.BiddyBoo.app = { world, sim };

  // Optional screenshot/demo preview helper (?demo=chaos)
  const params = new URLSearchParams(window.location.search);
  if (params.get('demo') === 'chaos') {
    world.knockProp('coffee_mug', -1);
    world.spawnToy('yarn', 610, 705);
    world.triggerKeyboardTyping();
    sim.cats.rani.x = 1292; sim.cats.rani.y = 542; sim.cats.rani.scale = 0.90; sim.cats.rani.claimSpot('pc_desk');
    sim.cats.rani.facing = -1; sim.cats.rani.posture = 'sleep'; sim.cats.rani.setSpeech('Zzz');
    sim.cats.rani.setStatus('Napping on PC Desk');
    sim.cats.raja.x = 882; sim.cats.raja.y = 562; sim.cats.raja.scale = 0.91; sim.cats.raja.claimSpot('coffee_table');
    sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit'; sim.cats.raja.mood = 'swat'; sim.cats.raja.setSpeech('BAP!');
    sim.cats.raja.setStatus('Knocked over Coffee Mug!');
    sim.cats.billie.x = 244; sim.cats.billie.y = 676; sim.cats.billie.scale = 1.04; sim.cats.billie.claimSpot('bowl_food_1');
    sim.cats.billie.facing = 1; sim.cats.billie.posture = 'quadruped'; sim.cats.billie.mood = 'eat'; sim.cats.billie.setSpeech('NOM');
    sim.cats.billie.setStatus('Eating from bowl');
    // Fast-forward prop physics 1.2s so mug has bounced cleanly onto the floor
    for (let i = 0; i < 60; i++) world.update(0.02);
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.cats, world.getKnockedCount());
  }

  // 5. Silky 60 FPS animation loop (delta-time clamped for tab-switch safety)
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
