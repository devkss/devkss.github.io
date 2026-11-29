// Main application bootstrapper for www.biddyboo.co.uk (V1.3)
// Drives the responsive 1376x768 living cartoon stage (Desktop, iPad/Android Tablet,
// iPhone/Android Portrait Pan & Fit modes), 60 FPS animation loop, About popup, and touch/mouse controls.

(function (global) {
const { APP_VERSION, ROOM, RoomWorld, CatHouseSimulation, soundFx, houseClock, atmosphere, CAT_ORDER, CAST_ORDER, CAT_PROFILES } = global.BiddyBoo;

function init() {
  const viewportEl = document.getElementById('stageViewport');
  const sizerEl = document.getElementById('stageSizer');
  const stageEl = document.getElementById('houseStage');
  const outdoorWeatherCanvas = document.getElementById('outdoorWeatherCanvas');
  const hudCatsEl = document.getElementById('hudCats');
  const mobileDeckEl = document.getElementById('mobileCatDeck');
  const hintTextEl = document.getElementById('hintText');
  const btnViewMode = document.getElementById('btnViewMode');
  const btnAbout = document.getElementById('btnAbout');
  const aboutModal = document.getElementById('aboutModal');
  const btnAboutClose = document.getElementById('btnAboutClose');
  const aboutVersionEl = document.getElementById('aboutVersion');
  const aboutBtnVersionEl = document.getElementById('aboutBtnVersion');
  const clockModal = document.getElementById('clockModal');
  const btnClockClose = document.getElementById('btnClockClose');
  const clockPreviewBox = document.getElementById('clockPreviewBox');
  const clockModeBadge = document.getElementById('clockModeBadge');
  const clockPreviewTime = document.getElementById('clockPreviewTime');
  const clockPreviewDate = document.getElementById('clockPreviewDate');
  const clockAtmSummary = document.getElementById('clockAtmSummary');
  const clockDateInput = document.getElementById('clockDateInput');
  const clockTimeInput = document.getElementById('clockTimeInput');
  const clockPresetsEl = document.getElementById('clockPresets');
  const clockWeatherBtnsEl = document.getElementById('clockWeatherBtns');
  const btnClockApply = document.getElementById('btnClockApply');
  const btnClockRevert = document.getElementById('btnClockRevert');
  const btnGuests = document.getElementById('btnGuests');
  const guestPickerPopover = document.getElementById('guestPickerPopover');
  const btnGuestPickerClose = document.getElementById('btnGuestPickerClose');
  const guestPickerGrid = document.getElementById('guestPickerGrid');
  const btnYarn = document.getElementById('btnYarn');
  const btnTreat = document.getElementById('btnTreat');
  const btnCatnip = document.getElementById('btnCatnip');
  const btnTidy = document.getElementById('btnTidy');
  const btnSound = document.getElementById('btnSound');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const tidyBadge = document.getElementById('tidyBadge');
  const visitorPill = document.getElementById('visitorPill');
  const visitorPillIcon = document.getElementById('visitorPillIcon');
  const visitorPillName = document.getElementById('visitorPillName');
  const visitorPillStatus = document.getElementById('visitorPillStatus');

  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const urlParams = new URLSearchParams(window.location.search);
  const studioConfig = global.BiddyBoo.studioConfig;

  // Apply BiddyBoo Cartoon Studio profile, backdrop, and household rule overrides immediately on boot! (V1.21)
  if (studioConfig) {
    studioConfig.applyProfileOverrides(CAT_PROFILES);
    studioConfig.applyBackgroundsToDocument();
    if (!urlParams.get('weather')) {
      const defWeather = studioConfig.getRule('defaultWeather', 'auto');
      if (atmosphere && ['auto', 'clear', 'rain', 'snow'].includes(defWeather)) {
        atmosphere.setWeatherMode(defWeather);
      }
    }
    if (studioConfig.getRule('defaultClockMode', 'live') === 'pinned' && houseClock && !urlParams.get('demo')) {
      const t = studioConfig.getRule('defaultClockTime', '14:00');
      const now = new Date();
      const isoDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      houseClock.setCustomDateTime(`${isoDate}T${t}`);
    }
  }

  // Sync About popup & About top-bar pill version from single source of truth (APP_VERSION)
  if (aboutVersionEl && APP_VERSION) {
    aboutVersionEl.textContent = APP_VERSION;
  }
  if (aboutBtnVersionEl && APP_VERSION) {
    aboutBtnVersionEl.textContent = APP_VERSION;
  }

  function openAboutModal() {
    if (!aboutModal) return;
    if (clockModal && !clockModal.hidden) clockModal.hidden = true;
    aboutModal.hidden = false;
    btnAboutClose?.focus();
  }

  function closeAboutModal() {
    if (!aboutModal) return;
    aboutModal.hidden = true;
    btnAbout?.focus();
  }

  let clockModalTimer = null;
  function syncClockModalPreview() {
    if (!houseClock) return;
    const snap = houseClock.getSnapshot();
    if (clockPreviewTime) clockPreviewTime.textContent = snap.timeFull;
    if (clockPreviewDate) clockPreviewDate.textContent = snap.longDate;
    if (clockModeBadge) {
      clockModeBadge.textContent = snap.simulated ? '🧪 SIMULATED TIME' : '🟢 LIVE TIME';
      clockModeBadge.classList.toggle('is-simulated', snap.simulated);
    }
    if (clockPreviewBox) clockPreviewBox.classList.toggle('is-simulated', snap.simulated);
    if (btnClockRevert) btnClockRevert.disabled = !snap.simulated && (!atmosphere || atmosphere.getWeatherMode() === 'auto');
    if (atmosphere) {
      const atmState = atmosphere.getState();
      if (clockAtmSummary) clockAtmSummary.textContent = atmState.summary;
      if (clockWeatherBtnsEl) {
        clockWeatherBtnsEl.querySelectorAll('[data-weather]').forEach((b) => {
          b.classList.toggle('active', b.dataset.weather === atmState.weatherMode);
        });
      }
    }
  }

  function openClockModal() {
    if (!clockModal || !houseClock) return;
    if (aboutModal && !aboutModal.hidden) aboutModal.hidden = true;
    closeGuestPicker();
    const snap = houseClock.getSnapshot();
    if (clockDateInput) clockDateInput.value = snap.inputDate;
    if (clockTimeInput) clockTimeInput.value = snap.inputTime;
    syncClockModalPreview();
    clockModal.hidden = false;
    clearInterval(clockModalTimer);
    clockModalTimer = setInterval(syncClockModalPreview, 350);
    btnClockClose?.focus();
  }

  function closeClockModal() {
    if (!clockModal) return;
    clockModal.hidden = true;
    clearInterval(clockModalTimer);
    clockModalTimer = null;
  }

  // ==================== INVITE A GUEST QUICK-PICKER POPOVER (B.3 / V1.19) ====================
  function syncGuestPickerBadges() {
    if (!guestPickerGrid) return;
    const vm = global.BiddyBoo.app?.sim?.visitorManager;
    const activeId = vm && vm.phase !== 'idle' ? vm.activeId : null;
    guestPickerGrid.querySelectorAll('.guest-pick-btn').forEach((btn) => {
      const isHere = btn.dataset.guest === activeId;
      btn.classList.toggle('is-visiting', isHere);
      const tag = btn.querySelector('.gp-live-tag');
      if (tag) tag.hidden = !isHere;
    });
  }

  function openGuestPicker() {
    if (!guestPickerPopover) return;
    if (aboutModal && !aboutModal.hidden) aboutModal.hidden = true;
    if (clockModal && !clockModal.hidden) closeClockModal();
    syncGuestPickerBadges();
    guestPickerPopover.hidden = false;
    btnGuests?.setAttribute('aria-expanded', 'true');
    btnGuests?.classList.add('active');
  }

  function closeGuestPicker() {
    if (!guestPickerPopover) return;
    guestPickerPopover.hidden = true;
    btnGuests?.setAttribute('aria-expanded', 'false');
    btnGuests?.classList.remove('active');
  }

  btnGuests?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (guestPickerPopover && !guestPickerPopover.hidden) closeGuestPicker();
    else openGuestPicker();
  });
  btnGuestPickerClose?.addEventListener('click', closeGuestPicker);
  guestPickerGrid?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-guest]');
    if (!btn) return;
    const vid = btn.dataset.guest;
    const vm = global.BiddyBoo.app?.sim?.visitorManager;
    if (vm && vm.inviteVisitorNow) {
      vm.inviteVisitorNow(vid, { swapIfBusy: true });
    }
    closeGuestPicker();
  });
  document.addEventListener('click', (e) => {
    if (guestPickerPopover && !guestPickerPopover.hidden) {
      if (!guestPickerPopover.contains(e.target) && e.target !== btnGuests && !btnGuests?.contains(e.target)) {
        closeGuestPicker();
      }
    }
  });

  btnAbout?.addEventListener('click', () => { closeGuestPicker(); openAboutModal(); });
  btnAboutClose?.addEventListener('click', closeAboutModal);
  aboutModal?.addEventListener('click', (e) => {
    if (e.target === aboutModal) closeAboutModal();
  });

  btnClockClose?.addEventListener('click', closeClockModal);
  clockModal?.addEventListener('click', (e) => {
    if (e.target === clockModal) closeClockModal();
  });

  clockPresetsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn || !clockDateInput || !clockTimeInput || !houseClock) return;
    const snap = houseClock.getSnapshot();
    const curDate = clockDateInput.value || snap.inputDate;
    const year = snap.date.getFullYear();
    const preset = btn.dataset.preset;
    if (preset === 'morning') { clockDateInput.value = curDate; clockTimeInput.value = '08:00'; }
    else if (preset === 'afternoon') { clockDateInput.value = curDate; clockTimeInput.value = '14:30'; }
    else if (preset === 'sunset') { clockDateInput.value = curDate; clockTimeInput.value = '17:15'; }
    else if (preset === 'night') { clockDateInput.value = curDate; clockTimeInput.value = '22:30'; }
    else if (preset === 'xmas') { clockDateInput.value = `${year}-12-25`; clockTimeInput.value = '14:30'; }
  });

  clockWeatherBtnsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-weather]');
    if (!btn || !atmosphere) return;
    const wMode = btn.dataset.weather;
    atmosphere.setWeatherMode(wMode);
    global.BiddyBoo.app?.world?.syncWallClock();
    syncClockModalPreview();
    if (wMode === 'rain' || wMode === 'snow') {
      soundFx.playRainPatter?.({ forced: true });
    } else {
      soundFx.playTidySparkle?.({ forced: true });
    }
  });

  btnClockApply?.addEventListener('click', () => {
    if (!houseClock || !clockDateInput?.value || !clockTimeInput?.value) return;
    if (houseClock.setFromInputs(clockDateInput.value, clockTimeInput.value)) {
      atmosphere?.syncFromClock(true);
      global.BiddyBoo.app?.world?.syncWallClock();
      syncClockModalPreview();
      soundFx.playPortalOpen?.({ forced: true });
      global.BiddyBoo.app?.world?.spawnBurst(360, 172, 'SIM TIME! 🕒', '#ffe066');
      closeClockModal();
    }
  });

  btnClockRevert?.addEventListener('click', () => {
    if (!houseClock) return;
    houseClock.resetToLive();
    atmosphere?.setWeatherMode('auto');
    global.BiddyBoo.app?.world?.syncWallClock();
    const snap = houseClock.getSnapshot();
    if (clockDateInput) clockDateInput.value = snap.inputDate;
    if (clockTimeInput) clockTimeInput.value = snap.inputTime;
    syncClockModalPreview();
    soundFx.playTidySparkle?.({ forced: true });
    global.BiddyBoo.app?.world?.spawnBurst(360, 172, 'LIVE TIME! 🟢', '#a9f5c0');
    closeClockModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (guestPickerPopover && !guestPickerPopover.hidden) closeGuestPicker();
      else if (clockModal && !clockModal.hidden) closeClockModal();
      else if (aboutModal && !aboutModal.hidden) closeAboutModal();
    }
  });

  // Portrait mode defaults to 'pan' (zoomed-in crisp swipeable Kitchen <-> Living Room!)
  // Visitor can toggle to 'fit' anytime with one tap on "Fit All / Zoom & Pan".
  let portraitViewMode = urlParams.get('view') === 'fit' ? 'fit' : 'pan';
  let stageScale = 1;
  let isCurrentlyPannable = false;
  let initialPanCentered = false;

  function isPortraitCompact() {
    return window.innerHeight > window.innerWidth && window.innerWidth <= 900;
  }

  function isLandscapePhone() {
    return window.innerWidth > window.innerHeight && window.innerHeight <= 540;
  }

  // Landscape-only Fullscreen / URL-bar Hide Toggle (uses native Fullscreen API on Android Chrome / Pixel,
  // with clean Zen-mode fallback on iOS Safari!)
  function syncFullscreenButton() {
    if (!btnFullscreen) return;
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const isZen = document.body.classList.contains('landscape-zen');
    const active = isFs || isZen;
    btnFullscreen.setAttribute('aria-pressed', active ? 'true' : 'false');
    btnFullscreen.classList.toggle('active', active);
    btnFullscreen.innerHTML = active
      ? '✕ <span class="btn-label">Exit</span>'
      : '⛶ <span class="btn-label">Full</span>';
    btnFullscreen.title = active ? 'Restore browser URL bar' : 'Hide browser URL bar (Fullscreen)';
  }

  async function toggleLandscapeFullscreen() {
    const docEl = document.documentElement;
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const canFs = Boolean(docEl.requestFullscreen || docEl.webkitRequestFullscreen);

    if (isFs) {
      try {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } catch (_) {}
      document.body.classList.remove('landscape-zen');
    } else if (canFs) {
      try {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen({ navigationUI: 'hide' });
        } else {
          docEl.webkitRequestFullscreen();
        }
      } catch (_) {
        // Fallback if browser blocks fullscreen in embedded view
        document.body.classList.toggle('landscape-zen');
      }
    } else {
      // iOS Safari fallback: hide side rails for maximum house view with 1-tap restore
      document.body.classList.toggle('landscape-zen');
    }
    syncFullscreenButton();
    setTimeout(fitStage, 80);
  }

  btnFullscreen?.addEventListener('click', toggleLandscapeFullscreen);
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) document.body.classList.remove('landscape-zen');
    syncFullscreenButton();
    setTimeout(fitStage, 60);
  });
  document.addEventListener('webkitfullscreenchange', () => {
    if (!document.webkitFullscreenElement) document.body.classList.remove('landscape-zen');
    syncFullscreenButton();
    setTimeout(fitStage, 60);
  });
  window.visualViewport?.addEventListener('resize', () => requestAnimationFrame(fitStage));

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
        ? "Swipe to explore · Double-tap Trading Cards for Marvel Vault · Tap any pet!"
        : "Double-tap Trading Cards for Marvel Vault · Tap any pet · Rotate for big view!";
    } else if (isTouchDevice) {
      hintTextEl.textContent = "Tap any pet or Kandy · Double-tap Trading Cards for Marvel Vault · Tap Milo's ball, floor, TV, or lamp!";
    } else {
      hintTextEl.textContent = "Click any pet or Kandy · Double-click the Trading Cards for Marvel Vault · Click Milo's ball, floor, TV, or lamp!";
    }
  }

  // Exact aspect-ratio layout using stageSizer so the DOM box NEVER overflows narrow mobile screens
  // and cleanly respects the desktop garden/street framing padding!
  function fitStage() {
    const rect = viewportEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const cs = window.getComputedStyle(viewportEl);
    const padL = parseFloat(cs.paddingLeft) || 0;
    const padR = parseFloat(cs.paddingRight) || 0;
    const padT = parseFloat(cs.paddingTop) || 0;
    const padB = parseFloat(cs.paddingBottom) || 0;

    const innerW = Math.max(100, rect.width - padL - padR);
    const innerH = Math.max(100, rect.height - padT - padB);

    const portrait = isPortraitCompact();
    const borderPx = isLandscapePhone() ? 5 : 10; // exact border allowance (maximizes phone landscape height!)
    const availW = Math.max(100, innerW - borderPx);
    const availH = Math.max(100, innerH - borderPx);

    if (portrait && portraitViewMode === 'pan') {
      const fitScale = availW / ROOM.STAGE_W;
      const heightScale = (availH - 8) / ROOM.STAGE_H;
      stageScale = Math.min(heightScale, Math.max(fitScale * 2.15, fitScale));
      isCurrentlyPannable = (ROOM.STAGE_W * stageScale) > (innerW + 8);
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

    if (isCurrentlyPannable) {
      const topPad = Math.max(0, Math.floor((innerH - scaledH - 10) / 2));
      sizerEl.style.marginTop = `${topPad}px`;
      if (!initialPanCentered) {
        initialPanCentered = true;
        // Start panned near the lively living room & doorway center (Raja, Milo, sofa & KANDY door!)
        const maxScroll = Math.max(0, scaledW - innerW);
        viewportEl.scrollLeft = Math.round(maxScroll * 0.58);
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
    // Automatically exit Zen/Fullscreen cleanly if rotating back to Portrait!
    if (isPortraitCompact()) {
      document.body.classList.remove('landscape-zen');
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      syncFullscreenButton();
    }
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

  // Build BOTH desktop top-bar pills AND portrait mobile cast cards (all 5 cast members: Rani, Raja, Billie, Milo & Kandy!)
  const statusEls = {};
  const mobileStatusEls = {};
  const marqueeContainers = [];
  const castIds = CAST_ORDER || CAT_ORDER;

  // Smart overflow-only scrolling marquee for action pills (never resets animation while text is unchanged!)
  function measureMarquee(containerEl) {
    if (!containerEl) return;
    const track = containerEl.querySelector('.pill-marquee-track');
    if (!track) return;
    const availW = containerEl.clientWidth;
    if (availW <= 0) {
      containerEl.classList.remove('is-scrolling');
      return;
    }
    const overflow = Math.ceil(track.scrollWidth - availW);
    if (overflow > 3) {
      const shift = -(overflow + 10);
      const dur = Math.max(5.2, Math.min(13.0, overflow / 24 + 3.4));
      containerEl.style.setProperty('--marquee-shift', `${shift}px`);
      containerEl.style.setProperty('--marquee-dur', `${dur.toFixed(2)}s`);
      containerEl.classList.add('is-scrolling');
    } else {
      containerEl.classList.remove('is-scrolling');
      containerEl.style.removeProperty('--marquee-shift');
      containerEl.style.removeProperty('--marquee-dur');
    }
  }

  function setMarqueeStatus(containerEl, text, forceMeasure = false) {
    if (!containerEl) return;
    const track = containerEl.querySelector('.pill-marquee-track');
    if (!track) {
      containerEl.textContent = text;
      return;
    }
    if (containerEl._lastMarqueeText !== text) {
      containerEl._lastMarqueeText = text;
      track.textContent = text;
      containerEl.title = text;
      // Reset scroll neatly to the start when a brand-new action begins!
      containerEl.classList.remove('is-scrolling');
      void containerEl.offsetWidth;
      measureMarquee(containerEl);
    } else if (forceMeasure) {
      measureMarquee(containerEl);
    }
  }

  function refreshAllMarquees() {
    for (const el of marqueeContainers) measureMarquee(el);
  }
  window.addEventListener('resize', () => requestAnimationFrame(refreshAllMarquees));

  if (visitorPillStatus) marqueeContainers.push(visitorPillStatus);

  function focusAndPet(id) {
    const actor = sim.actors?.[id] || sim.cats[id];
    if (!actor) return;
    if (isCurrentlyPannable && actor.visible) {
      panToStageX(actor.x);
    }
    if (id === 'kandy' && sim.kandy) {
      sim.kandy.handleClick();
    } else {
      sim.handlePetClick(actor);
    }
    actor.el.classList.remove('cat-pulse');
    void actor.el.offsetWidth;
    actor.el.classList.add('cat-pulse');
  }

  for (const id of castIds) {
    const p = CAT_PROFILES[id];
    const icon = p.badgeIcon || (p.accessory === 'tiara' ? '👑' : (p.accessory === 'bowtie' ? '🎀' : (p.accessory === 'glasses' ? '👓' : '👼')));

    // Desktop/Landscape pill
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `cat-pill cat-pill-${id}`;
    pill.innerHTML = `
      <span class="cat-pill-icon">${icon}</span>
      <span class="cat-pill-name">${p.name}</span>
      <span class="cat-pill-status" id="status_${id}"><span class="pill-marquee-track">...</span></span>
    `;
    hudCatsEl.appendChild(pill);
    statusEls[id] = pill.querySelector(`#status_${id}`);
    marqueeContainers.push(statusEls[id]);
    pill.addEventListener('click', () => focusAndPet(id));

    // Mobile Portrait live card
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `mobile-cat-card mobile-cat-card-${id}`;
    card.innerHTML = `
      <div class="mobile-cat-card-head">
        <span>${icon}</span>
        <span>${p.name}</span>
      </div>
      <div class="mobile-cat-card-status" id="mstatus_${id}"><span class="pill-marquee-track">...</span></div>
    `;
    mobileDeckEl.appendChild(card);
    mobileStatusEls[id] = card.querySelector(`#mstatus_${id}`);
    marqueeContainers.push(mobileStatusEls[id]);
    card.addEventListener('click', () => focusAndPet(id));
  }

  // Initialize world & autonomous 5-cast + Visitor simulation
  const world = new RoomWorld(stageEl, soundFx);
  const sim = new CatHouseSimulation(stageEl, world, soundFx, (actors, knockedCount, visitorBanner) => {
    for (const id of castIds) {
      const txt = actors[id]?.statusText || '';
      if (statusEls[id]) setMarqueeStatus(statusEls[id], txt);
      if (mobileStatusEls[id]) setMarqueeStatus(mobileStatusEls[id], txt);
    }
    if (visitorPill) {
      if (visitorBanner) {
        const wasHidden = visitorPill.hidden;
        visitorPill.hidden = false;
        if (visitorPillIcon) visitorPillIcon.textContent = visitorBanner.icon;
        if (visitorPillName) visitorPillName.textContent = `Visiting: ${visitorBanner.name}`;
        if (visitorPillStatus) setMarqueeStatus(visitorPillStatus, visitorBanner.status, wasHidden);
      } else {
        visitorPill.hidden = true;
      }
    }
    if (tidyBadge) {
      tidyBadge.textContent = knockedCount > 0 ? String(knockedCount) : '';
      tidyBadge.classList.toggle('visible', knockedCount > 0);
    }
    btnTidy.disabled = knockedCount === 0;
  });

  visitorPill?.addEventListener('click', () => {
    const v = sim.visitorManager?.activeVisitor;
    if (v) {
      if (isCurrentlyPannable && v.visible) panToStageX(v.x);
      v.handleClick();
    }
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
    const awake = CAT_ORDER.map((id) => sim.cats[id]).filter(
      (c) => c.visible && !c.inSocialScript && c.posture !== 'sleep' && c.posture !== 'sofa_hide'
    );
    if (awake.length > 0) {
      awake.sort((a, b) => Math.hypot(a.x - toy.x, a.y - toy.floorY) - Math.hypot(a.x - toy.x, a.y - toy.floorY));
      awake[0].chaseToy(toy);
    }
  });

  // Catnip button: sprinkles fragrant green catnip onto the floor — first cat to reach it rolls & gets dazed for 10s! (V1.22)
  btnCatnip?.addEventListener('click', () => {
    let x = 560 + Math.random() * 520;
    if (isCurrentlyPannable) {
      const rect = viewportEl.getBoundingClientRect();
      const visLeft = viewportEl.scrollLeft / stageScale;
      const visW = rect.width / stageScale;
      x = Math.max(220, Math.min(1120, visLeft + visW * (0.25 + Math.random() * 0.5)));
    }
    const y = 668 + Math.random() * 54;
    const toy = world.spawnToy('catnip', x, y);
    world.spawnBurst(toy.x, toy.floorY - 38, 'CATNIP! 🌿', '#baf5cb');
    if (soundFx.playCatnipSprinkle) soundFx.playCatnipSprinkle({ forced: true });
    sim.callCatsToCatnip?.(toy);
  });

  btnTidy.addEventListener('click', () => {
    const n = world.resetAllProps();
    if (n > 0) soundFx.playClink();
  });

  btnSound.addEventListener('click', () => {
    btnSound.classList.remove('sound-intro-glow');
    const on = soundFx.toggle();
    btnSound.classList.toggle('active', on);
    btnSound.setAttribute('aria-pressed', String(on));
    btnSound.innerHTML = on ? '🔊 <span class="btn-label">On</span>' : '🔇 <span class="btn-label">Sound</span>';
    if (on) soundFx.playChirp('raja', { forced: true });
  });

  // Gentle 4-second golden highlight on the Sound button on first entry to the homepage! (V1.24)
  if (btnSound && !soundFx.enabled) {
    btnSound.classList.add('sound-intro-glow');
    setTimeout(() => {
      btnSound.classList.remove('sound-intro-glow');
    }, 4000);
  }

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
      const awake = CAT_ORDER.map((id) => sim.cats[id]).filter(
        (c) => c.visible && !c.inSocialScript && c.posture !== 'sofa_hide'
      );
      if (awake.length > 0) {
        awake.sort((a, b) => Math.hypot(a.x - toy.x, a.y - toy.floorY) - Math.hypot(a.x - toy.x, a.y - toy.floorY));
        if (awake[0].posture !== 'sleep' || clickDropMode === 'treat') {
          awake[0].chaseToy(toy);
        }
      }
    }
  });

  // Attach UK Day/Night & British Weather renderer to outdoor + house window canvases!
  if (atmosphere) {
    atmosphere.attachDOM({
      outdoorCanvas: outdoorWeatherCanvas,
      windowCanvas: world.windowWeatherCanvas,
    });
    atmosphere.onChange(() => world.syncWallClock());
  }

  global.BiddyBoo.app = {
    world, sim, houseClock, atmosphere,
    panToStageX, openAboutModal, closeAboutModal, openClockModal, closeClockModal,
    openGuestPicker, closeGuestPicker,
  };

  // Optional screenshot / showcase demo modes for quick inspection!
  const demoMode = urlParams.get('demo');
  if (demoMode === 'v13' || demoMode === 'chaos') {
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

    sim.cats.milo.x = 830; sim.cats.milo.y = 708; sim.cats.milo.scale = ROOM.depthScale(708) * sim.cats.milo.profile.scale;
    sim.cats.milo.facing = -1; sim.cats.milo.posture = 'party_trick'; sim.cats.milo.mood = 'playful';
    sim.cats.milo.state = 'action'; sim.cats.milo.activeAction = 'party_trick'; sim.cats.milo.stateTimer = 8;
    sim.cats.milo.setSpeech('TA-DA!'); sim.cats.milo.setStatus('Party trick! 2 legs!');

    for (let i = 0; i < 60; i++) world.update(0.02);
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.cats, world.getKnockedCount());
  } else if (demoMode === 'sofa') {
    // Showcase Rani scaring Milo under the sofa + Billie guarding the cat bowl!
    sim.cats.rani.x = 820; sim.cats.rani.y = 696; sim.cats.rani.scale = ROOM.depthScale(696) * sim.cats.rani.profile.scale;
    sim.cats.rani.facing = -1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'meow';
    sim.cats.rani.state = 'action'; sim.cats.rani.activeAction = 'sit'; sim.cats.rani.stateTimer = 8;
    sim.cats.rani.setSpeech('MEOW!!!'); sim.cats.rani.setStatus('Loudly telling Milo off!!');

    sim.cats.milo.x = ROOM.SPOTS.under_sofa.x; sim.cats.milo.y = ROOM.SPOTS.under_sofa.y;
    sim.cats.milo.scale = ROOM.depthScale(sim.cats.milo.y) * sim.cats.milo.profile.scale;
    sim.cats.milo.claimSpot('under_sofa');
    sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sofa_hide'; sim.cats.milo.mood = 'scared';
    sim.cats.milo.state = 'action'; sim.cats.milo.activeAction = 'sofa_hide'; sim.cats.milo.stateTimer = 8;
    sim.cats.milo.setSpeech('is she gone?!'); sim.cats.milo.setStatus('Hiding under sofa from Rani!');

    sim.cats.raja.x = 1082; sim.cats.raja.y = 638; sim.cats.raja.scale = ROOM.depthScale(638) * sim.cats.raja.profile.scale;
    sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit'; sim.cats.raja.mood = 'playful';
    sim.cats.raja.state = 'action'; sim.cats.raja.activeAction = 'sit'; sim.cats.raja.stateTimer = 8;
    sim.cats.raja.setSpeech('uh oh!'); sim.cats.raja.setStatus('Watching the drama');

    sim.cats.billie.x = 310; sim.cats.billie.y = 668; sim.cats.billie.scale = ROOM.depthScale(668) * sim.cats.billie.profile.scale;
    sim.cats.billie.facing = 1; sim.cats.billie.posture = 'sit'; sim.cats.billie.mood = 'stoic';
    sim.cats.billie.state = 'action'; sim.cats.billie.activeAction = 'sit'; sim.cats.billie.stateTimer = 8;
    sim.cats.billie.setSpeech('HMPH.'); sim.cats.billie.setStatus('Guarding the cat bowls');

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.cats, world.getKnockedCount());
  } else if (demoMode === 'blanket') {
    // Showcase Milo napping snugly underneath his blue plaid blanket!
    sim.cats.milo.x = ROOM.SPOTS.milo_blanket.x; sim.cats.milo.y = ROOM.SPOTS.milo_blanket.y;
    sim.cats.milo.scale = ROOM.depthScale(sim.cats.milo.y) * sim.cats.milo.profile.scale;
    sim.cats.milo.claimSpot('milo_blanket');
    sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sleep'; sim.cats.milo.mood = 'happy';
    sim.cats.milo.setUnderBlanket(true);
    sim.cats.milo.state = 'action'; sim.cats.milo.activeAction = 'sleep'; sim.cats.milo.stateTimer = 8;
    sim.cats.milo.setSpeech('Zzz'); sim.cats.milo.setStatus('Snuggled under his blanket');

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.cats, world.getKnockedCount());
  } else if (demoMode === 'kandy_door') {
    // Showcase Kandy stopping everything to open the KANDY Front Door for Queen Rani!
    sim._introDoorTimer = 0;
    world.setDoorOpen('front', true);
    sim.kandy.x = 1074; sim.kandy.y = 610; sim.kandy.scale = ROOM.depthScale(610);
    sim.kandy.facing = 1; sim.kandy.posture = 'open_door'; sim.kandy.mood = 'fond';
    sim.kandy.state = 'action'; sim.kandy.activeAction = 'stand'; sim.kandy.stateTimer = 12;
    sim.kandy.setSpeech('After you, my favourite! 👑');
    sim.kandy.setStatus('Opening KANDY Front Door for Rani!');

    sim.cats.rani.x = 1132; sim.cats.rani.y = 588; sim.cats.rani.scale = ROOM.depthScale(588);
    sim.cats.rani.facing = 1; sim.cats.rani.posture = 'quadruped'; sim.cats.rani.mood = 'regal';
    sim.cats.rani.state = 'action'; sim.cats.rani.activeAction = 'sit'; sim.cats.rani.stateTimer = 12;
    sim.cats.rani.setSpeech('finally! 👑'); sim.cats.rani.setStatus('Strutting out the front door!');

    sim.cats.milo.x = 832; sim.cats.milo.y = 708; sim.cats.milo.scale = ROOM.depthScale(708) * sim.cats.milo.profile.scale;
    sim.cats.milo.facing = -1; sim.cats.milo.posture = 'party_trick'; sim.cats.milo.mood = 'playful';
    sim.cats.milo.state = 'action'; sim.cats.milo.activeAction = 'party_trick'; sim.cats.milo.stateTimer = 12;
    sim.cats.milo.setSpeech('TA-DA!'); sim.cats.milo.setStatus('Party trick! 2 legs!');

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'kandy_pc') {
    // Showcase Kandy sitting & working at the PC while pets play!
    sim._introDoorTimer = 0;
    world.triggerKandyTyping();
    sim.kandy.x = 1196; sim.kandy.y = 660; sim.kandy.scale = ROOM.depthScale(660);
    sim.kandy.facing = 1; sim.kandy.posture = 'sit_pc'; sim.kandy.mood = 'focus';
    sim.kandy.state = 'action'; sim.kandy.activeAction = 'sit_pc'; sim.kandy.stateTimer = 12;
    sim.kandy.setSpeech('Coding BiddyBoo!'); sim.kandy.setStatus('Working at the PC');
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'kandy_stairs') {
    // Showcase Kandy climbing the staircase + Rani meowing outside the Kitchen Back Door!
    sim._introDoorTimer = 0;
    world.setRaniWaitingOutside('back', true);
    sim.kandy.state = 'stairs_up'; sim.kandy.posture = 'climb_stairs'; sim.kandy.facing = -1;
    sim.kandy.stairProgress = 0.42;
    sim.kandy.x = ROOM.STAIRS_PATH.bottomX + (ROOM.STAIRS_PATH.topX - ROOM.STAIRS_PATH.bottomX) * 0.42;
    sim.kandy.y = ROOM.STAIRS_PATH.bottomY + (ROOM.STAIRS_PATH.topY - ROOM.STAIRS_PATH.bottomY) * 0.42;
    sim.kandy.scale = 0.85 - 0.42 * 0.14;
    sim.kandy.setSpeech('Popping upstairs!'); sim.kandy.setStatus('Going up the stairs');
    sim.cats.rani.visible = false; sim.cats.rani.el.style.opacity = '0';
    sim.cats.rani.setStatus('Meowing outside Back Door!');
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'hope_jump' || demoMode === 'hope_cards' || demoMode === 'hope_vr' || demoMode === 'hope_love') {
    // Showcase Hope visiting Kandy (excited jump, opening cards, VR co-op, or Raja & Billie cuddle pile!)
    sim._introDoorTimer = 0;
    const vm = sim.visitorManager;
    const VisitorActor = global.BiddyBoo.VisitorActor;
    vm.activeId = 'hope';
    vm.nextVisitCooldown = 999;

    // Rani & Milo clearly keeping their distance in the kitchen!
    sim.cats.rani.x = 600; sim.cats.rani.y = 294; sim.cats.rani.scale = 0.84; sim.cats.rani.claimSpot('fridge_top');
    sim.cats.rani.facing = 1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'regal';
    sim.cats.rani.setSpeech('Too bouncy! 👑'); sim.cats.rani.setStatus('Keeping away from Hope');
    sim.cats.milo.x = 310; sim.cats.milo.y = 635; sim.cats.milo.scale = ROOM.depthScale(635) * sim.cats.milo.profile.scale;
    sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sit'; sim.cats.milo.mood = 'wary';
    sim.cats.milo.setSpeech('ulp!'); sim.cats.milo.setStatus('Keeping away from Hope!');

    if (demoMode === 'hope_jump') {
      vm.phase = 'jump_greet'; vm.phaseTimer = 20;
      vm.activeVisitor = new VisitorActor('hope', sim, 1062, 668);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'jump_excited'; vm.activeVisitor.phase = 0.38;
      vm.activeVisitor.setSpeech('YAY!! KANDY!! ✨'); vm.activeVisitor.setStatus('Jumping excited with Kandy!');
      sim.kandy.x = 950; sim.kandy.y = 668; sim.kandy.scale = ROOM.depthScale(668);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'jump_excited'; sim.kandy.phase = 0.38;
      sim.kandy.setSpeech('HOPE IS HERE!! 🎉'); sim.kandy.setStatus('Jumping excited with Hope!');
      world.spawnParticles(1006, 528, 'confetti', 12);
    } else if (demoMode === 'hope_cards') {
      vm.phase = 'open_cards'; vm.phaseTimer = 15;
      vm.activeVisitor = new VisitorActor('hope', sim, 886, 696);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'open_cards'; vm.activeVisitor.cardStage = 'reveal'; vm.activeVisitor.phase = 0.5;
      vm.activeVisitor.setSpeech('OMG CLAWED CARD!! 🌈'); vm.activeVisitor.setStatus('Opening trading cards with Kandy!');
      sim.kandy.x = 744; sim.kandy.y = 696; sim.kandy.scale = ROOM.depthScale(696);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'open_cards'; sim.kandy.cardStage = 'reveal'; sim.kandy.phase = 0.5;
      sim.kandy.setSpeech('ACE 10 PULL!! ✨'); sim.kandy.setStatus('Opening trading cards with Hope!');
      world.spawnParticles(815, 555, 'confetti', 12);
    } else if (demoMode === 'hope_vr') {
      vm.phase = 'vr_play'; vm.phaseTimer = 20;
      vm.activeVisitor = new VisitorActor('hope', sim, 882, 704);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'vr_play'; vm.activeVisitor.phase = 0.45;
      vm.activeVisitor.setSpeech('WHOA!! DUCK!! 🥽'); vm.activeVisitor.setStatus('Playing VR headset with Kandy!');
      sim.kandy.x = 746; sim.kandy.y = 704; sim.kandy.scale = ROOM.depthScale(704);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'vr_play'; sim.kandy.phase = 0.45;
      sim.kandy.setSpeech('VR CO-OP!! 🥽✨'); sim.kandy.setStatus('Playing VR headset with Hope!');
    } else {
      // hope_love: Raja & Billie smothering Hope with hearts!
      vm.phase = 'cuddle_pile'; vm.phaseTimer = 20;
      vm.activeVisitor = new VisitorActor('hope', sim, 894, 696);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'pet_love'; vm.activeVisitor.phase = 0.4;
      vm.activeVisitor.setSpeech('Aww Raja & Billie!! ♥'); vm.activeVisitor.setStatus('Smothered with love by Raja & Billie!');
      sim.kandy.x = 736; sim.kandy.y = 698; sim.kandy.scale = ROOM.depthScale(698);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'stand'; sim.kandy.holding = 'thumbsup';
      sim.kandy.setSpeech('They adore you, Hope! ♥'); sim.kandy.setStatus('Watching Raja & Billie love Hope');

      sim.cats.raja.x = 824; sim.cats.raja.y = 708; sim.cats.raja.scale = ROOM.depthScale(708) * sim.cats.raja.profile.scale;
      sim.cats.raja.state = 'being_petted'; sim.cats.raja.facing = 1; sim.cats.raja.posture = 'sit'; sim.cats.raja.mood = 'happy';
      sim.cats.raja.setSpeech('prrr-ip ♥♥'); sim.cats.raja.setStatus('Smothering Hope with love! ♥');
      sim.cats.billie.x = 964; sim.cats.billie.y = 708; sim.cats.billie.scale = ROOM.depthScale(708) * sim.cats.billie.profile.scale;
      sim.cats.billie.state = 'being_petted'; sim.cats.billie.facing = -1; sim.cats.billie.posture = 'sit'; sim.cats.billie.mood = 'greet';
      sim.cats.billie.setSpeech('mrow ♥♥♥'); sim.cats.billie.setStatus('Purring all over Hope! ♥');
      world.spawnParticles(824, 646, 'heart', 4);
      world.spawnParticles(964, 646, 'heart', 4);
    }

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount(), vm.getHudBanner());
  } else if (demoMode === 'maggie_hug' || demoMode === 'maggie_tea' || demoMode === 'maggie_sofa' || demoMode === 'maggie_bark') {
    // Showcase Maggie (Milo's Mum) visiting Kandy: warm welcome hug, making tea holding Milo, sofa feet-up new-kitchen chat, & Milo's 10s door bark!
    sim._introDoorTimer = 0;
    const vm = sim.visitorManager;
    const VisitorActor = global.BiddyBoo.VisitorActor;
    vm.nextVisitCooldown = 999;

    if (demoMode === 'maggie_hug') {
      vm.activeId = 'maggie'; vm.phase = 'maggie_hug'; vm.phaseTimer = 20;
      vm.activeVisitor = new VisitorActor('maggie', sim, 1042, 656);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'hug'; vm.activeVisitor.phase = 0.4;
      vm.activeVisitor.setSpeech('Lovely to see you! ♥'); vm.activeVisitor.setStatus('Hugging Kandy hello! ♥');
      sim.kandy.x = 982; sim.kandy.y = 656; sim.kandy.scale = ROOM.depthScale(656);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'hug'; sim.kandy.phase = 0.4;
      sim.kandy.setSpeech('Great to see you! ♥'); sim.kandy.setStatus('Hugging Maggie hello! ♥');
      sim.cats.milo.x = 870; sim.cats.milo.y = 696; sim.cats.milo.facing = 1; sim.cats.milo.posture = 'quadruped'; sim.cats.milo.speed = 2.0;
      sim.cats.milo.setSpeech('MUM!! ARF!!'); sim.cats.milo.setStatus('Sprinting to Mum Maggie!! ♥');
      world.spawnParticles(1012, 520, 'heart', 6);
    } else if (demoMode === 'maggie_tea') {
      vm.activeId = 'maggie'; vm.phase = 'maggie_make_tea'; vm.phaseTimer = 20;
      const teaSp = ROOM.KANDY_SPOTS.kitchen_tea;
      const cofSp = ROOM.KANDY_SPOTS.kitchen_coffee;
      vm.activeVisitor = new VisitorActor('maggie', sim, teaSp.x, teaSp.y);
      vm.activeVisitor.facing = teaSp.facing; vm.activeVisitor.posture = 'make_tea'; vm.activeVisitor.holdingMilo = true; vm.activeVisitor.phase = 0.4;
      vm.activeVisitor.setSpeech("Kettle's on for tea! ☕"); vm.activeVisitor.setStatus('Making tea in the kitchen (holding Milo!)');
      sim.kandy.x = cofSp.x - 28; sim.kandy.y = cofSp.y; sim.kandy.scale = ROOM.depthScale(cofSp.y);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = -1; sim.kandy.posture = 'coffee'; sim.kandy.phase = 0.4;
      sim.kandy.setSpeech('Fresh coffee! ☕'); sim.kandy.setStatus('Making coffee with Maggie');
      sim.cats.milo.state = 'held_by_visitor'; sim.cats.milo.visible = false; sim.cats.milo.el.style.opacity = '0';
      sim.cats.milo.setStatus("Snuggled in Mum Maggie's arms! ♥");
      world.spawnParticles(410, 405, 'steam', 4);
      world.spawnParticles(306, 396, 'steam', 4);
    } else if (demoMode === 'maggie_sofa') {
      vm.activeId = 'maggie'; vm.phase = 'maggie_sofa_chat'; vm.phaseTimer = 18;
      const sofaSp = ROOM.KANDY_SPOTS.sofa_maggie;
      const chairSp = ROOM.KANDY_SPOTS.armchair_coffee;
      vm.activeVisitor = new VisitorActor('maggie', sim, sofaSp.x, sofaSp.y);
      vm.activeVisitor.facing = sofaSp.facing; vm.activeVisitor.posture = 'sofa_feet_up'; vm.activeVisitor.holdingMilo = true; vm.activeVisitor.holding = 'tea'; vm.activeVisitor.phase = 0.5;
      vm.activeVisitor.setSpeech('Italian quartz worktops & black taps!! 😍'); vm.activeVisitor.setStatus('Chatting about her new expensive kitchen! ☕');
      sim.kandy.x = chairSp.x; sim.kandy.y = chairSp.y; sim.kandy.scale = ROOM.depthScale(chairSp.y);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = chairSp.facing; sim.kandy.posture = 'sit_armchair_coffee'; sim.kandy.phase = 0.6;
      sim.kandy.setSpeech('Sounds dead posh, Maggie! 😂'); sim.kandy.setStatus('Drinking coffee & listening to Maggie');
      sim.cats.milo.state = 'held_by_visitor'; sim.cats.milo.visible = false; sim.cats.milo.el.style.opacity = '0';
      sim.cats.milo.setStatus("Snuggled in Mum Maggie's arms! ♥");
      world.spawnParticles(sofaSp.x + 56, sofaSp.y - 122, 'steam', 3);
      world.spawnParticles(chairSp.x - 42, chairSp.y - 120, 'steam', 3);
    } else {
      // maggie_bark: Milo barking faithfully at the closed KANDY Front Door for 10 seconds after Maggie leaves!
      vm.activeId = null; vm.phase = 'idle';
      const doorMat = ROOM.SPOTS.front_door_mat;
      sim.cats.milo.x = doorMat.x - 10; sim.cats.milo.y = doorMat.y + 8;
      sim.cats.milo.scale = ROOM.depthScale(sim.cats.milo.y) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = 1;
      sim.cats.milo.startSpotAction(doorMat, 'door_bark_maggie');
      sim.cats.rani.x = 340; sim.cats.rani.y = 630; sim.cats.rani.facing = 1; sim.cats.rani.posture = 'sit'; sim.cats.rani.setSpeech('');
      sim.kandy.x = 960; sim.kandy.y = 650; sim.kandy.scale = ROOM.depthScale(650); sim.kandy.facing = 1;
      sim.kandy.posture = 'stand'; sim.kandy.mood = 'fond'; sim.kandy.holding = 'coffee';
      sim.kandy.setSpeech("She'll be back soon, Milo! ♥"); sim.kandy.setStatus('Smiling at Milo barking at door');
    }

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount(), vm.getHudBanner());
  } else if (demoMode === 'gavin_party' || demoMode === 'gavin_crawl' || demoMode === 'kandy_drunk') {
    // Showcase Gavin's loud disco party (with Rani & Billie dancing, Milo & Raja hiding), Gavin crawling out drunk, & Kandy wandering drunk 30s!
    sim._introDoorTimer = 0;
    const vm = sim.visitorManager;
    const VisitorActor = global.BiddyBoo.VisitorActor;
    vm.nextVisitCooldown = 999;

    if (demoMode === 'gavin_party') {
      vm.activeId = 'gavin'; vm.phase = 'gavin_disco_party'; vm.phaseTimer = 16;
      world.setDiscoMode(true);
      world.setTvOn(true, 'music');
      vm.activeVisitor = new VisitorActor('gavin', sim, 924, 694);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'party_watch_drink'; vm.activeVisitor.phase = 0.55;
      vm.activeVisitor.setSpeech("Love this tune — I'm no dancer tho! 🍻🕶️"); vm.activeVisitor.setStatus('Watching Kandy & cats dance (drinking & smoking!)');
      sim.kandy.x = 770; sim.kandy.y = 694; sim.kandy.scale = ROOM.depthScale(694);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'party_drink_smoke'; sim.kandy.phase = 0.55;
      sim.kandy.setSpeech('Leave the dancing to me & the cats, Gav!! 🕺🍻'); sim.kandy.setStatus('Dancing with Rani & Billie while Gavin watches!');

      // Rani & Billie dancing on their hind legs flanking Kandy & Gavin!
      sim.cats.rani.x = 610; sim.cats.rani.y = 718; sim.cats.rani.scale = ROOM.depthScale(718);
      sim.cats.rani.state = 'being_petted'; sim.cats.rani.facing = 1; sim.cats.rani.posture = 'dance'; sim.cats.rani.phase = 0.4;
      sim.cats.rani.setSpeech('DISCO QUEEN!! 👑🎵'); sim.cats.rani.setStatus('Dancing with Kandy & Gavin! 🕺');
      sim.cats.billie.x = 1024; sim.cats.billie.y = 704; sim.cats.billie.scale = ROOM.depthScale(704) * sim.cats.billie.profile.scale;
      sim.cats.billie.state = 'being_petted'; sim.cats.billie.facing = -1; sim.cats.billie.posture = 'dance'; sim.cats.billie.phase = 0.7;
      sim.cats.billie.setSpeech('GROOVY!! 🕺🎶'); sim.cats.billie.setStatus('Dancing with Kandy & Gavin! 🕺');

      // Milo hiding under sofa & Raja hiding high on top of the fridge from the loud music!
      sim.cats.milo.x = ROOM.SPOTS.under_sofa.x; sim.cats.milo.y = ROOM.SPOTS.under_sofa.y;
      sim.cats.milo.scale = ROOM.depthScale(sim.cats.milo.y) * sim.cats.milo.profile.scale;
      sim.cats.milo.state = 'being_petted'; sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sofa_hide'; sim.cats.milo.mood = 'scared';
      sim.cats.milo.setSpeech('is the disco over?!'); sim.cats.milo.setStatus('Hiding under sofa from loud music!');
      sim.cats.raja.x = ROOM.SPOTS.fridge_top.x; sim.cats.raja.y = ROOM.SPOTS.fridge_top.y; sim.cats.raja.scale = 0.84 * sim.cats.raja.profile.scale;
      sim.cats.raja.claimSpot('fridge_top');
      sim.cats.raja.state = 'being_petted'; sim.cats.raja.facing = 1; sim.cats.raja.posture = 'sit'; sim.cats.raja.mood = 'spook';
      sim.cats.raja.setSpeech('too noisy!! 🙉'); sim.cats.raja.setStatus('Hiding on fridge from loud music!');
      world.spawnParticles(844, 510, 'note', 6);
    } else if (demoMode === 'gavin_crawl') {
      vm.activeId = 'gavin'; vm.phase = 'gavin_drunk_crawl'; vm.phaseTimer = 12;
      world.setDoorOpen('front', true);
      vm.activeVisitor = new VisitorActor('gavin', sim, 1020, 646);
      vm.activeVisitor.facing = 1; vm.activeVisitor.posture = 'drunk_crawl'; vm.activeVisitor.phase = 0.6;
      vm.activeVisitor.setSpeech('Crawling home... *hic* 🕶️'); vm.activeVisitor.setStatus('Crawling drunkenly to the front door!');
      sim.kandy.x = 890; sim.kandy.y = 666; sim.kandy.scale = ROOM.depthScale(666);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'drunk_wander'; sim.kandy.phase = 0.7;
      sim.kandy.setSpeech('Mind the step, Gav! *hic* 🍺'); sim.kandy.setStatus('Drunkenly seeing Gavin out!');
      sim.cats.rani.x = 340; sim.cats.rani.y = 630; sim.cats.rani.posture = 'sit'; sim.cats.rani.setSpeech('');
    } else {
      // kandy_drunk: Kandy wobbling around drunk for 30 seconds after Gavin leaves!
      vm.activeId = null; vm.phase = 'idle';
      sim.kandy.startDrunkWander(30.0);
      sim.kandy.x = 760; sim.kandy.y = 690; sim.kandy.scale = ROOM.depthScale(690); sim.kandy.phase = 0.65;
      sim.kandy.setSpeech("Whoa... floor's moving! 😵‍💫");
      sim.cats.rani.x = 340; sim.cats.rani.y = 630; sim.cats.rani.posture = 'sit'; sim.cats.rani.setSpeech('');
    }

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount(), vm.getHudBanner());
  } else if (demoMode === 'lacy_highfive' || demoMode === 'lacy_lego' || demoMode === 'lacy_puzzle' || demoMode === 'lacy_leave') {
    // Showcase Lacy (Neighbour & Hope's Mum): front-door High Five + Rani leaving jealous, Sofa/Armchair LEGO flower, Floor Jigsaw, & Taking Flower Home!
    sim._introDoorTimer = 0;
    const vm = sim.visitorManager;
    const VisitorActor = global.BiddyBoo.VisitorActor;
    vm.activeId = 'lacy';
    vm.nextVisitCooldown = 999;

    // Jealous Queen Rani has stormed outside while pretty Lacy is inside!
    sim.cats.rani.visible = false; sim.cats.rani.el.style.opacity = '0';
    sim.cats.rani.state = 'rani_avoiding_lacy'; sim.cats.rani.inSocialScript = true;
    sim.cats.rani.setStatus('Left house — jealous of pretty Lacy! 👑');
    // Milo carries on as usual at a polite distance in the kitchen!
    sim.cats.milo.x = 320; sim.cats.milo.y = 656; sim.cats.milo.scale = ROOM.depthScale(656) * sim.cats.milo.profile.scale;
    sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sit'; sim.cats.milo.setSpeech('arf!'); sim.cats.milo.setStatus('Keeping distance from Lacy');

    if (demoMode === 'lacy_highfive') {
      vm.phase = 'lacy_high_five'; vm.phaseTimer = 15;
      vm.activeVisitor = new VisitorActor('lacy', sim, 1060, 656);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'high_five'; vm.activeVisitor.phase = 0.35;
      vm.activeVisitor.setSpeech('HIGH FIVE!! ✨'); vm.activeVisitor.setStatus('High-fiving Kandy hello! 🙌');
      sim.kandy.x = 942; sim.kandy.y = 656; sim.kandy.scale = ROOM.depthScale(656);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'high_five'; sim.kandy.phase = 0.35;
      sim.kandy.setSpeech('Up top, Lacy!! 🙌'); sim.kandy.setStatus('High-fiving Lacy hello! 🙌');
      world.spawnBurst(1002, 372, 'HIGH FIVE! ✨', '#ffe57f');
      // Raja & Billie already rushing over adoringly!
      sim.cats.raja.x = 876; sim.cats.raja.y = 708; sim.cats.raja.facing = 1; sim.cats.raja.setSpeech('Lacy!! ♥');
      sim.cats.billie.x = 1118; sim.cats.billie.y = 708; sim.cats.billie.facing = -1; sim.cats.billie.setSpeech('mrow ♥');
    } else if (demoMode === 'lacy_lego') {
      vm.phase = 'lacy_sofa_lego'; vm.phaseTimer = 15;
      const sofaSp = ROOM.KANDY_SPOTS.sofa_maggie;
      const chairSp = ROOM.KANDY_SPOTS.armchair_coffee;
      vm.activeVisitor = new VisitorActor('lacy', sim, sofaSp.x, sofaSp.y);
      vm.activeVisitor.facing = sofaSp.facing; vm.activeVisitor.posture = 'sofa_lego'; vm.activeVisitor.legoStage = 'done'; vm.activeVisitor.holding = 'lego_flower'; vm.activeVisitor.phase = 0.5;
      vm.activeVisitor.setSpeech("I've got work tomorrow! 😂🌷"); vm.activeVisitor.setStatus('Making a LEGO flower with Kandy! 🌷');
      sim.kandy.x = chairSp.x; sim.kandy.y = chairSp.y; sim.kandy.scale = ROOM.depthScale(chairSp.y);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = chairSp.facing; sim.kandy.posture = 'armchair_lego'; sim.kandy.phase = 0.5;
      sim.kandy.setSpeech('Retired & free! Take it home! 🌷'); sim.kandy.setStatus('Making a LEGO flower with Lacy! 🌷');
      sim.cats.raja.x = 768; sim.cats.raja.y = 706; sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit'; sim.cats.raja.setSpeech('prrr-ip ♥');
      sim.cats.billie.x = 626; sim.cats.billie.y = 696; sim.cats.billie.facing = 1; sim.cats.billie.posture = 'sit'; sim.cats.billie.setSpeech('mrow ♥♥');
      world.spawnParticles(760, 520, 'confetti', 8);
    } else if (demoMode === 'lacy_puzzle') {
      vm.phase = 'lacy_floor_puzzle'; vm.phaseTimer = 15;
      world.setFloorPuzzle(true);
      vm.activeVisitor = new VisitorActor('lacy', sim, 916, 696);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'floor_puzzle'; vm.activeVisitor.phase = 0.5;
      vm.activeVisitor.setSpeech("Hope's such a wonderful kid! ♥"); vm.activeVisitor.setStatus('Doing a floor jigsaw puzzle with Kandy! 🧩');
      sim.kandy.x = 756; sim.kandy.y = 696; sim.kandy.scale = ROOM.depthScale(696);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'floor_puzzle'; sim.kandy.phase = 0.5;
      sim.kandy.setSpeech('Best goddaughter ever! ✨'); sim.kandy.setStatus('Doing a floor jigsaw puzzle with Lacy! 🧩');
      sim.cats.raja.x = 998; sim.cats.raja.y = 710; sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit'; sim.cats.raja.setSpeech('prrr-ip ♥');
      sim.cats.billie.x = 668; sim.cats.billie.y = 708; sim.cats.billie.facing = 1; sim.cats.billie.posture = 'sit'; sim.cats.billie.setSpeech('mrow ♥♥');
    } else {
      // lacy_leave: Lacy taking her completed LEGO flower home through the front door!
      vm.phase = 'leaving'; vm.phaseTimer = 10;
      world.setDoorOpen('front', true);
      vm.activeVisitor = new VisitorActor('lacy', sim, 1126, 608);
      vm.activeVisitor.facing = 1; vm.activeVisitor.posture = 'stand'; vm.activeVisitor.holding = 'lego_flower'; vm.activeVisitor.phase = 0.4;
      vm.activeVisitor.setSpeech('Taking it home! 🌷'); vm.activeVisitor.setStatus('Taking her LEGO flower home! 🌷');
      sim.kandy.x = 1018; sim.kandy.y = 616; sim.kandy.scale = ROOM.depthScale(616);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'open_door'; sim.kandy.phase = 0.4;
      sim.kandy.setSpeech('Bye Lacy! 🌷'); sim.kandy.setStatus('Saying goodbye to Lacy');
    }

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount(), vm.getHudBanner());
  } else if (demoMode === 'suky_startle' || demoMode === 'suky_clean' || demoMode === 'suky_wine' || demoMode === 'suky_marriage') {
    // Showcase Suky (Kandy's 60-year-old sister in colourful pink Indian sari): pet-startle jump, cleaning, wine & Mum/Dad chat, & arranged marriage banter!
    sim._introDoorTimer = 0;
    const vm = sim.visitorManager;
    const VisitorActor = global.BiddyBoo.VisitorActor;
    vm.activeId = 'suky';
    vm.nextVisitCooldown = 999;

    if (demoMode === 'suky_startle') {
      vm.phase = 'suky_cleaning'; vm.phaseTimer = 15; vm._sukyStartleTimer = 15; vm._sukyStartleCooldown = 15;
      vm.activeVisitor = new VisitorActor('suky', sim, 976, 678);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'pet_startle'; vm.activeVisitor.mood = 'startled'; vm.activeVisitor.phase = 0.2;
      vm.activeVisitor.setSpeech('EEK!! Milo!! Watch my sari!! 😱'); vm.activeVisitor.setStatus('Jumping startled — Milo got close! 😱');
      sim.kandy.x = 760; sim.kandy.y = 678; sim.kandy.scale = ROOM.depthScale(678);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'stand'; sim.kandy.mood = 'laugh'; sim.kandy.holding = 'thumbsup';
      sim.kandy.setSpeech("Relax sis, they're harmless! 😂"); sim.kandy.setStatus('Laughing as Suky jumps at Milo');
      sim.cats.milo.x = 892; sim.cats.milo.y = 708; sim.cats.milo.scale = ROOM.depthScale(708) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sit'; sim.cats.milo.mood = 'yap'; sim.cats.milo.setSpeech('ARF! Hi!');
      sim.cats.raja.x = 1068; sim.cats.raja.y = 706; sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit'; sim.cats.raja.setSpeech('prrr-ip?');
      world.spawnBurst(976, 384, 'EEK! 🐾', '#ffe57f');
    } else if (demoMode === 'suky_clean') {
      vm.phase = 'suky_cleaning'; vm.phaseTimer = 15; vm._sukyStartleCooldown = 99;
      vm.activeVisitor = new VisitorActor('suky', sim, 938, 672);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'clean_tidy'; vm.activeVisitor.holding = 'duster'; vm.activeVisitor.phase = 0.4;
      vm.activeVisitor.setSpeech('Dusting & tidying this place! ✨'); vm.activeVisitor.setStatus('Cleaning & tidying Kandy’s house! ✨');
      sim.kandy.x = 744; sim.kandy.y = 686; sim.kandy.scale = ROOM.depthScale(686);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'stand'; sim.kandy.mood = 'laugh'; sim.kandy.holding = 'thumbsup';
      sim.kandy.setSpeech('Stop cleaning & relax, sis! 😂'); sim.kandy.setStatus('Watching Suky tidy up');
      sim.cats.milo.x = 340; sim.cats.milo.y = 656; sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sit'; sim.cats.milo.setSpeech('arf!');
      sim.cats.raja.x = 610; sim.cats.raja.y = 704; sim.cats.raja.facing = 1; sim.cats.raja.posture = 'sit';
      world.spawnBurst(854, 496, 'SPOTLESS! ✨', '#fff078');
      world.spawnParticles(865, 560, 'confetti', 8);
    } else if (demoMode === 'suky_wine') {
      vm.phase = 'suky_sofa_wine'; vm.phaseTimer = 16; vm._sukyStartleCooldown = 99;
      const sofaSp = ROOM.KANDY_SPOTS.sofa_maggie;
      const chairSp = ROOM.KANDY_SPOTS.armchair_coffee;
      vm.activeVisitor = new VisitorActor('suky', sim, sofaSp.x, sofaSp.y);
      vm.activeVisitor.facing = sofaSp.facing; vm.activeVisitor.posture = 'sofa_wine'; vm.activeVisitor.mood = 'fond'; vm.activeVisitor.holding = 'wine'; vm.activeVisitor.phase = 0.5;
      vm.activeVisitor.setSpeech('Really miss Mum & Dad... ♥'); vm.activeVisitor.setStatus('Reminiscing about Mum & Dad with Kandy ♥');
      sim.kandy.x = chairSp.x; sim.kandy.y = chairSp.y; sim.kandy.scale = ROOM.depthScale(chairSp.y);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = chairSp.facing; sim.kandy.posture = 'armchair_wine'; sim.kandy.mood = 'fond'; sim.kandy.phase = 0.5;
      sim.kandy.setSpeech('Me too sis, every day ♥'); sim.kandy.setStatus('Drinking wine & reminiscing with Suky');
      sim.cats.raja.x = 975; sim.cats.raja.y = 710; sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit';
      sim.cats.milo.x = 340; sim.cats.milo.y = 656; sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sit';
      world.spawnParticles(762, 505, 'heart', 6);
    } else {
      // suky_marriage: Hilarious arranged marriage sister banter over wine!
      vm.phase = 'suky_sofa_wine'; vm.phaseTimer = 16; vm._sukyStartleCooldown = 99;
      const sofaSp = ROOM.KANDY_SPOTS.sofa_maggie;
      const chairSp = ROOM.KANDY_SPOTS.armchair_coffee;
      vm.activeVisitor = new VisitorActor('suky', sim, sofaSp.x, sofaSp.y);
      vm.activeVisitor.facing = sofaSp.facing; vm.activeVisitor.posture = 'sofa_wine'; vm.activeVisitor.mood = 'laugh'; vm.activeVisitor.holding = 'wine'; vm.activeVisitor.phase = 0.5;
      vm.activeVisitor.setSpeech('Auntie knows a lovely girl! 💍😂'); vm.activeVisitor.setStatus('Trying to arrange a marriage for Kandy! 💍');
      sim.kandy.x = chairSp.x; sim.kandy.y = chairSp.y; sim.kandy.scale = ROOM.depthScale(chairSp.y);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = chairSp.facing; sim.kandy.posture = 'armchair_wine'; sim.kandy.mood = 'laugh'; sim.kandy.phase = 0.5;
      sim.kandy.setSpeech('NO ARRANGED MARRIAGE!! 😂🙈'); sim.kandy.setStatus('Dodging Suky’s matchmaking! 😂');
      sim.cats.raja.x = 975; sim.cats.raja.y = 710; sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit';
      sim.cats.milo.x = 340; sim.cats.milo.y = 656; sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sit';
    }

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount(), vm.getHudBanner());
  } else if (demoMode === 'max_bow' || demoMode === 'max_game' || demoMode === 'max_marvel' || demoMode === 'max_leave') {
    // Showcase Max (Kandy's 24-year-old godson & Maggie's son in West Ham kit + knee-length shorts):
    // Japanese bow welcome, ecstatic Milo following him everywhere, friendly cats, TV gaming rivalry & Marvel Doomsday movie night!
    sim._introDoorTimer = 0;
    const vm = sim.visitorManager;
    const VisitorActor = global.BiddyBoo.VisitorActor;
    vm.activeId = 'max';
    vm.nextVisitCooldown = 999;

    if (demoMode === 'max_bow') {
      vm.phase = 'max_jp_bow'; vm.phaseTimer = 15;
      vm.activeVisitor = new VisitorActor('max', sim, 1076, 656);
      vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'jp_bow'; vm.activeVisitor.mood = 'happy'; vm.activeVisitor.phase = 0.35;
      vm.activeVisitor.setSpeech('Konnichiwa Kandy!! Back from Japan! 🇯🇵⚒️'); vm.activeVisitor.setStatus('Bowing Japanese style to Kandy! 🇯🇵');
      sim.kandy.x = 922; sim.kandy.y = 656; sim.kandy.scale = ROOM.depthScale(656);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'jp_bow'; sim.kandy.mood = 'happy'; sim.kandy.phase = 0.35;
      sim.kandy.setSpeech('Okaeri, Max-san!! Konnichiwa! 🇯🇵'); sim.kandy.setStatus('Welcoming Max Japanese style! 🇯🇵');
      sim.cats.milo.x = 805; sim.cats.milo.y = 702; sim.cats.milo.scale = ROOM.depthScale(702) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = 1; sim.cats.milo.posture = 'quadruped'; sim.cats.milo.speed = 2.0; sim.cats.milo.mood = 'playful';
      sim.cats.milo.setSpeech('MAX!! ARF ARF!! 🎀♥'); sim.cats.milo.setStatus('Ecstatically sprinting to Max!! ♥');
      sim.cats.raja.x = 690; sim.cats.raja.y = 706; sim.cats.raja.facing = 1; sim.cats.raja.posture = 'sit'; sim.cats.raja.setSpeech('Hi Max! ♥');
      sim.cats.rani.x = 572; sim.cats.rani.y = 698; sim.cats.rani.facing = 1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'happy'; sim.cats.rani.setSpeech('Okaeri Max! ♥');
      world.spawnBurst(998, 286, 'KONNICHIWA! 🇯🇵', '#ffe0ee');
      world.spawnParticles(998, 490, 'confetti', 10);
    } else if (demoMode === 'max_game') {
      vm.phase = 'max_gaming'; vm.phaseTimer = 15; vm._miloFollowingMax = true;
      world.setTvOn(true);
      const sofaSp = ROOM.KANDY_SPOTS.sofa_maggie;
      const chairSp = ROOM.KANDY_SPOTS.armchair_coffee;
      vm.activeVisitor = new VisitorActor('max', sim, sofaSp.x, sofaSp.y);
      vm.activeVisitor.facing = sofaSp.facing; vm.activeVisitor.posture = 'sofa_game'; vm.activeVisitor.mood = 'excited'; vm.activeVisitor.phase = 0.5;
      vm.activeVisitor.setSpeech('Come on you Irons!! West Ham > Utd!! ⚒️🎮'); vm.activeVisitor.setStatus('Playing video games — West Ham vs Man Utd! 🎮');
      sim.kandy.x = chairSp.x; sim.kandy.y = chairSp.y; sim.kandy.scale = ROOM.depthScale(chairSp.y);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = chairSp.facing; sim.kandy.posture = 'armchair_game'; sim.kandy.mood = 'laugh'; sim.kandy.phase = 0.5;
      sim.kandy.setSpeech('20 league titles mate! Man Utd!! 🔴🏆'); sim.kandy.setStatus('Playing video games & debating football with Max!');
      sim.cats.milo.x = 636; sim.cats.milo.y = 706; sim.cats.milo.scale = ROOM.depthScale(706) * sim.cats.milo.profile.scale;
      sim.cats.milo.state = 'following_max'; sim.cats.milo.inSocialScript = true; sim.cats.milo.facing = 1; sim.cats.milo.posture = 'party_trick'; sim.cats.milo.mood = 'playful';
      sim.cats.milo.setSpeech('MAX!! ARF!! ♥'); sim.cats.milo.setStatus('Ecstatically following Max everywhere!! ♥');
      sim.cats.raja.x = 975; sim.cats.raja.y = 708; sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit'; sim.cats.raja.setSpeech('prrr-ip ♥');
      sim.cats.billie.x = 552; sim.cats.billie.y = 696; sim.cats.billie.facing = 1; sim.cats.billie.posture = 'sit'; sim.cats.billie.setSpeech('mrow ♥');
      sim.cats.rani.x = 1135; sim.cats.rani.y = 640; sim.cats.rani.facing = -1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'happy'; sim.cats.rani.setSpeech('Nice lad ♥');
      world.spawnParticles(636, 636, 'heart', 4);
    } else if (demoMode === 'max_marvel') {
      vm.phase = 'max_marvel_movie'; vm.phaseTimer = 15; vm._miloFollowingMax = true;
      world.setTvOn(true);
      const sofaSp = ROOM.KANDY_SPOTS.sofa_maggie;
      const chairSp = ROOM.KANDY_SPOTS.armchair_coffee;
      vm.activeVisitor = new VisitorActor('max', sim, sofaSp.x, sofaSp.y);
      vm.activeVisitor.facing = sofaSp.facing; vm.activeVisitor.posture = 'sofa_movie'; vm.activeVisitor.mood = 'laugh'; vm.activeVisitor.phase = 0.5;
      vm.activeVisitor.setSpeech('Cannot WAIT for Avengers: Doomsday!! 🍿🎬'); vm.activeVisitor.setStatus('Watching Marvel films — hyped for Doomsday! 🎬');
      sim.kandy.x = chairSp.x; sim.kandy.y = chairSp.y; sim.kandy.scale = ROOM.depthScale(chairSp.y);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = chairSp.facing; sim.kandy.posture = 'armchair_movie'; sim.kandy.mood = 'laugh'; sim.kandy.phase = 0.5;
      sim.kandy.setSpeech('Doomsday is gonna be EPIC!! ✨🍿'); sim.kandy.setStatus('Watching Marvel films with Max! 🎬');
      sim.cats.milo.x = 636; sim.cats.milo.y = 706; sim.cats.milo.scale = ROOM.depthScale(706) * sim.cats.milo.profile.scale;
      sim.cats.milo.state = 'following_max'; sim.cats.milo.inSocialScript = true; sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sit'; sim.cats.milo.mood = 'playful';
      sim.cats.milo.setSpeech('MAX!! ♥'); sim.cats.milo.setStatus('Loyally beside Max!! ♥');
      sim.cats.rani.x = 978; sim.cats.rani.y = 704; sim.cats.rani.facing = -1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'happy'; sim.cats.rani.setSpeech('Nice lad ♥');
      world.spawnParticles(762, 505, 'confetti', 8);
    } else {
      // max_leave: Max heading out Japanese style with ecstatic Milo sticking faithfully beside him!
      vm.phase = 'leaving'; vm.phaseTimer = 10; vm._miloFollowingMax = true;
      world.setDoorOpen('front', true);
      vm.activeVisitor = new VisitorActor('max', sim, 1118, 610);
      vm.activeVisitor.facing = 1; vm.activeVisitor.posture = 'stand'; vm.activeVisitor.mood = 'happy'; vm.activeVisitor.phase = 0.4;
      vm.activeVisitor.setSpeech('Mata ne! Come on Irons! 🇯🇵⚒️'); vm.activeVisitor.setStatus('Heading home!');
      sim.kandy.x = 1014; sim.kandy.y = 618; sim.kandy.scale = ROOM.depthScale(618);
      sim.kandy.state = 'hosting_visitor'; sim.kandy.facing = 1; sim.kandy.posture = 'open_door'; sim.kandy.mood = 'fond'; sim.kandy.phase = 0.4;
      sim.kandy.setSpeech('Sayonara Max! Glory Man Utd! 🔴'); sim.kandy.setStatus('Saying goodbye to godson Max');
      sim.cats.milo.x = 1068; sim.cats.milo.y = 678; sim.cats.milo.scale = ROOM.depthScale(678) * sim.cats.milo.profile.scale;
      sim.cats.milo.state = 'following_max'; sim.cats.milo.inSocialScript = true; sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sit'; sim.cats.milo.mood = 'playful';
      sim.cats.milo.setSpeech('ARF! Bye Max! ♥'); sim.cats.milo.setStatus('Following Max right to the door! ♥');
      sim.cats.rani.x = 890; sim.cats.rani.y = 706; sim.cats.rani.facing = 1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'happy'; sim.cats.rani.setSpeech('Bye Max! ♥');
    }

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount(), vm.getHudBanner());
  } else if (demoMode === 'portal') {
    // Showcase the Trading Card Display wall hotspot glowing & armed with tooltip!
    sim._introDoorTimer = 0;
    const cardPortal = world.portals?.get('trading_cards');
    if (cardPortal?.el) cardPortal.el.classList.add('is-armed');
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'kandy_tv') {
    // Showcase Kandy relaxing on the navy sofa watching TV with his cigarette & smoke wisps!
    sim._introDoorTimer = 0;
    world.setTvOn(true);
    const sp = ROOM.KANDY_SPOTS.sofa_tv;
    sim.kandy.x = sp.x; sim.kandy.y = sp.y; sim.kandy.scale = ROOM.depthScale(sp.y);
    sim.kandy.facing = 1; sim.kandy.posture = 'sit_tv'; sim.kandy.mood = 'happy';
    sim.kandy.phase = 0.6;
    sim.kandy.state = 'action'; sim.kandy.activeAction = 'sit_tv'; sim.kandy.stateTimer = 12;
    sim.kandy.setSpeech('Telly time! 📺'); sim.kandy.setStatus('Watching TV & having a smoke');
    world.spawnParticles(sp.x + 42, sp.y - 122, 'smoke', 4);
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'kandy_wash') {
    // Showcase Kandy washing up snug right beside the kitchen sink with Option 2 face!
    sim._introDoorTimer = 0;
    const sp = ROOM.KANDY_SPOTS.kitchen_sink;
    sim.kandy.x = sp.x; sim.kandy.y = sp.y; sim.kandy.scale = ROOM.depthScale(sp.y);
    sim.kandy.facing = -1; sim.kandy.posture = 'wash_dishes'; sim.kandy.mood = 'happy';
    sim.kandy.state = 'action'; sim.kandy.activeAction = 'wash_dishes'; sim.kandy.stateTimer = 12;
    sim.kandy.setSpeech('Washing up! 🫧'); sim.kandy.setStatus('Washing up at the sink');
    world.spawnParticles(246, 436, 'bubble', 6);
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'kandy_rani') {
    // Showcase Kandy petting Rani ("Rani's my favourite ♥") with Option 2 face & Rani locked stationary!
    sim._introDoorTimer = 0;
    sim.cats.rani.x = 890; sim.cats.rani.y = 696; sim.cats.rani.scale = ROOM.depthScale(696);
    sim.cats.rani.facing = -1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'happy';
    sim.cats.rani.state = 'being_petted'; sim.cats.rani.inSocialScript = true;
    sim.cats.rani.setSpeech('purr~ ♥'); sim.cats.rani.setStatus("Loving Kandy's royal pets!");

    sim.kandy.x = 814; sim.kandy.y = 702; sim.kandy.scale = ROOM.depthScale(702);
    sim.kandy.facing = 1; sim.kandy.posture = 'pet_pet'; sim.kandy.mood = 'fond';
    sim.kandy.state = 'action'; sim.kandy.activeAction = 'pet_rani'; sim.kandy.stateTimer = 12;
    sim.kandy.petTarget = sim.cats.rani;
    sim.kandy.setSpeech("Rani's my favourite ♥"); sim.kandy.setStatus('Petting Rani (his favourite!)');
    world.spawnParticles(890, 636, 'heart', 4);
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'about') {
    openAboutModal();
  } else if (demoMode === 'clock_modal') {
    if (houseClock && !houseClock.isSimulated()) {
      houseClock.setCustomDateTime('2026-12-25T19:30');
      world.syncWallClock();
    }
    openClockModal();
  } else if (demoMode === 'clock_sim') {
    if (houseClock && !houseClock.isSimulated()) {
      houseClock.setCustomDateTime('2026-12-25T19:30');
      world.syncWallClock();
    }
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'night_rain') {
    // Showcase Starry UK Night + British Rain + Quirky Queen Rani turning back at the open Kitchen Back Door!
    sim._introDoorTimer = 0;
    document.body.classList.add('atm-instant');
    houseClock?.setCustomDateTime('2026-11-29T22:30');
    atmosphere?.setWeatherMode('rain');
    world.syncWallClock();
    world.setDoorOpen('back', true);
    sim.kandy.x = 192; sim.kandy.y = 656; sim.kandy.scale = ROOM.depthScale(656);
    sim.kandy.facing = -1; sim.kandy.posture = 'open_door'; sim.kandy.mood = 'laugh';
    sim.kandy.state = 'action'; sim.kandy.stateTimer = 15;
    sim.kandy.setSpeech('Haha classic Rani! Too wet! 😂🌧️');
    sim.kandy.setStatus('Laughing as Rani refuses the rain!');
    sim.cats.rani.x = 114; sim.cats.rani.y = 656; sim.cats.rani.scale = ROOM.depthScale(656);
    sim.cats.rani.facing = -1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'spook';
    sim.cats.rani.state = 'action'; sim.cats.rani.stateTimer = 15;
    sim.cats.rani.setSpeech('Rain?! No chance, Kandy! 👑🌧️');
    sim.cats.rani.setStatus('Refused British rain! Turning back! 🌧️');
    world.spawnBurst(78, 622, 'NOPE! 🌧️', '#cfe9ff');
    atmosphere?.renderWeather(0.05);
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'snow_rani') {
    // Showcase Festive Snowy Winter Afternoon + Queen Rani refusing snowy Front Door!
    sim._introDoorTimer = 0;
    document.body.classList.add('atm-instant');
    houseClock?.setCustomDateTime('2026-12-25T14:30');
    atmosphere?.setWeatherMode('snow');
    world.syncWallClock();
    world.setDoorOpen('front', true);
    sim.kandy.x = 1044; sim.kandy.y = 612; sim.kandy.scale = ROOM.depthScale(612);
    sim.kandy.facing = 1; sim.kandy.posture = 'open_door'; sim.kandy.mood = 'laugh';
    sim.kandy.state = 'action'; sim.kandy.stateTimer = 15;
    sim.kandy.setSpeech('Too snowy for Her Majesty! 😂❄️');
    sim.kandy.setStatus('Laughing as Rani refuses the snow!');
    sim.cats.rani.x = 1106; sim.cats.rani.y = 602; sim.cats.rani.scale = ROOM.depthScale(602);
    sim.cats.rani.facing = 1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'spook';
    sim.cats.rani.state = 'action'; sim.cats.rani.stateTimer = 15;
    sim.cats.rani.setSpeech('Snow?! Freeze my tiara?! NO! ❄️👑');
    sim.cats.rani.setStatus('Refused snowy weather! Turning back! ❄️');
    world.spawnBurst(1148, 566, 'BRRR! ❄️', '#d8f3ff');
    atmosphere?.renderWeather(0.05);
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'sunset_clear') {
    // Showcase Golden UK Sunset lighting across garden, street & cosy living room!
    sim._introDoorTimer = 0;
    document.body.classList.add('atm-instant');
    houseClock?.setCustomDateTime('2026-07-18T20:45');
    atmosphere?.setWeatherMode('clear');
    world.syncWallClock();
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'guests_popover') {
    // Showcase the B.3 Invite a Guest Quick-Picker Popover open cleanly!
    sim._introDoorTimer = 0;
    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
    openGuestPicker();
  } else if (demoMode === 'milo_pee' || demoMode === 'milo_squat' || demoMode === 'milo_yelp' || demoMode === 'kandy_bag' || demoMode === 'kandy_bin') {
    // Showcase V1.20: Kitchen Pedal Bin, Milo's Quilted Pee Mat (leg cock + golden wee!),
    // Steaming House Poop, Milo yelping to Kandy, Kandy bagging poop, & dropping into the Kitchen Bin!
    sim._introDoorTimer = 0;
    document.body.classList.add('atm-instant');
    houseClock?.setCustomDateTime('2026-06-14T14:00');
    atmosphere?.setWeatherMode('clear');
    world.syncWallClock();

    if (demoMode === 'milo_pee') {
      const sp = ROOM.SPOTS.milo_pee_mat;
      sim.cats.milo.x = sp.x; sim.cats.milo.y = sp.y; sim.cats.milo.scale = ROOM.depthScale(sp.y) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = sp.facing; sim.cats.milo.posture = 'pee_mat'; sim.cats.milo.mood = 'relief';
      sim.cats.milo.state = 'action'; sim.cats.milo.activeAction = 'pee_mat'; sim.cats.milo.stateTimer = 20;
      sim.cats.milo.setSpeech('Ahhh... much better! 💦');
      sim.cats.milo.setStatus('Cocking his leg on his pee mat! 💦');
      world.showPeeMatSpot(30);
      sim.kandy.x = 640; sim.kandy.y = 668; sim.kandy.scale = ROOM.depthScale(668);
      sim.kandy.facing = -1; sim.kandy.posture = 'stand'; sim.kandy.mood = 'fond'; sim.kandy.holding = 'thumbsup';
      sim.kandy.state = 'action'; sim.kandy.stateTimer = 20;
      sim.kandy.setSpeech('Good boy using the mat, Milo! 👍');
      sim.kandy.setStatus('Praising Milo for using his pee mat!');
      sim.cats.raja.x = 870; sim.cats.raja.y = 708; sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit';
    } else if (demoMode === 'milo_squat') {
      sim.cats.milo.x = 640; sim.cats.milo.y = 712; sim.cats.milo.scale = ROOM.depthScale(712) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = 1; sim.cats.milo.posture = 'poop_squat'; sim.cats.milo.mood = 'strain';
      sim.cats.milo.state = 'action'; sim.cats.milo.activeAction = 'poop_squat'; sim.cats.milo.stateTimer = 20;
      sim.cats.milo.setSpeech('uhhh... hnnngh!! 💩');
      sim.cats.milo.setStatus('Doing a sneaky poop in open space!! 💩');
      world.spawnMiloPoop(610, 716);
      world.spawnParticles(610, 678, 'stink', 2);
      sim.kandy.x = 1005; sim.kandy.y = 674; sim.kandy.scale = ROOM.depthScale(674);
      sim.kandy.facing = -1; sim.kandy.posture = 'stand'; sim.kandy.mood = 'happy';
      sim.kandy.state = 'action'; sim.kandy.stateTimer = 20;
      sim.kandy.setSpeech('Wait... what is Milo doing?! 👀');
      sim.kandy.setStatus('Noticing Milo squatting!');
    } else if (demoMode === 'milo_yelp') {
      world.spawnMiloPoop(640, 704);
      world.spawnParticles(640, 666, 'stink', 2);
      sim.kandy.x = 965; sim.kandy.y = 672; sim.kandy.scale = ROOM.depthScale(672);
      sim.kandy.facing = -1; sim.kandy.posture = 'stand'; sim.kandy.mood = 'laugh';
      sim.kandy.state = 'action'; sim.kandy.stateTimer = 20;
      sim.kandy.setSpeech('Oh no Milo!! Lead the way! 😅💩');
      sim.kandy.setStatus('Listening to Milo yelp about his poop! 💩');
      sim.cats.milo.x = 890; sim.cats.milo.y = 682; sim.cats.milo.scale = ROOM.depthScale(682) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = 1; sim.cats.milo.posture = 'party_trick'; sim.cats.milo.mood = 'yap';
      sim.cats.milo.state = 'action'; sim.cats.milo.stateTimer = 20;
      sim.cats.milo.setSpeech('YIP YIP!! ACCIDENT!! 💩');
      sim.cats.milo.setStatus('Yelping at Kandy to follow him!! 💩');
      world.spawnBurst(890, 602, 'YIP YIP! 💩', '#ffe47a');
    } else if (demoMode === 'kandy_bag') {
      world.spawnMiloPoop(740, 708);
      world.spawnParticles(740, 670, 'stink', 2);
      sim.kandy.x = 788; sim.kandy.y = 710; sim.kandy.scale = ROOM.depthScale(710);
      sim.kandy.facing = -1; sim.kandy.posture = 'bag_poop'; sim.kandy.mood = 'laugh'; sim.kandy.holding = 'poo_bag';
      sim.kandy.state = 'action'; sim.kandy.stateTimer = 20;
      sim.kandy.setSpeech('Got the poo bag... 🤢🛍️');
      sim.kandy.setStatus("Scooping Milo's poop into a bag! 🛍️");
      sim.cats.milo.x = 678; sim.cats.milo.y = 714; sim.cats.milo.scale = ROOM.depthScale(714) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = 1; sim.cats.milo.posture = 'sit'; sim.cats.milo.mood = 'wary';
      sim.cats.milo.state = 'action'; sim.cats.milo.stateTimer = 20;
      sim.cats.milo.setSpeech('sorry Kandy! 🎀');
      sim.cats.milo.setStatus('Showing Kandy his accident 😅');
    } else {
      // kandy_bin: Kandy stepping on the Kitchen Pedal Bin dropping the green poo bag inside!
      const binSp = ROOM.KANDY_SPOTS.kitchen_bin;
      world.setBinOpen(true);
      sim.kandy.x = binSp.x; sim.kandy.y = binSp.y; sim.kandy.scale = ROOM.depthScale(binSp.y);
      sim.kandy.facing = binSp.facing; sim.kandy.posture = 'drop_in_bin'; sim.kandy.mood = 'happy'; sim.kandy.holding = 'poo_bag';
      sim.kandy.state = 'action'; sim.kandy.stateTimer = 20;
      sim.kandy.setSpeech('Into the kitchen bin! 🗑️✨');
      sim.kandy.setStatus('Putting poo bag in kitchen bin! 🗑️');
      world.spawnBurst(48, 558, 'CLUNK! 🗑️', '#c4f5c7');
      sim.cats.milo.x = 305; sim.cats.milo.y = 706; sim.cats.milo.scale = ROOM.depthScale(706) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = -1; sim.cats.milo.posture = 'sit'; sim.cats.milo.mood = 'playful';
      sim.cats.milo.state = 'action'; sim.cats.milo.stateTimer = 20;
      sim.cats.milo.setSpeech('GOOD BOY KANDY!! ♥');
      sim.cats.milo.setStatus('Relieved Kandy cleaned up! ♥');
    }

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (
    demoMode === 'milo_bowl_teddy' ||
    demoMode === 'milo_hump_spray' ||
    demoMode === 'catnip_roll_dazed' ||
    demoMode === 'tv_football_lamp_night' ||
    demoMode === 'tv_marvel_day_lamp_off' ||
    demoMode === 'lacy_rani_rain'
  ) {
    // Showcase V1.22: Milo's Own Bowl & Teddy Bear, Water Spray Bottle, Catnip Roll & 10s Dazed Spiral Eyes,
    // 4-Channel Animated TV (Football, Superheroes, Action, Cat TV), Auto-Glowing Lamp (Night ON / Day OFF),
    // & Rain-Proof Lacy-Rani Jealousy!
    sim._introDoorTimer = 0;
    document.body.classList.add('atm-instant');

    if (demoMode === 'milo_bowl_teddy') {
      houseClock?.setCustomDateTime('2026-06-14T14:00');
      atmosphere?.setWeatherMode('clear');
      world.syncWallClock();
      world.setMiloTeddyState('floor', 768, 720);
      const sp = ROOM.SPOTS.milo_bowl;
      sim.cats.milo.x = sp.x; sim.cats.milo.y = sp.y; sim.cats.milo.scale = ROOM.depthScale(sp.y) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = -1; sim.cats.milo.posture = 'quadruped'; sim.cats.milo.mood = 'eat';
      sim.cats.milo.state = 'action'; sim.cats.milo.activeAction = 'eat_own_bowl'; sim.cats.milo.stateTimer = 25;
      sim.cats.milo.setSpeech('NOM NOM! My bowl! 🦴');
      sim.cats.milo.setStatus('Eating from his own turquoise bowl! 🦴');

      // Also showcase Raja in the armchair watching Cat TV (birds & mouse!)
      const arm = ROOM.SPOTS.armchair;
      sim.cats.raja.x = arm.x; sim.cats.raja.y = arm.y; sim.cats.raja.scale = ROOM.depthScale(arm.y) * sim.cats.raja.profile.scale;
      sim.cats.raja.facing = 1; sim.cats.raja.posture = 'sit'; sim.cats.raja.mood = 'chatter';
      sim.cats.raja.state = 'action'; sim.cats.raja.activeAction = 'watch_cat_tv'; sim.cats.raja.stateTimer = 25;
      sim.cats.raja.setSpeech('ek-ek-ek! Cat TV! 📺🐦');
      sim.cats.raja.setStatus('Watching Cat TV in the armchair! 📺🐦');
      world.setTvOn(true, 'cat_tv');

      sim.kandy.x = 585; sim.kandy.y = 668; sim.kandy.scale = ROOM.depthScale(668);
      sim.kandy.facing = -1; sim.kandy.posture = 'stand'; sim.kandy.mood = 'fond'; sim.kandy.holding = 'thumbsup';
      sim.kandy.state = 'action'; sim.kandy.stateTimer = 25;
      sim.kandy.setSpeech('Good boy using your own bowl! 🦴');
    } else if (demoMode === 'milo_hump_spray') {
      houseClock?.setCustomDateTime('2026-06-14T14:30');
      atmosphere?.setWeatherMode('clear');
      world.syncWallClock();
      world.setMiloTeddyState('humped', 768, 720);
      sim.cats.milo.x = 768; sim.cats.milo.y = 720; sim.cats.milo.scale = ROOM.depthScale(720) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = 1; sim.cats.milo.posture = 'hump_teddy'; sim.cats.milo.mood = 'playful';
      sim.cats.milo.state = 'action'; sim.cats.milo.activeAction = 'hump_teddy'; sim.cats.milo.stateTimer = 25;
      sim.cats.milo.setSpeech('OH TEDDY!! ♥🧸');
      sim.cats.milo.setStatus('Humping his poor brown teddy bear!! 🧸😳');

      sim.kandy.x = 894; sim.kandy.y = 716; sim.kandy.scale = ROOM.depthScale(716);
      sim.kandy.facing = -1; sim.kandy.posture = 'spray_milo'; sim.kandy.mood = 'laugh'; sim.kandy.holding = 'spray_bottle';
      sim.kandy.state = 'action'; sim.kandy.stateTimer = 25;
      sim.kandy.setSpeech('PSST!! NO MILO!! Leave teddy alone! 💦');
      sim.kandy.setStatus('Spraying Milo with water bottle! 💦');
      world.spawnParticles(798, 678, 'drop', 6);
      world.setTvOn(true, 'action');
    } else if (demoMode === 'catnip_roll_dazed') {
      houseClock?.setCustomDateTime('2026-06-14T15:00');
      atmosphere?.setWeatherMode('clear');
      world.syncWallClock();
      // Raja rolling wildly on back in green catnip leaves!
      sim.cats.raja.x = 670; sim.cats.raja.y = 716; sim.cats.raja.scale = ROOM.depthScale(716) * sim.cats.raja.profile.scale;
      sim.cats.raja.facing = 1; sim.cats.raja.posture = 'catnip_roll'; sim.cats.raja.mood = 'dazed';
      sim.cats.raja.state = 'action'; sim.cats.raja.activeAction = 'catnip_roll'; sim.cats.raja.stateTimer = 25;
      sim.cats.raja.setSpeech('WHOA!! CATNIP ROLL!! 🌿✨');
      sim.cats.raja.setStatus('Rolling wildly in catnip!! 🌿✨');
      // Rani strolling dazed & confused with spinning green spiral eyes & orbiting stars!
      sim.cats.rani.x = 918; sim.cats.rani.y = 708; sim.cats.rani.scale = ROOM.depthScale(708) * sim.cats.rani.profile.scale;
      sim.cats.rani.facing = -1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'dazed';
      sim.cats.rani.state = 'catnip_dazed'; sim.cats.rani.catnipDazedTimer = 25; sim.cats.rani._dazedPause = 25;
      sim.cats.rani.setSpeech('whoa... the walls are purring... 🌿😵‍💫');
      sim.cats.rani.setStatus('Dazed & confused on catnip! 🌿😵‍💫');
      // Milo happily carrying his brown teddy bear in his mouth on the left!
      world.setMiloTeddyState('carried');
      sim.cats.milo.carryingTeddy = true;
      sim.cats.milo.x = 465; sim.cats.milo.y = 706; sim.cats.milo.scale = ROOM.depthScale(706) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = 1; sim.cats.milo.posture = 'quadruped'; sim.cats.milo.mood = 'happy';
      sim.cats.milo.state = 'action'; sim.cats.milo.stateTimer = 25;
      sim.cats.milo.setSpeech('My teddy!! 🧸');
      sim.cats.milo.setStatus('Carrying his favourite brown teddy bear! 🧸');
      sim.kandy.x = 345; sim.kandy.y = 588; sim.kandy.facing = 1; sim.kandy.posture = 'coffee'; sim.kandy.state = 'action'; sim.kandy.stateTimer = 25;
      sim.kandy.setSpeech('Haha catnip chaos!! 🌿😂');
    } else if (demoMode === 'tv_football_lamp_night') {
      houseClock?.setCustomDateTime('2026-11-29T22:15');
      atmosphere?.setWeatherMode('clear');
      world.syncWallClock();
      world.setLampOn(true);
      world.setTvOn(true, 'football');
      const sofaSp = ROOM.KANDY_SPOTS.sofa_maggie;
      const chairSp = ROOM.KANDY_SPOTS.armchair_coffee;
      const vm = sim.visitorManager;
      if (vm) {
        vm.activeId = 'max'; vm.phase = 'max_gaming'; vm.phaseTimer = 25;
        vm.activeVisitor = new global.BiddyBoo.VisitorActor('max', sim, sofaSp.x, sofaSp.y);
        vm.activeVisitor.facing = sofaSp.facing; vm.activeVisitor.posture = 'sofa_game'; vm.activeVisitor.mood = 'excited';
        vm.activeVisitor.setSpeech('GOAAAL!! West Ham win!! ⚒️🎉');
        vm.activeVisitor.setStatus('Playing football video game with Kandy! 🎮⚽');
      }
      sim.kandy.x = chairSp.x; sim.kandy.y = chairSp.y; sim.kandy.scale = ROOM.depthScale(chairSp.y);
      sim.kandy.facing = chairSp.facing; sim.kandy.posture = 'armchair_game'; sim.kandy.mood = 'laugh';
      sim.kandy.state = 'hosting_visitor';
      sim.kandy.setSpeech('20 league titles mate!! Man Utd!! 🔴🎮');
      sim.kandy.setStatus('Gaming on Football TV at night! ⚽');
      sim.cats.milo.x = 918; sim.cats.milo.y = 722; sim.cats.milo.facing = -1; sim.cats.milo.posture = 'sit'; sim.cats.milo.state = 'action'; sim.cats.milo.stateTimer = 25;
      sim.cats.milo.setSpeech('GO MAX!! ARF!! ⚒️');
    } else if (demoMode === 'tv_marvel_day_lamp_off') {
      houseClock?.setCustomDateTime('2026-06-14T13:30');
      atmosphere?.setWeatherMode('clear');
      world.syncWallClock();
      world.setLampOn(false);
      world.setTvOn(true, 'superheroes');
      const sofaSp = ROOM.KANDY_SPOTS.sofa_maggie;
      const chairSp = ROOM.KANDY_SPOTS.armchair_coffee;
      const vm = sim.visitorManager;
      if (vm) {
        vm.activeId = 'max'; vm.phase = 'max_marvel_movie'; vm.phaseTimer = 25;
        vm.activeVisitor = new global.BiddyBoo.VisitorActor('max', sim, sofaSp.x, sofaSp.y);
        vm.activeVisitor.facing = sofaSp.facing; vm.activeVisitor.posture = 'sofa_movie'; vm.activeVisitor.mood = 'laugh';
        vm.activeVisitor.setSpeech("Can't wait for Avengers: Doomsday!! 🔥🍿");
        vm.activeVisitor.setStatus('Watching Superheroes movie with Kandy! 🦸');
      }
      sim.kandy.x = chairSp.x; sim.kandy.y = chairSp.y; sim.kandy.scale = ROOM.depthScale(chairSp.y);
      sim.kandy.facing = chairSp.facing; sim.kandy.posture = 'armchair_movie'; sim.kandy.mood = 'laugh';
      sim.kandy.state = 'hosting_visitor';
      sim.kandy.setSpeech('Doctor Doom is gonna be EPIC!! 🦸✨');
      sim.kandy.setStatus('Watching Marvel superheroes on TV! 🦸');
    } else if (demoMode === 'lacy_rani_rain') {
      houseClock?.setCustomDateTime('2026-11-29T13:30');
      atmosphere?.setWeatherMode('rain');
      world.syncWallClock();
      world.setDoorOpen('front', true);
      const vm = sim.visitorManager;
      if (vm) {
        vm.activeId = 'lacy'; vm.phase = 'entering'; vm.phaseTimer = 25;
        vm.activeVisitor = new global.BiddyBoo.VisitorActor('lacy', sim, 1085, 622);
        vm.activeVisitor.facing = -1; vm.activeVisitor.posture = 'stand'; vm.activeVisitor.mood = 'laugh';
        vm.activeVisitor.setSpeech('Hey Kandy!! 🌷');
        vm.activeVisitor.setStatus('Arriving at the front door! 🌷');
      }
      sim.kandy.x = 975; sim.kandy.y = 648; sim.kandy.scale = ROOM.depthScale(648);
      sim.kandy.facing = 1; sim.kandy.posture = 'open_door'; sim.kandy.mood = 'laugh';
      sim.kandy.state = 'hosting_visitor';
      sim.kandy.setSpeech('LACY!! Come on in! 🌷');
      sim.kandy.setStatus('Welcoming Lacy — NOT interrupted by Rani!');
      sim.cats.rani.x = 1138; sim.cats.rani.y = 586; sim.cats.rani.scale = ROOM.depthScale(586);
      sim.cats.rani.facing = 1; sim.cats.rani.posture = 'quadruped'; sim.cats.rani.mood = 'regal'; sim.cats.rani.speed = 1.8;
      sim.cats.rani.state = 'action'; sim.cats.rani.stateTimer = 25;
      sim.cats.rani.setSpeech("Rain?! Still leaving — Lacy's too pretty!! 👑🌧️");
      sim.cats.rani.setStatus('Storming out into rain — jealous of pretty Lacy! 👑🌧️');
      atmosphere?.renderWeather(0.05);
    }

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  } else if (demoMode === 'cat_plot' || demoMode === 'v124_news_lamp_med' || demoMode === 'v124_doc_lamp_low') {
    // Showcase V1.24: Cats' Kitchen Conspiracy & Milo Bodyguard, 4-Stage Dimmer Lamp (Low/Med/High),
    // Skewed Kitchen Disco Glow, 4s Golden Sound Button Highlight, & Music/News/Documentary TV Channels!
    sim._introDoorTimer = 0;
    document.body.classList.add('atm-instant');

    if (demoMode === 'cat_plot') {
      houseClock?.setCustomDateTime('2026-06-14T14:30');
      atmosphere?.setWeatherMode('clear');
      world.syncWallClock();
      world.setTvOn(true, 'documentary');

      // All 3 cats huddled secretly in the kitchen plotting against Kandy!
      sim.cats.rani.x = 332; sim.cats.rani.y = 612; sim.cats.rani.scale = ROOM.depthScale(612) * sim.cats.rani.profile.scale;
      sim.cats.rani.facing = 1; sim.cats.rani.posture = 'sit'; sim.cats.rani.mood = 'swat';
      sim.cats.rani.state = 'action'; sim.cats.rani.activeAction = 'sit'; sim.cats.rani.stateTimer = 25;
      sim.cats.rani.setSpeech('Psst... Phase 1: lock Kandy out! 👑😈');
      sim.cats.rani.setStatus('Masterminding a kitchen plot against Kandy! 👑😈');

      sim.cats.billie.x = 256; sim.cats.billie.y = 636; sim.cats.billie.scale = ROOM.depthScale(636) * sim.cats.billie.profile.scale;
      sim.cats.billie.facing = 1; sim.cats.billie.posture = 'sit'; sim.cats.billie.mood = 'stoic';
      sim.cats.billie.state = 'action'; sim.cats.billie.activeAction = 'sit'; sim.cats.billie.stateTimer = 25;
      sim.cats.billie.setSpeech("I'll raid the tuna! 😼");
      sim.cats.billie.setStatus('Planning the kitchen tuna heist! 😼');

      sim.cats.raja.x = 404; sim.cats.raja.y = 634; sim.cats.raja.scale = ROOM.depthScale(634) * sim.cats.raja.profile.scale;
      sim.cats.raja.facing = -1; sim.cats.raja.posture = 'sit'; sim.cats.raja.mood = 'playful';
      sim.cats.raja.state = 'action'; sim.cats.raja.activeAction = 'sit'; sim.cats.raja.stateTimer = 25;
      sim.cats.raja.setSpeech('Unlimited treats forever!! 🐟😈');
      sim.cats.raja.setStatus('Giggling at the kitchen conspiracy! 😈');

      // Kandy stands by the coffee table watching the kitchen suspiciously!
      sim.kandy.x = 868; sim.kandy.y = 684; sim.kandy.scale = ROOM.depthScale(684);
      sim.kandy.facing = -1; sim.kandy.posture = 'stand'; sim.kandy.mood = 'happy'; sim.kandy.holding = '';
      sim.kandy.state = 'kitchen_plot'; sim.kandy.stateTimer = 25;
      sim.kandy.setSpeech('Wait... what are those three plotting?! 👀🤔');
      sim.kandy.setStatus('By the coffee table wondering what the cats are plotting! 👀');

      // Milo rushes right to Kandy's side promising to protect him!!
      sim.cats.milo.x = 786; sim.cats.milo.y = 702; sim.cats.milo.scale = ROOM.depthScale(702) * sim.cats.milo.profile.scale;
      sim.cats.milo.facing = -1; sim.cats.milo.posture = 'party_trick'; sim.cats.milo.mood = 'yap';
      sim.cats.milo.state = 'action'; sim.cats.milo.activeAction = 'party_trick'; sim.cats.milo.stateTimer = 25;
      sim.cats.milo.setSpeech("Don't worry Kandy!! I'll protect you!! 🛡️🐶");
      sim.cats.milo.setStatus('Bravely protecting Kandy from the cats!! 🛡️🐶');

      world.spawnBurst(332, 335, 'PLOT! 😈', '#ffdf4d');
      world.spawnBurst(786, 616, 'PROTECT! 🛡️', '#ffe57f');
    } else if (demoMode === 'v124_news_lamp_med') {
      houseClock?.setCustomDateTime('2026-11-29T21:30');
      atmosphere?.setWeatherMode('clear');
      world.syncWallClock();
      world.setLampLevel(2); // Medium Glow!
      world.setTvOn(true, 'news');
      const sp = ROOM.KANDY_SPOTS.sofa_tv;
      sim.kandy.x = sp.x; sim.kandy.y = sp.y; sim.kandy.scale = ROOM.depthScale(sp.y);
      sim.kandy.facing = sp.facing; sim.kandy.posture = 'sit_tv'; sim.kandy.mood = 'happy';
      sim.kandy.state = 'action'; sim.kandy.activeAction = 'sit_tv'; sim.kandy.stateTimer = 25;
      sim.kandy.setSpeech('Catching the evening news! 📺📰');
      sim.kandy.setStatus('Watching the News Channel on TV');
    } else if (demoMode === 'v124_doc_lamp_low') {
      houseClock?.setCustomDateTime('2026-11-29T22:30');
      atmosphere?.setWeatherMode('clear');
      world.syncWallClock();
      world.setLampLevel(1); // Small Glow!
      world.setTvOn(true, 'documentary');
      const sp = ROOM.KANDY_SPOTS.sofa_tv;
      sim.kandy.x = sp.x; sim.kandy.y = sp.y; sim.kandy.scale = ROOM.depthScale(sp.y);
      sim.kandy.facing = sp.facing; sim.kandy.posture = 'sit_tv'; sim.kandy.mood = 'happy';
      sim.kandy.state = 'action'; sim.kandy.activeAction = 'sit_tv'; sim.kandy.stateTimer = 25;
      sim.kandy.setSpeech('Ooh wildlife documentary! 📺🦁');
      sim.kandy.setStatus('Watching a wildlife documentary on TV');
    }

    sim.update(0.016);
    if (sim.onHudUpdate) sim.onHudUpdate(sim.actors, world.getKnockedCount());
  }

  // Optional direct backdrop preview (?backdrop=tokyo_sakura | seaside_boardwalk | autumn_park | winter_village)
  const backdropParam = urlParams.get('backdrop');
  if (backdropParam && studioConfig) {
    const preset = (global.BiddyBoo.STUDIO_META?.OUTDOOR_BACKDROP_PRESETS || []).find((p) => p.id === backdropParam);
    if (preset) {
      document.documentElement.style.backgroundColor = preset.skyColor;
      document.body.style.backgroundColor = preset.skyColor;
      document.documentElement.style.backgroundImage = `url("${preset.url}")`;
      document.body.style.backgroundImage = `url("${preset.url}")`;
    }
  }

  // Apply Kitchen Disco always-on rule if enabled in Studio
  if (studioConfig && studioConfig.getRule('kitchenDiscoAlwaysOn', false)) {
    world.setDiscoMode(true);
  }

  // Live cross-tab sync: if Kandy saves changes in admin.html while index.html is open, apply them right away!
  if (studioConfig) {
    studioConfig.onChange(() => {
      studioConfig.applyProfileOverrides(CAT_PROFILES);
      studioConfig.applyBackgroundsToDocument();
      for (const id of CAST_ORDER) {
        const a = sim.actors[id];
        if (a) {
          a.scale = ROOM.depthScale(a.y) * (a.profile?.scale || 1);
          a._dirtyPose = true;
        }
      }
      if (sim.visitorManager) {
        sim.visitorManager.roster = studioConfig.getVisitorRoster();
      }
      world.setDiscoMode(Boolean(studioConfig.getRule('kitchenDiscoAlwaysOn', false)));
    });
  }

  // Direct Live Action Test Launcher from BiddyBoo Cartoon Studio (?testAction=<actionId>)! (V1.21)
  const testActionId = urlParams.get('testAction');
  if (testActionId && studioConfig) {
    const act = studioConfig.getActionById(testActionId);
    if (act) {
      sim._introDoorTimer = 0;
      if (act.actor === 'kandy' && sim.kandy) {
        sim.kandy.executeCustomAction(act);
      } else if (sim.cats[act.actor]) {
        if (act.id === 'milo_pee_mat') sim.triggerMiloPeeMat();
        else if (act.id === 'milo_poop_accident') sim.tryStartMiloPoopAccident();
        else if (act.id === 'milo_sneak_food') sim.triggerMiloOwnBowl();
        else if (act.id === 'milo_carry_teddy') sim.cats.milo.startCarryTeddy();
        else if (act.id === 'milo_hump_teddy') sim.tryStartMiloTeddyHump(true);
        else if (act.id === 'cat_kitchen_plot') sim.tryStartCatKitchenPlot(true);
        else sim.cats[act.actor].executeCustomAction(act);
      } else if (sim.visitorManager && ['max', 'suky', 'lacy', 'gavin', 'maggie', 'hope'].includes(act.actor)) {
        sim.visitorManager.inviteVisitorNow(act.actor);
      }
    }
  }

  // Silky 60 FPS loop
  let lastTime = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    atmosphere?.update(dt);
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
