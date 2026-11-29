// BiddyBoo Cartoon Studio — Interactive Saturday-Morning Admin & Editor Suite (V1.21)
// Powers all 7 studio modules:
//   1. Dashboard, Live Launchpad & Household Pacing Rules
//   2. Cast Profiles & Live 60fps Animated Pose/Palette Turntable (all 11 cast!)
//   3. Conversation & Dialogue Script Editor (live multi-variant editing, custom lines & mute!)
//   4. Action Studio (inspect, toggle, tune, live-preview, create, edit, duplicate & delete actions!)
//   5. Backgrounds & Atmosphere Studio (5 cartoon outdoor SVG themes + custom uploads + indoor color grades!)
//   6. Complete 43-Sound Procedural Web Audio Soundboard
//   7. Settings, Passcode Security, JSON Backup/Import & Publishable GitHub Pages Override Export

(function (global) {
const { APP_VERSION, CAT_PROFILES, CAST_ORDER, VISITOR_ORDER, renderCatSVG, ROOM, soundFx, studioConfig, STUDIO_META } = global.BiddyBoo;
const ALL_CAST = CAST_ORDER.concat(VISITOR_ORDER); // 11 total characters!

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadText(filename, text, mime = 'application/json') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 200);
}

// Safely compress an uploaded PNG/JPG/WebP image via Canvas so it fits neatly in localStorage!
function compressUploadedImage(file, maxW, maxH, quality = 0.84) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected'));
    // Keep small SVG files crisp as data URLs directly!
    if (file.type === 'image/svg+xml' && file.size <= 450000) {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = () => reject(new Error('Failed to read SVG file'));
      r.readAsDataURL(file);
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('Could not decode image file'));
      img.src = String(r.result || '');
    };
    r.onerror = () => reject(new Error('Could not read file'));
    r.readAsDataURL(file);
  });
}

function renderCharacterSprite(actorId, opts = {}) {
  const prof = CAT_PROFILES[actorId];
  if (!prof) return '';
  const meta = STUDIO_META.CHARACTER_STUDIO_META[actorId] || {};
  const isHuman = prof.species === 'human' || prof.species === 'visitor';
  return renderCatSVG(actorId, {
    posture: opts.posture || (isHuman ? 'stand' : 'sit'),
    mood: opts.mood || prof.defaultMood || 'happy',
    facing: opts.facing || 1,
    phase: opts.phase || 0.35,
    speed: (opts.posture === 'walk' || opts.posture === 'quadruped') ? 1.4 : 0,
    holding: opts.prop || '',
    holdingMilo: actorId === 'maggie' && (opts.posture === 'make_tea' || opts.posture === 'sofa_feet_up'),
    speech: '', // Speech rendered cleanly in our crisp comic DOM bubble!
    width: isHuman ? 210 : 195,
    height: isHuman ? 255 : 165,
  });
}

function getAllSpotOptions(actorId) {
  const opts = [];
  if (actorId === 'kandy' || VISITOR_ORDER.includes(actorId)) {
    for (const [id, sp] of Object.entries(ROOM.KANDY_SPOTS || {})) {
      opts.push({ id, label: `${sp.label || id} (${sp.room || 'house'})` });
    }
    opts.push({ id: 'living_center', label: 'Living Room Center (open floor)' });
  }
  for (const [id, sp] of Object.entries(ROOM.SPOTS || {})) {
    if (actorId === 'milo' && sp.elevated) continue; // Milo stays safely on floor/low spots!
    if (!opts.some((o) => o.id === id)) {
      opts.push({ id, label: `${sp.label || id} (${sp.room || 'house'})` });
    }
  }
  return opts;
}

function initAdminApp() {
  studioConfig.applyProfileOverrides(CAT_PROFILES);
  studioConfig.applyBackgroundsToDocument();

  const urlParams = new URLSearchParams(window.location.search);

  // DOM References
  const authGate = document.getElementById('authGate');
  const authCard = document.getElementById('authCard');
  const authForm = document.getElementById('authForm');
  const authPassInput = document.getElementById('authPassInput');
  const authError = document.getElementById('authError');
  const authHint = document.getElementById('authHint');
  const btnTogglePass = document.getElementById('btnTogglePass');
  const authRaniSvg = document.getElementById('authRaniSvg');
  const authMiloSvg = document.getElementById('authMiloSvg');
  const authVersionChip = document.getElementById('authVersionChip');

  const studioShell = document.getElementById('studioShell');
  const studioVersionChip = document.getElementById('studioVersionChip');
  const overrideCountPill = document.getElementById('overrideCountPill');
  const btnTopExport = document.getElementById('btnTopExport');
  const btnLockStudio = document.getElementById('btnLockStudio');
  const studioTabs = document.getElementById('studioTabs');

  const studioModal = document.getElementById('studioModal');
  const studioModalTitle = document.getElementById('studioModalTitle');
  const studioModalBody = document.getElementById('studioModalBody');
  const btnModalClose = document.getElementById('btnModalClose');
  const studioToast = document.getElementById('studioToast');

  const fileImportJson = document.getElementById('fileImportJson');
  const fileUploadOutdoor = document.getElementById('fileUploadOutdoor');
  const fileUploadIndoor = document.getElementById('fileUploadIndoor');

  if (authVersionChip) authVersionChip.textContent = APP_VERSION;
  if (studioVersionChip) studioVersionChip.textContent = APP_VERSION;

  // App UI State
  const ui = {
    activeTab: 'dashboard',
    selectedCast: 'milo',
    turntablePosture: 'pee_mat',
    turntableMood: 'relief',
    turntableProp: '',
    turntableFacing: 1,
    turntableSpeech: 'Ahhh... much better! 💦',
    convActor: 'all',
    convSearch: '',
    convEditedOnly: false,
    actActor: 'all',
    selectedActionId: 'kandy_coffee',
    animPhase: 0,
    toastTimer: null,
  };

  // ---------- TOAST & MODAL HELPERS ----------
  function showToast(msg, isError = false) {
    if (!studioToast) return;
    studioToast.textContent = msg;
    studioToast.classList.toggle('is-error', Boolean(isError));
    studioToast.hidden = false;
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(() => {
      studioToast.hidden = true;
    }, 2800);
  }

  function openModal(title, htmlContent, onMount) {
    studioModalTitle.textContent = title;
    studioModalBody.innerHTML = htmlContent;
    studioModal.hidden = false;
    if (onMount) onMount(studioModalBody);
  }

  function closeModal() {
    studioModal.hidden = true;
    studioModalBody.innerHTML = '';
  }

  btnModalClose?.addEventListener('click', closeModal);
  studioModal?.addEventListener('click', (e) => {
    if (e.target === studioModal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !studioModal.hidden) closeModal();
  });

  function refreshTopMetrics() {
    const stats = studioConfig.getOverrideStats();
    if (overrideCountPill) {
      overrideCountPill.textContent = stats.total > 0
        ? `✨ ${stats.total} Live Edit${stats.total === 1 ? '' : 's'} Active`
        : '✨ Factory Defaults';
      overrideCountPill.classList.toggle('has-edits', stats.total > 0);
    }
    studioConfig.applyBackgroundsToDocument();
  }

  // ---------- PASSWORD GATE ----------
  function renderAuthGuards() {
    if (authRaniSvg) {
      authRaniSvg.innerHTML = renderCharacterSprite('rani', { posture: 'sit', mood: 'regal', facing: 1, phase: ui.animPhase });
    }
    if (authMiloSvg) {
      authMiloSvg.innerHTML = renderCharacterSprite('milo', { posture: 'party_trick', mood: 'yap', facing: -1, phase: ui.animPhase });
    }
    if (authHint) {
      // Hide default passcode hint automatically once Kandy sets his own custom passcode!
      const isDefault = studioConfig.verifyPasscode(STUDIO_META.DEFAULT_PASSCODE);
      authHint.hidden = !isDefault;
    }
  }

  function showStudioWorkspace() {
    authGate.hidden = true;
    studioShell.hidden = false;
    refreshTopMetrics();
    const targetTab = urlParams.get('tab');
    if (targetTab && document.getElementById(`panel-${targetTab}`)) {
      switchTab(targetTab);
    } else {
      switchTab(ui.activeTab);
    }
  }

  function showAuthLockScreen() {
    studioShell.hidden = true;
    authGate.hidden = false;
    authError.hidden = true;
    authPassInput.value = '';
    renderAuthGuards();
    setTimeout(() => authPassInput?.focus(), 40);
  }

  btnTogglePass?.addEventListener('click', () => {
    const showing = authPassInput.type === 'text';
    authPassInput.type = showing ? 'password' : 'text';
    btnTogglePass.textContent = showing ? '👁️' : '🙈';
  });

  authForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = authPassInput.value;
    if (studioConfig.unlockSession(val)) {
      soundFx.enabled = true;
      soundFx.playPortalOpen({ forced: true });
      showStudioWorkspace();
      showToast('🎬 Welcome to BiddyBoo Cartoon Studio!');
    } else {
      authError.hidden = false;
      authCard.classList.remove('shake');
      void authCard.offsetWidth;
      authCard.classList.add('shake');
      soundFx.enabled = true;
      soundFx.playLoudMeow('rani', { forced: true });
      authPassInput.select();
    }
  });

  btnLockStudio?.addEventListener('click', () => {
    studioConfig.lockSession();
    showAuthLockScreen();
    showToast('🔒 Studio locked!');
  });

  btnTopExport?.addEventListener('click', () => {
    downloadText(`biddyboo-studio-backup-${new Date().toISOString().slice(0, 10)}.json`, studioConfig.exportJson());
    showToast('💾 Downloaded Studio backup JSON!');
  });

  // ---------- TAB SWITCHING ----------
  function switchTab(tabId) {
    ui.activeTab = tabId;
    studioTabs.querySelectorAll('.stab').forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-panel').forEach((sec) => {
      const active = sec.id === `panel-${tabId}`;
      sec.hidden = !active;
      sec.classList.toggle('active', active);
    });
    renderActiveTab();
  }

  studioTabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('.stab');
    if (btn && btn.dataset.tab) switchTab(btn.dataset.tab);
  });

  function renderActiveTab() {
    refreshTopMetrics();
    if (ui.activeTab === 'dashboard') renderDashboardTab();
    else if (ui.activeTab === 'cast') renderCastTab();
    else if (ui.activeTab === 'conversations') renderConversationsTab();
    else if (ui.activeTab === 'actions') renderActionsTab();
    else if (ui.activeTab === 'backgrounds') renderBackgroundsTab();
    else if (ui.activeTab === 'soundboard') renderSoundboardTab();
    else if (ui.activeTab === 'settings') renderSettingsTab();
  }

  // =========================================================================
  // TAB 1: DASHBOARD, LAUNCHPAD & HOUSEHOLD PACING RULES
  // =========================================================================
  function renderDashboardTab() {
    const el = document.getElementById('panel-dashboard');
    const stats = studioConfig.getOverrideStats();
    const allDlgs = studioConfig.getAllDialogues();
    const allActs = studioConfig.getAllActions('all');
    const customActsCount = allActs.filter((a) => a.isCustom).length;
    const bg = studioConfig.getActiveBackgrounds();
    const bgPreset = STUDIO_META.OUTDOOR_BACKDROP_PRESETS.find((p) => p.id === bg.outdoorPreset) || STUDIO_META.OUTDOOR_BACKDROP_PRESETS[0];

    const rules = studioConfig.getState().rules;
    const enabledVisitors = rules.enabledVisitors || {};

    const demoScenes = [
      { label: '💦 Milo Pee Mat', sub: 'Leg cock + kitchen bin', url: './index.html?demo=milo_pee' },
      { label: '💩 Milo Poop & Yelp', sub: 'Steaming poop + Kandy lead', url: './index.html?demo=milo_yelp' },
      { label: '🛍️ Kandy Bags Poop', sub: 'Green poo bag scoop', url: './index.html?demo=kandy_bag' },
      { label: '🗑️ Kandy Kitchen Bin', sub: 'Open flip-top pedal bin', url: './index.html?demo=kandy_bin' },
      { label: '⚒️ Max TV Gaming', sub: 'West Ham vs Man Utd', url: './index.html?demo=max_game' },
      { label: '🍿 Max Marvel Night', sub: 'Avengers: Doomsday hype', url: './index.html?demo=max_marvel' },
      { label: '🪷 Suky Wine & Chat', sub: 'Pink sari & matchmaking', url: './index.html?demo=suky_marriage' },
      { label: '🌷 Lacy LEGO Flower', sub: 'Sofa build + Rani leaves', url: './index.html?demo=lacy_lego' },
      { label: '🪩 Gavin Kitchen Disco', sub: 'Dancing cats & pints', url: './index.html?demo=gavin_disco' },
      { label: '💐 Maggie Kitchen Tea', sub: 'Holding Milo in her arms', url: './index.html?demo=maggie_sofa' },
      { label: '🦋 Hope VR Co-Op', sub: 'Glowing cyan VR play', url: './index.html?demo=hope_vr' },
      { label: '🌧️ Rainy Night Rani', sub: 'Refuses wet paws at door!', url: './index.html?demo=night_rain' },
    ];

    el.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-ico" style="background:#ffe792;">🐾</div>
          <div><div class="stat-num">${ALL_CAST.length}</div><div class="stat-lbl">Cast (5 Crew · 6 Guests)</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-ico" style="background:#d9f1ff;">💬</div>
          <div><div class="stat-num">${allDlgs.length}</div><div class="stat-lbl">Scripted Dialogue Slots (${stats.dialogues} edited)</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-ico" style="background:#c5f5d8;">🎬</div>
          <div><div class="stat-num">${allActs.length}</div><div class="stat-lbl">Actions (${customActsCount} Custom Created)</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-ico" style="background:#ffd8e8;">🔊</div>
          <div><div class="stat-num">${STUDIO_META.SFX_CATALOG.length}</div><div class="stat-lbl">Procedural Web Audio SFX</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-ico" style="background:#e5dcff;">🎨</div>
          <div><div class="stat-num">${esc(bgPreset.badge)}</div><div class="stat-lbl">${esc(bgPreset.name)}</div></div>
        </div>
      </div>

      <div class="dash-two-col">
        <div class="comic-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">🎛️ Live Household Pacing &amp; Rules</h2>
              <p class="card-sub">Tune how lively the house feels — saves instantly to the live home screen!</p>
            </div>
          </div>

          <div class="rules-grid">
            <div class="rule-box">
              <div class="rule-label-row"><span>🔔 Guest Visit Gap</span><span class="rule-val" id="rv_visitorCooldown">${rules.visitorCooldown}s</span></div>
              <input type="range" class="comic-range" data-rule="visitorCooldown" min="15" max="120" step="5" value="${rules.visitorCooldown}" />
            </div>
            <div class="rule-box">
              <div class="rule-label-row"><span>💬 Speech Bubble Size</span><span class="rule-val" id="rv_speechScale">${Math.round((rules.speechScale || 1) * 100)}%</span></div>
              <input type="range" class="comic-range" data-rule="speechScale" min="0.80" max="1.30" step="0.05" value="${rules.speechScale || 1.0}" />
            </div>
            <div class="rule-box">
              <div class="rule-label-row"><span>👑 Rani Max Outdoor Cap</span><span class="rule-val" id="rv_raniMaxOutside">${rules.raniMaxOutside}s</span></div>
              <input type="range" class="comic-range" data-rule="raniMaxOutside" min="15" max="120" step="5" value="${rules.raniMaxOutside}" />
            </div>
            <div class="rule-box">
              <div class="rule-label-row"><span>💦 Milo Pee Cooldown</span><span class="rule-val" id="rv_miloPeeCooldown">${rules.miloPeeCooldown}s</span></div>
              <input type="range" class="comic-range" data-rule="miloPeeCooldown" min="10" max="90" step="5" value="${rules.miloPeeCooldown}" />
            </div>
            <div class="rule-box">
              <div class="rule-label-row"><span>💩 Milo Poop Cooldown</span><span class="rule-val" id="rv_miloPoopCooldown">${rules.miloPoopCooldown}s</span></div>
              <input type="range" class="comic-range" data-rule="miloPoopCooldown" min="15" max="140" step="5" value="${rules.miloPoopCooldown}" />
            </div>
            <div class="rule-box">
              <div class="rule-label-row"><span>🌦️ Default British Weather</span></div>
              <select class="comic-select" id="ruleDefaultWeather">
                <option value="auto" ${rules.defaultWeather === 'auto' ? 'selected' : ''}>🌦️ Auto UK Seasons</option>
                <option value="clear" ${rules.defaultWeather === 'clear' ? 'selected' : ''}>☀️ Always Clear</option>
                <option value="rain" ${rules.defaultWeather === 'rain' ? 'selected' : ''}>🌧️ British Rain</option>
                <option value="snow" ${rules.defaultWeather === 'snow' ? 'selected' : ''}>❄️ Winter Snow</option>
              </select>
            </div>
          </div>

          <div style="margin-top:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
            <label class="comic-switch">
              <input type="checkbox" id="ruleDiscoAlways" ${rules.kitchenDiscoAlwaysOn ? 'checked' : ''} />
              🪩 Keep Kitchen Disco Ball &amp; Lights Always On!
            </label>
          </div>

          <div style="margin-top:14px;">
            <div class="card-sub" style="margin-bottom:6px; color:var(--ink);">🔔 Active Special Visitors in Auto-Rotation:</div>
            <div class="visitor-roster-list">
              ${VISITOR_ORDER.map((vid) => {
                const p = CAT_PROFILES[vid];
                const on = enabledVisitors[vid] !== false;
                return `<label class="visitor-toggle-chip ${on ? '' : 'is-off'}">
                  <span>${esc(p.badgeIcon)} ${esc(p.name)}</span>
                  <input type="checkbox" class="visitor-rot-chk" data-vid="${vid}" ${on ? 'checked' : ''} />
                </label>`;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="comic-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">🚀 Director's Quick Scene Launchpad</h2>
              <p class="card-sub">Preview any live scene in a new tab with your active Studio edits applied!</p>
            </div>
          </div>
          <div class="launchpad-grid">
            ${demoScenes.map((d) => `
              <a class="launch-btn" href="${d.url}" target="_blank" rel="noopener">
                <strong>${d.label}</strong>
                <small>${d.sub}</small>
              </a>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll('input[data-rule]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const key = inp.dataset.rule;
        const val = Number(inp.value);
        const lbl = document.getElementById(`rv_${key}`);
        if (lbl) lbl.textContent = key === 'speechScale' ? `${Math.round(val * 100)}%` : `${val}s`;
      });
      inp.addEventListener('change', () => {
        const key = inp.dataset.rule;
        studioConfig.updateRules({ [key]: Number(inp.value) });
        refreshTopMetrics();
        showToast('🎛️ Household pacing rule saved live!');
      });
    });

    el.querySelector('#ruleDefaultWeather')?.addEventListener('change', (e) => {
      studioConfig.updateRules({ defaultWeather: e.target.value });
      refreshTopMetrics();
      showToast('🌦️ Default British weather updated!');
    });

    el.querySelector('#ruleDiscoAlways')?.addEventListener('change', (e) => {
      studioConfig.updateRules({ kitchenDiscoAlwaysOn: e.target.checked });
      refreshTopMetrics();
      showToast(e.target.checked ? '🪩 Kitchen Disco party mode locked ON!' : '🪩 Kitchen Disco set back to Gavin visits only!');
    });

    el.querySelectorAll('.visitor-rot-chk').forEach((chk) => {
      chk.addEventListener('change', () => {
        const vid = chk.dataset.vid;
        studioConfig.updateRules({ enabledVisitors: { [vid]: chk.checked } });
        chk.closest('.visitor-toggle-chip')?.classList.toggle('is-off', !chk.checked);
        refreshTopMetrics();
        showToast(`🔔 Updated ${CAT_PROFILES[vid].name} in auto-rotation!`);
      });
    });
  }

  // =========================================================================
  // TAB 2: CAST PROFILES & LIVE ANIMATED TURNTABLE
  // =========================================================================
  function selectCastMember(id) {
    ui.selectedCast = id;
    const meta = STUDIO_META.CHARACTER_STUDIO_META[id] || {};
    const prof = CAT_PROFILES[id];
    ui.turntablePosture = meta.postures?.[0] || 'sit';
    ui.turntableMood = prof?.defaultMood || meta.moods?.[0] || 'happy';
    ui.turntableProp = '';
    ui.turntableFacing = 1;
    const sampleDlg = STUDIO_META.DEFAULT_DIALOGUES.find((d) => d.actor === id);
    ui.turntableSpeech = sampleDlg ? sampleDlg.original : `Hi! I'm ${prof?.name || id}!`;
    renderCastTab();
  }

  function renderCastTab() {
    const el = document.getElementById('panel-cast');
    const id = ui.selectedCast;
    const prof = CAT_PROFILES[id];
    const meta = STUDIO_META.CHARACTER_STUDIO_META[id] || {};
    const hasOverride = Boolean(studioConfig.getState().profiles[id]);

    el.innerHTML = `
      <div class="comic-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🐾 All 11 BiddyBoo Cast Members</h2>
            <p class="card-sub">Select anyone to inspect their live animation rig, traits, relationships &amp; customize attributes!</p>
          </div>
          <span class="comic-pill pill-sky">5 Main Crew · 6 Special Visitors</span>
        </div>
        <div class="cast-strip" id="castStrip">
          ${ALL_CAST.map((cid) => {
            const p = CAT_PROFILES[cid];
            const m = STUDIO_META.CHARACTER_STUDIO_META[cid] || {};
            return `<button type="button" class="cast-tile ${cid === id ? 'active' : ''}" data-cid="${cid}">
              <div class="cast-tile-avatar">${renderCharacterSprite(cid, { phase: 0.35 })}</div>
              <span class="cast-tile-name">${esc(p.badgeIcon)} ${esc(p.name)}</span>
              <span class="cast-tile-tag">${esc(m.group || p.species)}</span>
            </button>`;
          }).join('')}
        </div>
      </div>

      <div class="profile-workbench">
        <!-- Left: Live 60fps Animated Pose Turntable -->
        <div class="comic-card">
          <div class="card-header" style="margin-bottom:10px;">
            <h3 class="card-title">🎭 Live Rig Turntable</h3>
            <div style="display:flex; gap:6px;">
              <button type="button" class="cbtn cbtn-sm" id="btnFlipTurn">↔ Flip</button>
              <button type="button" class="cbtn cbtn-gold cbtn-sm" id="btnCastVoice">🔊 Voice</button>
            </div>
          </div>

          <div class="turntable-stage">
            <div class="turntable-bubble" id="turntableBubble">${esc(ui.turntableSpeech)}</div>
            <div class="turntable-svg-wrap" id="turntableSvgWrap" style="transform:scale(${(prof.scale || 1).toFixed(2)});">
              ${renderCharacterSprite(id, {
                posture: ui.turntablePosture,
                mood: ui.turntableMood,
                prop: ui.turntableProp,
                facing: ui.turntableFacing,
                phase: ui.animPhase,
              })}
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label for="turnPostureSel">Posture / Pose (${(meta.postures || []).length})</label>
              <select class="comic-select" id="turnPostureSel">
                ${(meta.postures || ['sit']).map((po) => `<option value="${po}" ${po === ui.turntablePosture ? 'selected' : ''}>${po}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="turnMoodSel">Facial Mood</label>
              <select class="comic-select" id="turnMoodSel">
                ${(meta.moods || ['happy']).map((mo) => `<option value="${mo}" ${mo === ui.turntableMood ? 'selected' : ''}>${mo}</option>`).join('')}
              </select>
            </div>
          </div>

          ${(meta.props && meta.props.length) ? `
            <div class="field" style="margin-top:9px;">
              <label for="turnPropSel">Held Prop Preview</label>
              <select class="comic-select" id="turnPropSel">
                ${meta.props.map((pr) => `<option value="${pr}" ${pr === ui.turntableProp ? 'selected' : ''}>${pr || '(none)'}</option>`).join('')}
              </select>
            </div>
          ` : ''}

          <div class="field" style="margin-top:9px;">
            <label for="turnSpeechInp">Live Bubble Preview Text</label>
            <input type="text" class="comic-input" id="turnSpeechInp" value="${esc(ui.turntableSpeech)}" />
          </div>
        </div>

        <!-- Right: Editable Character Profile, Scale, Bio, Palette & Relationships -->
        <div class="comic-card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${esc(prof.badgeIcon)} ${esc(prof.name)} — Profile &amp; Attributes</h3>
              <p class="card-sub">${esc(meta.ageRole || prof.title)}</p>
            </div>
            <div style="display:flex; gap:8px;">
              ${hasOverride ? `<button type="button" class="cbtn cbtn-coral cbtn-sm" id="btnResetProfile">↺ Reset Defaults</button>` : ''}
              <button type="button" class="cbtn cbtn-mint cbtn-sm" id="btnJumpActions">🎬 View Actions</button>
              <button type="button" class="cbtn cbtn-teal cbtn-sm" id="btnJumpConvos">💬 View Lines</button>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label for="profName">Display Name</label>
              <input type="text" class="comic-input" id="profName" value="${esc(prof.name)}" />
            </div>
            <div class="field">
              <label for="profBadge">Badge Emoji / Icon</label>
              <input type="text" class="comic-input" id="profBadge" value="${esc(prof.badgeIcon || '')}" maxlength="6" />
            </div>
            <div class="field">
              <label for="profTitle">Role / Title</label>
              <input type="text" class="comic-input" id="profTitle" value="${esc(prof.title || '')}" />
            </div>
            <div class="field">
              <label for="profDefaultMood">Default Mood</label>
              <select class="comic-select" id="profDefaultMood">
                ${(meta.moods || ['happy']).map((mo) => `<option value="${mo}" ${mo === prof.defaultMood ? 'selected' : ''}>${mo}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="rule-box" style="margin-top:11px;">
            <div class="rule-label-row">
              <span>📏 Live House Character Scale</span>
              <span class="rule-val" id="profScaleVal">${Number(prof.scale || 1).toFixed(2)}×</span>
            </div>
            <input type="range" class="comic-range" id="profScale" min="0.65" max="1.35" step="0.02" value="${Number(prof.scale || 1).toFixed(2)}" />
          </div>

          <div class="field" style="margin-top:11px;">
            <label for="profSummary">Personality &amp; Character Bio</label>
            <textarea class="comic-textarea" id="profSummary">${esc(prof.personality?.summary || '')}</textarea>
          </div>

          ${(meta.editablePalette && meta.editablePalette.length && prof.palette) ? `
            <div style="margin-top:12px;">
              <label style="font-size:12.5px; font-weight:900; color:var(--ink-soft);">🎨 Live Coat / Outfit Palette Customizer (updates live SVG!)</label>
              <div class="palette-swatches">
                ${meta.editablePalette.filter((k) => prof.palette[k]).map((k) => `
                  <label class="swatch-chip">
                    <input type="color" class="palette-picker" data-pkey="${k}" value="${esc(prof.palette[k])}" />
                    <span>${esc(k)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div style="margin-top:14px;">
            <label style="font-size:12.5px; font-weight:900; color:var(--ink-soft);">🤝 Household Relationships &amp; Rules</label>
            <div class="rel-pills">
              ${(meta.relationships || []).map((r) => `<span class="rel-pill">${esc(r)}</span>`).join('')}
            </div>
          </div>

          <div style="margin-top:16px; display:flex; justify-content:flex-end; gap:10px;">
            <button type="button" class="cbtn cbtn-gold" id="btnSaveProfile">💾 Save Profile Live</button>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll('.cast-tile').forEach((btn) => {
      btn.addEventListener('click', () => selectCastMember(btn.dataset.cid));
    });

    el.querySelector('#turnPostureSel')?.addEventListener('change', (e) => {
      ui.turntablePosture = e.target.value;
      updateLiveTurntableSvg();
    });
    el.querySelector('#turnMoodSel')?.addEventListener('change', (e) => {
      ui.turntableMood = e.target.value;
      updateLiveTurntableSvg();
    });
    el.querySelector('#turnPropSel')?.addEventListener('change', (e) => {
      ui.turntableProp = e.target.value;
      updateLiveTurntableSvg();
    });
    el.querySelector('#turnSpeechInp')?.addEventListener('input', (e) => {
      ui.turntableSpeech = e.target.value;
      const b = document.getElementById('turntableBubble');
      if (b) {
        b.textContent = ui.turntableSpeech;
        b.hidden = !ui.turntableSpeech.trim();
      }
    });
    el.querySelector('#btnFlipTurn')?.addEventListener('click', () => {
      ui.turntableFacing = -ui.turntableFacing;
      updateLiveTurntableSvg();
    });
    el.querySelector('#btnCastVoice')?.addEventListener('click', () => {
      soundFx.enabled = true;
      const sfxMap = { rani: 'rani_meow', raja: 'raja_chirp', billie: 'billie_purr', milo: 'milo_happy', kandy: 'portal_open', max: 'jp_chime', suky: 'tidy_sparkle', lacy: 'high_five', gavin: 'disco_bar', maggie: 'coffee_brew', hope: 'card_rip' };
      studioConfig.playSfxById(sfxMap[id] || 'portal_open', soundFx);
    });

    const scaleInp = el.querySelector('#profScale');
    scaleInp?.addEventListener('input', () => {
      const v = Number(scaleInp.value);
      const lbl = document.getElementById('profScaleVal');
      if (lbl) lbl.textContent = `${v.toFixed(2)}×`;
      const wrap = document.getElementById('turntableSvgWrap');
      if (wrap) wrap.style.transform = `scale(${v.toFixed(2)})`;
    });

    el.querySelectorAll('.palette-picker').forEach((pk) => {
      pk.addEventListener('input', () => {
        studioConfig.updateProfile(id, { palette: { [pk.dataset.pkey]: pk.value } });
        updateLiveTurntableSvg();
        refreshTopMetrics();
      });
    });

    el.querySelector('#btnSaveProfile')?.addEventListener('click', () => {
      studioConfig.updateProfile(id, {
        name: el.querySelector('#profName').value.trim(),
        badgeIcon: el.querySelector('#profBadge').value.trim(),
        title: el.querySelector('#profTitle').value.trim(),
        defaultMood: el.querySelector('#profDefaultMood').value,
        scale: Number(el.querySelector('#profScale').value),
        summary: el.querySelector('#profSummary').value.trim(),
      });
      renderCastTab();
      showToast(`✨ Saved ${CAT_PROFILES[id].name}'s profile live!`);
    });

    el.querySelector('#btnResetProfile')?.addEventListener('click', () => {
      studioConfig.resetProfile(id);
      renderCastTab();
      showToast(`↺ Restored ${CAT_PROFILES[id].name} to factory defaults!`);
    });

    el.querySelector('#btnJumpActions')?.addEventListener('click', () => {
      ui.actActor = id;
      const firstAct = studioConfig.getAllActions(id)[0];
      if (firstAct) ui.selectedActionId = firstAct.id;
      switchTab('actions');
    });

    el.querySelector('#btnJumpConvos')?.addEventListener('click', () => {
      ui.convActor = id;
      switchTab('conversations');
    });
  }

  function updateLiveTurntableSvg() {
    const wrap = document.getElementById('turntableSvgWrap');
    if (wrap && ui.activeTab === 'cast') {
      wrap.innerHTML = renderCharacterSprite(ui.selectedCast, {
        posture: ui.turntablePosture,
        mood: ui.turntableMood,
        prop: ui.turntableProp,
        facing: ui.turntableFacing,
        phase: ui.animPhase,
      });
    }
  }

  // =========================================================================
  // TAB 3: CONVERSATION & DIALOGUE SCRIPT EDITOR
  // =========================================================================
  function renderConversationsTab() {
    const el = document.getElementById('panel-conversations');
    const all = studioConfig.getAllDialogues();
    const q = ui.convSearch.trim().toLowerCase();
    const filtered = all.filter((d) => {
      if (ui.convActor !== 'all' && d.actor !== ui.convActor) return false;
      if (ui.convEditedOnly && !d.edited) return false;
      if (q) {
        const hay = `${d.actor} ${d.category} ${d.context} ${d.original} ${(d.variants || []).join(' ')} ${d.reply || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    el.innerHTML = `
      <div class="comic-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">💬 Live Conversation &amp; Speech Bubble Editor</h2>
            <p class="card-sub">Edit any line below (or add rotating random variants!) — the live house immediately speaks your edited dialogue!</p>
          </div>
          <button type="button" class="cbtn cbtn-mint" id="btnAddCustomDlg">+ Add New Conversation Line</button>
        </div>

        <div class="filter-bar">
          <div class="char-filter-pills">
            <button type="button" class="fpill ${ui.convActor === 'all' ? 'active' : ''}" data-cfilter="all">All (${all.length})</button>
            ${ALL_CAST.map((cid) => {
              const p = CAT_PROFILES[cid];
              return `<button type="button" class="fpill ${ui.convActor === cid ? 'active' : ''}" data-cfilter="${cid}">${esc(p.badgeIcon)} ${esc(p.name)}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="filter-bar" style="margin-top:10px;">
          <input type="search" class="comic-input" id="convSearchInp" style="max-width:340px;" placeholder="🔍 Search dialogue, context, emoji..." value="${esc(ui.convSearch)}" />
          <label class="comic-switch">
            <input type="checkbox" id="convEditedChk" ${ui.convEditedOnly ? 'checked' : ''} />
            Show Edited / Custom Only
          </label>
          <span class="comic-pill pill-cream" style="margin-left:auto;">Showing ${filtered.length} of ${all.length}</span>
        </div>
      </div>

      <div class="dialogue-list" id="dialogueList">
        ${filtered.length === 0 ? `<div class="comic-card">No dialogue lines match your filter!</div>` : filtered.map((d) => {
          const p = CAT_PROFILES[d.actor] || { name: d.actor, badgeIcon: '🐾' };
          return `
            <article class="dlg-card ${d.edited ? 'is-edited' : ''} ${d.muted ? 'is-muted' : ''}" data-dlgid="${esc(d.id)}">
              <div class="dlg-top">
                <div class="dlg-meta">
                  <span class="comic-pill pill-gold" style="padding:3px 9px; font-size:12px;">${esc(p.badgeIcon)} ${esc(p.name)}</span>
                  <span class="comic-pill pill-sky" style="padding:3px 9px; font-size:11.5px;">${esc(d.category)}</span>
                  ${d.isCustom ? `<span class="mini-tag custom">Custom</span>` : (d.edited ? `<span class="mini-tag custom">Edited</span>` : '')}
                </div>
                ${d.sfx ? `<button type="button" class="cbtn cbtn-sm btn-play-dlgsfx" data-sfx="${esc(d.sfx)}" title="Play sound FX">🔊</button>` : ''}
              </div>
              <div class="dlg-context">${esc(d.context)}</div>
              <div class="dlg-bubble-preview">${d.muted ? '<em>🔇 Muted in live house</em>' : esc(d.variants[0] || d.original)}</div>

              <div class="dlg-variants">
                ${d.variants.map((v, idx) => `
                  <div class="dlg-variant-row">
                    <input type="text" class="comic-input dlg-var-input" data-idx="${idx}" value="${esc(v)}" placeholder="Speech bubble text..." />
                    ${d.variants.length > 1 ? `<button type="button" class="cbtn cbtn-coral cbtn-sm btn-rm-var" data-idx="${idx}" title="Remove variant">&times;</button>` : ''}
                  </div>
                `).join('')}
              </div>

              ${d.reply ? `<div class="dlg-reply-box">↪ ${esc(d.reply)}</div>` : ''}

              <div class="dlg-actions-row">
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="cbtn cbtn-gold cbtn-sm btn-save-dlg">💾 Save</button>
                  <button type="button" class="cbtn cbtn-cream cbtn-sm btn-add-var">+ Variant</button>
                  <label class="comic-switch" style="margin-left:4px;">
                    <input type="checkbox" class="dlg-mute-chk" ${d.muted ? 'checked' : ''} /> 🔇 Mute
                  </label>
                </div>
                ${d.isCustom
                  ? `<button type="button" class="cbtn cbtn-coral cbtn-sm btn-del-dlg">🗑️ Delete</button>`
                  : (d.edited ? `<button type="button" class="cbtn cbtn-cream cbtn-sm btn-reset-dlg">↺ Reset</button>` : '')}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    el.querySelectorAll('.fpill').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.convActor = btn.dataset.cfilter;
        renderConversationsTab();
      });
    });

    el.querySelector('#convSearchInp')?.addEventListener('input', (e) => {
      ui.convSearch = e.target.value;
      renderConversationsTab();
      const inp = document.getElementById('convSearchInp');
      if (inp) { inp.focus(); inp.selectionStart = inp.selectionEnd = inp.value.length; }
    });

    el.querySelector('#convEditedChk')?.addEventListener('change', (e) => {
      ui.convEditedOnly = e.target.checked;
      renderConversationsTab();
    });

    el.querySelector('#btnAddCustomDlg')?.addEventListener('click', () => openNewDialogueModal());

    el.querySelectorAll('.dlg-card').forEach((card) => {
      const dlgId = card.dataset.dlgid;
      const collectVariants = () => Array.from(card.querySelectorAll('.dlg-var-input')).map((i) => i.value.trim()).filter(Boolean);
      const isMuted = () => Boolean(card.querySelector('.dlg-mute-chk')?.checked);

      card.querySelector('.btn-play-dlgsfx')?.addEventListener('click', (e) => {
        soundFx.enabled = true;
        studioConfig.playSfxById(e.currentTarget.dataset.sfx, soundFx);
      });

      card.querySelectorAll('.dlg-var-input').forEach((inp, idx) => {
        if (idx === 0) {
          inp.addEventListener('input', () => {
            const prev = card.querySelector('.dlg-bubble-preview');
            if (prev && !isMuted()) prev.textContent = inp.value || '(empty)';
          });
        }
      });

      card.querySelector('.btn-save-dlg')?.addEventListener('click', () => {
        const vars = collectVariants();
        if (!vars.length) { showToast('Enter at least one speech line!', true); return; }
        studioConfig.saveDialogueOverride(dlgId, vars, isMuted());
        renderConversationsTab();
        showToast('💬 Conversation line saved live!');
      });

      card.querySelector('.dlg-mute-chk')?.addEventListener('change', () => {
        const vars = collectVariants();
        studioConfig.saveDialogueOverride(dlgId, vars.length ? vars : ['...'], isMuted());
        renderConversationsTab();
        showToast(isMuted() ? '🔇 Dialogue line muted' : '🔊 Dialogue line unmuted');
      });

      card.querySelector('.btn-add-var')?.addEventListener('click', () => {
        const vars = collectVariants();
        vars.push('');
        const wrap = card.querySelector('.dlg-variants');
        const row = document.createElement('div');
        row.className = 'dlg-variant-row';
        row.innerHTML = `<input type="text" class="comic-input dlg-var-input" placeholder="New rotating variant line..." />
          <button type="button" class="cbtn cbtn-coral cbtn-sm btn-rm-var">&times;</button>`;
        row.querySelector('.btn-rm-var').addEventListener('click', () => row.remove());
        wrap.appendChild(row);
        row.querySelector('input').focus();
      });

      card.querySelectorAll('.btn-rm-var').forEach((rmBtn) => {
        rmBtn.addEventListener('click', () => {
          rmBtn.closest('.dlg-variant-row')?.remove();
        });
      });

      card.querySelector('.btn-reset-dlg')?.addEventListener('click', () => {
        studioConfig.resetDialogue(dlgId);
        renderConversationsTab();
        showToast('↺ Restored original cartoon dialogue!');
      });

      card.querySelector('.btn-del-dlg')?.addEventListener('click', () => {
        studioConfig.deleteCustomDialogue(dlgId);
        renderConversationsTab();
        showToast('🗑️ Deleted custom conversation line!');
      });
    });
  }

  function openNewDialogueModal() {
    openModal('💬 Add New Conversation Line', `
      <div class="form-grid-2">
        <div class="field">
          <label for="ndActor">Character</label>
          <select class="comic-select" id="ndActor">
            ${ALL_CAST.map((cid) => `<option value="${cid}" ${ui.convActor === cid ? 'selected' : ''}>${esc(CAT_PROFILES[cid].badgeIcon)} ${esc(CAT_PROFILES[cid].name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="ndCategory">Topic / Category</label>
          <input type="text" class="comic-input" id="ndCategory" value="Custom Banter" />
        </div>
      </div>
      <div class="field">
        <label for="ndContext">Trigger / Scene Notes</label>
        <input type="text" class="comic-input" id="ndContext" placeholder="e.g. Chatting about weekend plans" />
      </div>
      <div class="field">
        <label for="ndLine">Speech Bubble Text (separate multiple rotating variants with |)</label>
        <input type="text" class="comic-input" id="ndLine" placeholder="e.g. Fancy a cuppa?! ☕ | Kettle's boiling! ☕" />
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label for="ndReply">Partner Reply / Reaction Note</label>
          <input type="text" class="comic-input" id="ndReply" placeholder="e.g. Kandy laughs!" />
        </div>
        <div class="field">
          <label for="ndSfx">Sound Effect</label>
          <select class="comic-select" id="ndSfx">
            <option value="">(None)</option>
            ${STUDIO_META.SFX_CATALOG.map((s) => `<option value="${s.id}">${s.icon} ${esc(s.label)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:6px;">
        <button type="button" class="cbtn cbtn-cream" id="btnCancelNd">Cancel</button>
        <button type="button" class="cbtn cbtn-mint" id="btnCreateNd">✨ Create Conversation Line</button>
      </div>
    `, (body) => {
      body.querySelector('#btnCancelNd').addEventListener('click', closeModal);
      body.querySelector('#btnCreateNd').addEventListener('click', () => {
        const line = body.querySelector('#ndLine').value.trim();
        if (!line) { showToast('Please enter speech bubble text!', true); return; }
        const variants = line.split('|').map((s) => s.trim()).filter(Boolean);
        studioConfig.addCustomDialogue({
          actor: body.querySelector('#ndActor').value,
          category: body.querySelector('#ndCategory').value.trim(),
          context: body.querySelector('#ndContext').value.trim(),
          original: variants[0],
          variants,
          reply: body.querySelector('#ndReply').value.trim(),
          sfx: body.querySelector('#ndSfx').value,
        });
        closeModal();
        renderConversationsTab();
        showToast('💬 Added new conversation line!');
      });
    });
  }

  // =========================================================================
  // TAB 4: ACTION STUDIO (INSPECT · EDIT · CREATE · DUPLICATE · DELETE · PREVIEW)
  // =========================================================================
  function renderActionsTab() {
    const el = document.getElementById('panel-actions');
    const acts = studioConfig.getAllActions(ui.actActor);
    let selected = acts.find((a) => a.id === ui.selectedActionId) || acts[0] || null;
    if (selected) ui.selectedActionId = selected.id;

    el.innerHTML = `
      <div class="comic-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🎬 Action Studio — Inspect, Edit, Create &amp; Delete Actions</h2>
            <p class="card-sub">Preview every built-in action, tune frequency weights, disable actions, or invent brand-new custom cartoon actions that run LIVE in the house!</p>
          </div>
          <button type="button" class="cbtn cbtn-mint" id="btnCreateNewAction">+ Create New Action</button>
        </div>

        <div class="char-filter-pills">
          <button type="button" class="fpill ${ui.actActor === 'all' ? 'active' : ''}" data-afilter="all">All Cast (${studioConfig.getAllActions('all').length})</button>
          ${ALL_CAST.map((cid) => {
            const p = CAT_PROFILES[cid];
            return `<button type="button" class="fpill ${ui.actActor === cid ? 'active' : ''}" data-afilter="${cid}">${esc(p.badgeIcon)} ${esc(p.name)}</button>`;
          }).join('')}
        </div>
      </div>

      <div class="action-workbench">
        <div class="action-list" id="actionList">
          ${acts.map((a) => {
            const p = CAT_PROFILES[a.actor] || { name: a.actor, badgeIcon: '🐾' };
            return `
              <div class="action-row-card ${selected && selected.id === a.id ? 'selected' : ''} ${a.enabled ? '' : 'is-disabled'}" data-actid="${esc(a.id)}">
                <div class="act-head">
                  <div class="act-name-wrap">
                    <span class="comic-pill pill-gold" style="padding:2px 9px; font-size:12px;">${esc(p.badgeIcon)} ${esc(p.name)}</span>
                    <span class="act-name">${esc(a.name)}</span>
                  </div>
                  <div class="act-badges">
                    ${a.isCustom ? `<span class="mini-tag custom">✨ Custom</span>` : (a.visitorScene ? `<span class="mini-tag visitor">Visit Scene</span>` : `<span class="mini-tag">Built-in</span>`)}
                    <span class="mini-tag">Pose: ${esc(a.posture)}</span>
                    <span class="mini-tag">⏱ ${a.duration}s</span>
                    ${!a.visitorScene ? `<span class="mini-tag">🎲 Wt ${a.weight}</span>` : ''}
                  </div>
                </div>

                <div class="dlg-context">💬 "${esc(a.speech)}" · 📍 ${esc(a.spotId)}</div>

                <div class="act-quick-controls">
                  ${!a.visitorScene ? `
                    <label class="comic-switch">
                      <input type="checkbox" class="act-toggle-chk" data-actid="${esc(a.id)}" ${a.enabled ? 'checked' : ''} />
                      ${a.enabled ? 'Enabled' : 'Disabled'}
                    </label>
                  ` : ''}
                  <button type="button" class="cbtn cbtn-sm btn-act-edit" data-actid="${esc(a.id)}">✏️ Edit</button>
                  <button type="button" class="cbtn cbtn-teal cbtn-sm btn-act-test" data-actid="${esc(a.id)}">▶ Test Live</button>
                  <button type="button" class="cbtn cbtn-cream cbtn-sm btn-act-dup" data-actid="${esc(a.id)}">📋 Duplicate</button>
                  ${a.isCustom
                    ? `<button type="button" class="cbtn cbtn-coral cbtn-sm btn-act-del" data-actid="${esc(a.id)}">🗑️ Delete</button>`
                    : (a.edited ? `<button type="button" class="cbtn cbtn-cream cbtn-sm btn-act-reset" data-actid="${esc(a.id)}">↺ Reset</button>` : '')}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <aside class="comic-card act-preview-sticky" id="actionPreviewBox">
          ${selected ? renderActionPreviewHtml(selected) : '<p>Select an action to preview it live!</p>'}
        </aside>
      </div>
    `;

    el.querySelectorAll('.fpill').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.actActor = btn.dataset.afilter;
        renderActionsTab();
      });
    });

    el.querySelector('#btnCreateNewAction')?.addEventListener('click', () => openActionEditorModal(null));

    el.querySelectorAll('.action-row-card').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button, input, label')) return;
        ui.selectedActionId = row.dataset.actid;
        renderActionsTab();
      });
    });

    el.querySelectorAll('.act-toggle-chk').forEach((chk) => {
      chk.addEventListener('change', () => {
        const act = studioConfig.getActionById(chk.dataset.actid);
        if (!act) return;
        if (act.isCustom) studioConfig.updateCustomAction(act.id, { enabled: chk.checked });
        else studioConfig.updateBuiltinAction(act.id, { enabled: chk.checked });
        renderActionsTab();
        showToast(chk.checked ? `✅ Enabled "${act.name}"` : `⏸️ Disabled "${act.name}"`);
      });
    });

    el.querySelectorAll('.btn-act-edit').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = studioConfig.getActionById(btn.dataset.actid);
        if (act) openActionEditorModal(act);
      });
    });

    el.querySelectorAll('.btn-act-test').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.open(`./index.html?testAction=${encodeURIComponent(btn.dataset.actid)}`, '_blank', 'noopener');
      });
    });

    el.querySelectorAll('.btn-act-dup').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = studioConfig.getActionById(btn.dataset.actid);
        if (!act) return;
        const copy = Object.assign({}, act, { name: `${act.name} (Copy)` });
        delete copy.id;
        const res = studioConfig.createCustomAction(copy);
        if (res.item) ui.selectedActionId = res.item.id;
        renderActionsTab();
        showToast(`📋 Duplicated into custom action "${copy.name}"!`);
      });
    });

    el.querySelectorAll('.btn-act-del').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = studioConfig.getActionById(btn.dataset.actid);
        studioConfig.deleteCustomAction(btn.dataset.actid);
        renderActionsTab();
        showToast(`🗑️ Deleted custom action "${act?.name || ''}"`);
      });
    });

    el.querySelectorAll('.btn-act-reset').forEach((btn) => {
      btn.addEventListener('click', () => {
        studioConfig.resetBuiltinAction(btn.dataset.actid);
        renderActionsTab();
        showToast('↺ Restored built-in action defaults!');
      });
    });

    bindActionPreviewButtons(selected);
  }

  function renderActionPreviewHtml(act) {
    const p = CAT_PROFILES[act.actor] || { name: act.actor, badgeIcon: '🐾' };
    const firstLine = String(act.speech || '').split('|')[0].trim();
    return `
      <div class="card-header" style="margin-bottom:10px;">
        <h3 class="card-title">👁️ Action Preview</h3>
        <span class="comic-pill pill-gold" style="padding:2px 9px; font-size:12px;">${esc(p.badgeIcon)} ${esc(p.name)}</span>
      </div>
      <div class="turntable-stage" style="height:265px;">
        ${firstLine ? `<div class="turntable-bubble">${esc(firstLine)}</div>` : ''}
        <div class="turntable-svg-wrap" id="actPreviewSvgWrap">
          ${renderCharacterSprite(act.actor, { posture: act.posture, mood: act.mood, prop: act.prop, phase: ui.animPhase })}
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px; font-size:13px; font-weight:800;">
        <div><strong>${esc(act.name)}</strong></div>
        <div style="color:var(--ink-soft);">📍 Spot: <code>${esc(act.spotId)}</code> · Pose: <code>${esc(act.posture)}</code> · Mood: <code>${esc(act.mood)}</code></div>
        <div style="color:var(--ink-soft);">🏷️ Pill Status: ${esc(act.status)}</div>
      </div>
      <div style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;">
        ${act.sfx ? `<button type="button" class="cbtn cbtn-gold cbtn-sm" id="btnPrevActSfx">🔊 Play SFX</button>` : ''}
        <a href="./index.html?testAction=${encodeURIComponent(act.id)}" target="_blank" rel="noopener" class="cbtn cbtn-teal cbtn-sm" style="flex:1;">▶ Test Live in House!</a>
      </div>
    `;
  }

  function bindActionPreviewButtons(act) {
    if (!act) return;
    document.getElementById('btnPrevActSfx')?.addEventListener('click', () => {
      soundFx.enabled = true;
      studioConfig.playSfxById(act.sfx, soundFx);
    });
  }

  function openActionEditorModal(existingAct) {
    const isNew = !existingAct;
    const isCustom = isNew || existingAct.isCustom;
    const defaultActor = existingAct ? existingAct.actor : (ui.actActor !== 'all' ? ui.actActor : 'milo');
    const draft = existingAct ? Object.assign({}, existingAct) : {
      actor: defaultActor,
      name: 'New Cartoon Action',
      spotId: defaultActor === 'kandy' ? 'living_center' : 'sunny_floor_center',
      posture: (STUDIO_META.CHARACTER_STUDIO_META[defaultActor]?.postures || ['sit'])[0],
      mood: (STUDIO_META.CHARACTER_STUDIO_META[defaultActor]?.moods || ['happy'])[0],
      prop: '',
      speech: 'Woohoo!! ✨',
      status: 'Doing a brand-new cartoon action!',
      sfx: 'portal_open',
      particle: 'confetti',
      burst: 'YAY! ✨',
      duration: 5.5,
      weight: 20,
      enabled: true,
    };

    const renderModalInner = () => {
      const meta = STUDIO_META.CHARACTER_STUDIO_META[draft.actor] || STUDIO_META.CHARACTER_STUDIO_META.milo;
      const spots = getAllSpotOptions(draft.actor);
      if (!meta.postures.includes(draft.posture)) draft.posture = meta.postures[0];
      if (!meta.moods.includes(draft.mood)) draft.mood = meta.moods[0];

      return `
        <div class="turntable-stage" style="height:195px; margin-bottom:2px;">
          <div class="turntable-bubble" id="modActBubble">${esc(String(draft.speech || '').split('|')[0])}</div>
          <div class="turntable-svg-wrap" id="modActSvg" style="width:165px; height:155px;">
            ${renderCharacterSprite(draft.actor, { posture: draft.posture, mood: draft.mood, prop: draft.prop, phase: 0.4 })}
          </div>
        </div>

        <div class="form-grid-2">
          <div class="field">
            <label for="eaActor">Character ${!isCustom ? '(built-in)' : ''}</label>
            <select class="comic-select" id="eaActor" ${!isCustom ? 'disabled' : ''}>
              ${(isCustom ? CAST_ORDER : ALL_CAST).map((cid) => `<option value="${cid}" ${cid === draft.actor ? 'selected' : ''}>${esc(CAT_PROFILES[cid].badgeIcon)} ${esc(CAT_PROFILES[cid].name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="eaName">Action Name</label>
            <input type="text" class="comic-input" id="eaName" value="${esc(draft.name)}" ${!isCustom ? 'disabled' : ''} />
          </div>
        </div>

        ${isCustom ? `
          <div class="form-grid-2">
            <div class="field">
              <label for="eaSpot">Target House Spot</label>
              <select class="comic-select" id="eaSpot">
                ${spots.map((sp) => `<option value="${sp.id}" ${sp.id === draft.spotId ? 'selected' : ''}>${esc(sp.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="eaPosture">Animation Posture</label>
              <select class="comic-select" id="eaPosture">
                ${meta.postures.map((po) => `<option value="${po}" ${po === draft.posture ? 'selected' : ''}>${po}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="eaMood">Facial Mood</label>
              <select class="comic-select" id="eaMood">
                ${meta.moods.map((mo) => `<option value="${mo}" ${mo === draft.mood ? 'selected' : ''}>${mo}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="eaProp">Held Prop (Kandy)</label>
              <select class="comic-select" id="eaProp" ${!(meta.props && meta.props.length) ? 'disabled' : ''}>
                ${(meta.props && meta.props.length ? meta.props : ['']).map((pr) => `<option value="${pr}" ${pr === draft.prop ? 'selected' : ''}>${pr || '(none)'}</option>`).join('')}
              </select>
            </div>
          </div>
        ` : ''}

        <div class="field">
          <label for="eaSpeech">Speech Bubble Line(s) — use <code>|</code> for random variants!</label>
          <input type="text" class="comic-input" id="eaSpeech" value="${esc(draft.speech)}" />
        </div>
        <div class="field">
          <label for="eaStatus">Top Pill Live Status Text</label>
          <input type="text" class="comic-input" id="eaStatus" value="${esc(draft.status)}" />
        </div>

        <div class="form-grid-2">
          <div class="rule-box">
            <div class="rule-label-row"><span>⏱️ Duration</span><span class="rule-val" id="eaDurVal">${draft.duration}s</span></div>
            <input type="range" class="comic-range" id="eaDur" min="2" max="20" step="0.5" value="${draft.duration}" />
          </div>
          <div class="rule-box">
            <div class="rule-label-row"><span>🎲 Frequency Weight</span><span class="rule-val" id="eaWtVal">${draft.weight}</span></div>
            <input type="range" class="comic-range" id="eaWt" min="1" max="50" step="1" value="${draft.weight}" />
          </div>
        </div>

        ${isCustom ? `
          <div class="form-grid-2">
            <div class="field">
              <label for="eaSfx">Sound FX</label>
              <div style="display:flex; gap:6px;">
                <select class="comic-select" id="eaSfx">
                  <option value="">(None)</option>
                  ${STUDIO_META.SFX_CATALOG.map((s) => `<option value="${s.id}" ${s.id === draft.sfx ? 'selected' : ''}>${s.icon} ${esc(s.label)}</option>`).join('')}
                </select>
                <button type="button" class="cbtn cbtn-gold cbtn-sm" id="btnAuditActSfx">🔊</button>
              </div>
            </div>
            <div class="field">
              <label for="eaParticle">Particle FX</label>
              <select class="comic-select" id="eaParticle">
                ${['none', 'heart', 'confetti', 'note', 'bubble', 'steam', 'stink', 'smoke', 'dust'].map((pt) => `<option value="${pt}" ${pt === (draft.particle || 'none') ? 'selected' : ''}>${pt}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="field">
            <label for="eaBurst">Optional Comic Pop-Out Burst (e.g. "PARTY! ✨")</label>
            <input type="text" class="comic-input" id="eaBurst" value="${esc(draft.burst || '')}" placeholder="Leave blank for no burst" />
          </div>
        ` : ''}

        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:4px;">
          <button type="button" class="cbtn cbtn-cream" id="btnCancelAct">Cancel</button>
          <button type="button" class="cbtn cbtn-mint" id="btnSaveAct">${isNew ? '✨ Create Action Live!' : '💾 Save Action Changes'}</button>
        </div>
      `;
    };

    const mountModal = (body) => {
      body.innerHTML = renderModalInner();
      const refreshMiniPreview = () => {
        const svgEl = body.querySelector('#modActSvg');
        const bubEl = body.querySelector('#modActBubble');
        if (svgEl) svgEl.innerHTML = renderCharacterSprite(draft.actor, { posture: draft.posture, mood: draft.mood, prop: draft.prop, phase: 0.45 });
        if (bubEl) bubEl.textContent = String(draft.speech || '').split('|')[0];
      };

      body.querySelector('#eaActor')?.addEventListener('change', (e) => {
        draft.actor = e.target.value;
        mountModal(body);
      });
      body.querySelector('#eaName')?.addEventListener('input', (e) => { draft.name = e.target.value; });
      body.querySelector('#eaSpot')?.addEventListener('change', (e) => { draft.spotId = e.target.value; });
      body.querySelector('#eaPosture')?.addEventListener('change', (e) => { draft.posture = e.target.value; refreshMiniPreview(); });
      body.querySelector('#eaMood')?.addEventListener('change', (e) => { draft.mood = e.target.value; refreshMiniPreview(); });
      body.querySelector('#eaProp')?.addEventListener('change', (e) => { draft.prop = e.target.value; refreshMiniPreview(); });
      body.querySelector('#eaSpeech')?.addEventListener('input', (e) => { draft.speech = e.target.value; refreshMiniPreview(); });
      body.querySelector('#eaStatus')?.addEventListener('input', (e) => { draft.status = e.target.value; });
      body.querySelector('#eaSfx')?.addEventListener('change', (e) => { draft.sfx = e.target.value; });
      body.querySelector('#eaParticle')?.addEventListener('change', (e) => { draft.particle = e.target.value; });
      body.querySelector('#eaBurst')?.addEventListener('input', (e) => { draft.burst = e.target.value; });
      body.querySelector('#eaDur')?.addEventListener('input', (e) => {
        draft.duration = Number(e.target.value);
        body.querySelector('#eaDurVal').textContent = `${draft.duration}s`;
      });
      body.querySelector('#eaWt')?.addEventListener('input', (e) => {
        draft.weight = Number(e.target.value);
        body.querySelector('#eaWtVal').textContent = String(draft.weight);
      });
      body.querySelector('#btnAuditActSfx')?.addEventListener('click', () => {
        soundFx.enabled = true;
        studioConfig.playSfxById(draft.sfx, soundFx);
      });
      body.querySelector('#btnCancelAct')?.addEventListener('click', closeModal);
      body.querySelector('#btnSaveAct')?.addEventListener('click', () => {
        if (isNew) {
          const res = studioConfig.createCustomAction(draft);
          if (res.item) ui.selectedActionId = res.item.id;
          showToast(`✨ Created custom action "${draft.name}"!`);
        } else if (isCustom) {
          studioConfig.updateCustomAction(existingAct.id, draft);
          showToast(`💾 Updated custom action "${draft.name}"!`);
        } else {
          studioConfig.updateBuiltinAction(existingAct.id, {
            speech: draft.speech,
            status: draft.status,
            duration: draft.duration,
            weight: draft.weight,
          });
          showToast(`💾 Updated built-in action "${existingAct.name}"!`);
        }
        closeModal();
        renderActionsTab();
      });
    };

    openModal(isNew ? '🎬 Create New Cartoon Action' : `✏️ Edit Action — ${existingAct.name}`, '', mountModal);
  }

  // =========================================================================
  // TAB 5: BACKGROUNDS & ATMOSPHERE STUDIO
  // =========================================================================
  function renderBackgroundsTab() {
    const el = document.getElementById('panel-backgrounds');
    const bg = studioConfig.getActiveBackgrounds();

    el.innerHTML = `
      <div class="comic-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🎨 Live Stage &amp; Backdrop Preview</h2>
            <p class="card-sub">Switch outdoor worlds, upload your own artwork, or grade indoor lighting — your master house PNG is always kept safely intact!</p>
          </div>
          <a href="./index.html" target="_blank" rel="noopener" class="cbtn cbtn-teal cbtn-sm">🏠 View Fullscreen Live</a>
        </div>
        <div class="bg-live-preview-frame" style="background-color:${esc(bg.outdoorSkyColor)}; background-image:url('${esc(bg.outdoorUrl)}');">
          <div class="bg-live-house-mini">
            <img src="${esc(bg.indoorUrl)}" alt="Indoor house cutaway preview" style="filter:${esc(bg.indoorFilter)};" />
          </div>
        </div>
      </div>

      <div class="comic-card">
        <div class="card-header">
          <div>
            <h3 class="card-title">🌍 Outdoor World Backdrops (5 Cartoon Themes + Custom Upload)</h3>
            <p class="card-sub">Frames the left back garden, sky, roof, and right street around Kandy's house!</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="cbtn cbtn-gold cbtn-sm" id="btnUploadOutdoor">📤 Upload Outdoor Image</button>
            ${bg.outdoorCustomUrl ? `<button type="button" class="cbtn cbtn-coral cbtn-sm" id="btnClearOutdoorCustom">↺ Clear Custom</button>` : ''}
          </div>
        </div>

        <div class="backdrop-gallery">
          ${STUDIO_META.OUTDOOR_BACKDROP_PRESETS.map((p) => {
            const active = !bg.outdoorCustomUrl && bg.outdoorPreset === p.id;
            return `<div class="backdrop-card ${active ? 'active' : ''}" data-preset="${p.id}">
              <div class="backdrop-thumb" style="background-color:${p.skyColor}; background-image:url('${p.url}');">
                <img class="thumb-mini-house" src="${esc(bg.indoorUrl)}" alt="" style="filter:${esc(bg.indoorFilter)};" />
                <span class="comic-pill ${active ? 'pill-gold' : 'pill-cream'}">${active ? '✓ Active' : esc(p.badge)}</span>
              </div>
              <div class="backdrop-info">
                <strong>${esc(p.name)}</strong>
                <small>${esc(p.desc)}</small>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="comic-card">
        <div class="card-header">
          <div>
            <h3 class="card-title">🏠 Indoor Cutaway Scene &amp; Color Grading</h3>
            <p class="card-sub">Original <code>assets/master_background.png</code> is never overwritten on disk — apply color grades or test a custom room background safely!</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="cbtn cbtn-gold cbtn-sm" id="btnUploadIndoor">📤 Upload Custom House PNG/JPG</button>
            ${bg.indoorCustomUrl ? `<button type="button" class="cbtn cbtn-coral cbtn-sm" id="btnRestoreIndoor">↺ Restore Original House</button>` : ''}
          </div>
        </div>

        <div class="grade-pills">
          ${STUDIO_META.INDOOR_GRADE_PRESETS.map((g) => `
            <button type="button" class="grade-btn ${bg.indoorGrade === g.id ? 'active' : ''}" data-grade="${g.id}">
              <strong>${bg.indoorGrade === g.id ? '✓ ' : ''}${esc(g.name)}</strong>
              <small>${esc(g.desc)}</small>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    el.querySelectorAll('.backdrop-card').forEach((card) => {
      card.addEventListener('click', () => {
        studioConfig.updateBackgrounds({ outdoorPreset: card.dataset.preset, outdoorCustomUrl: '' });
        renderBackgroundsTab();
        showToast('🌍 Outdoor cartoon backdrop applied live!');
      });
    });

    el.querySelectorAll('.grade-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        studioConfig.updateBackgrounds({ indoorGrade: btn.dataset.grade });
        renderBackgroundsTab();
        showToast('🎨 Indoor color grade applied live!');
      });
    });

    el.querySelector('#btnUploadOutdoor')?.addEventListener('click', () => fileUploadOutdoor?.click());
    el.querySelector('#btnClearOutdoorCustom')?.addEventListener('click', () => {
      studioConfig.updateBackgrounds({ outdoorCustomUrl: '' });
      renderBackgroundsTab();
      showToast('↺ Restored preset outdoor backdrop!');
    });
    el.querySelector('#btnUploadIndoor')?.addEventListener('click', () => fileUploadIndoor?.click());
    el.querySelector('#btnRestoreIndoor')?.addEventListener('click', () => {
      studioConfig.updateBackgrounds({ indoorCustomUrl: '' });
      renderBackgroundsTab();
      showToast('🏠 Restored original master house background!');
    });
  }

  fileUploadOutdoor?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressUploadedImage(file, 1600, 900, 0.82);
      const res = studioConfig.updateBackgrounds({ outdoorCustomUrl: dataUrl });
      if (!res.ok) showToast(res.error || 'Image too large for browser storage!', true);
      else { renderBackgroundsTab(); showToast('📤 Custom outdoor backdrop applied live!'); }
    } catch (err) {
      showToast(err.message || 'Upload failed', true);
    }
  });

  fileUploadIndoor?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressUploadedImage(file, 1376, 768, 0.84);
      const res = studioConfig.updateBackgrounds({ indoorCustomUrl: dataUrl });
      if (!res.ok) showToast(res.error || 'Image too large for browser storage!', true);
      else { renderBackgroundsTab(); showToast('🏠 Custom indoor scene applied live!'); }
    } catch (err) {
      showToast(err.message || 'Upload failed', true);
    }
  });

  // =========================================================================
  // TAB 6: COMPLETE 43-SOUND PROCEDURAL SOUNDBOARD
  // =========================================================================
  function renderSoundboardTab() {
    const el = document.getElementById('panel-soundboard');
    const groups = ['Cats', 'Milo', 'Kandy & House', 'Visitors', 'Weather'];
    el.innerHTML = `
      <div class="comic-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🔊 BiddyBoo Procedural Soundboard (${STUDIO_META.SFX_CATALOG.length} SFX)</h2>
            <p class="card-sub">Zero audio files — every meow, bark, disco bar, LEGO click, pee trickle &amp; bin clunk is synthesized live via Web Audio!</p>
          </div>
        </div>
        ${groups.map((grp) => {
          const items = STUDIO_META.SFX_CATALOG.filter((s) => s.group === grp);
          return `
            <h3 class="sfx-group-title">${esc(grp)} (${items.length})</h3>
            <div class="sfx-grid">
              ${items.map((s) => `
                <button type="button" class="sfx-pad" data-sfx="${esc(s.id)}">
                  <span class="sfx-pad-ico">${s.icon}</span>
                  <span>${esc(s.label)}</span>
                </button>
              `).join('')}
            </div>
          `;
        }).join('')}
      </div>
    `;

    el.querySelectorAll('.sfx-pad').forEach((pad) => {
      pad.addEventListener('click', () => {
        soundFx.enabled = true;
        studioConfig.playSfxById(pad.dataset.sfx, soundFx);
        pad.classList.add('playing');
        setTimeout(() => pad.classList.remove('playing'), 320);
      });
    });
  }

  // =========================================================================
  // TAB 7: SETTINGS, PASSCODE SECURITY, BACKUP & GITHUB PAGES PUBLISH EXPORT
  // =========================================================================
  function renderSettingsTab() {
    const el = document.getElementById('panel-settings');
    const stats = studioConfig.getOverrideStats();

    el.innerHTML = `
      <div class="dash-two-col">
        <div class="comic-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">🔐 Admin Studio Passcode</h2>
              <p class="card-sub">Protected with salted SHA-256 hashing in your browser (note: client-side lock for static GitHub Pages).</p>
            </div>
          </div>
          <form id="passChangeForm" style="display:flex; flex-direction:column; gap:10px;">
            <div class="field">
              <label for="pcCurrent">Current Passcode</label>
              <input type="password" class="comic-input" id="pcCurrent" required placeholder="Current passcode (default: biddyboo)" />
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label for="pcNext">New Passcode (min 4 chars)</label>
                <input type="password" class="comic-input" id="pcNext" required minlength="4" />
              </div>
              <div class="field">
                <label for="pcConfirm">Confirm New Passcode</label>
                <input type="password" class="comic-input" id="pcConfirm" required minlength="4" />
              </div>
            </div>
            <button type="submit" class="cbtn cbtn-gold" style="align-self:flex-start;">🔑 Update Studio Passcode</button>
          </form>
        </div>

        <div class="comic-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">🚀 Backup, Import &amp; Publish to Live Site</h2>
              <p class="card-sub">Active overrides: <strong>${stats.total}</strong> (${stats.profiles} profiles · ${stats.dialogues} dialogues · ${stats.builtinActEdits + stats.customActs} actions · ${stats.bgEdits} backdrops · ${stats.ruleEdits} rules)</p>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <button type="button" class="cbtn cbtn-mint" id="btnExportPublishJs">🚀 Export Publishable src/engine/studioOverrides.js</button>
            <p class="card-sub">Drop the downloaded <code>studioOverrides.js</code> into <code>src/engine/</code> and push to GitHub so EVERY visitor on <strong>www.biddyboo.co.uk</strong> sees your Studio edits permanently!</p>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
              <button type="button" class="cbtn cbtn-cream" id="btnSettingsExportJson">💾 Download Backup (.json)</button>
              <button type="button" class="cbtn cbtn-teal" id="btnSettingsImportJson">📂 Import Backup (.json)</button>
              <button type="button" class="cbtn cbtn-cream" id="btnCopyJson">📋 Copy JSON</button>
            </div>
          </div>

          <div style="margin-top:18px; padding-top:14px; border-top:2.5px dashed rgba(43,30,21,0.25);">
            <h3 class="card-title" style="font-size:16px; color:#b52b18; margin-bottom:6px;">⚠️ Danger Zone</h3>
            <p class="card-sub" style="margin-bottom:10px;">Reset all profile tweaks, conversations, custom actions, backgrounds &amp; rules back to clean factory defaults (keeps your passcode).</p>
            <button type="button" class="cbtn cbtn-coral" id="btnFactoryResetAll">🧨 Reset Everything to Factory Defaults</button>
          </div>
        </div>
      </div>
    `;

    el.querySelector('#passChangeForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cur = el.querySelector('#pcCurrent').value;
      const nxt = el.querySelector('#pcNext').value;
      const cnf = el.querySelector('#pcConfirm').value;
      if (nxt !== cnf) { showToast('New passcodes do not match!', true); return; }
      const res = studioConfig.changePasscode(cur, nxt);
      if (!res.ok) showToast(res.error || 'Could not update passcode', true);
      else {
        el.querySelector('#passChangeForm').reset();
        showToast('🔑 Studio passcode updated securely!');
      }
    });

    el.querySelector('#btnExportPublishJs')?.addEventListener('click', () => {
      downloadText('studioOverrides.js', studioConfig.exportPublishableJs(), 'application/javascript');
      showToast('🚀 Downloaded studioOverrides.js — drop into src/engine/ to publish!');
    });

    el.querySelector('#btnSettingsExportJson')?.addEventListener('click', () => {
      downloadText(`biddyboo-studio-backup-${new Date().toISOString().slice(0, 10)}.json`, studioConfig.exportJson());
      showToast('💾 Downloaded JSON backup!');
    });

    el.querySelector('#btnSettingsImportJson')?.addEventListener('click', () => fileImportJson?.click());

    el.querySelector('#btnCopyJson')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(studioConfig.exportJson());
        showToast('📋 Copied Studio JSON to clipboard!');
      } catch (_) {
        showToast('Use Download Backup (.json) on local files!', true);
      }
    });

    el.querySelector('#btnFactoryResetAll')?.addEventListener('click', () => {
      openModal('🧨 Confirm Factory Reset', `
        <p style="font-weight:800;">Are you sure you want to wipe ALL local Studio edits (profiles, conversations, custom actions, backgrounds, and pacing rules) and restore BiddyBoo factory defaults?</p>
        <p class="card-sub">Tip: Download a JSON backup first if you'd like to keep your work!</p>
        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:8px;">
          <button type="button" class="cbtn cbtn-cream" id="btnCancelReset">Cancel</button>
          <button type="button" class="cbtn cbtn-coral" id="btnConfirmReset">🧨 Yes, Reset Everything</button>
        </div>
      `, (body) => {
        body.querySelector('#btnCancelReset').addEventListener('click', closeModal);
        body.querySelector('#btnConfirmReset').addEventListener('click', () => {
          studioConfig.resetAll(true);
          closeModal();
          renderActiveTab();
          showToast('↺ All Studio settings restored to factory defaults!');
        });
      });
    });
  }

  fileImportJson?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = studioConfig.importJson(String(reader.result || ''));
      if (!res.ok) showToast(res.error || 'Import failed', true);
      else { renderActiveTab(); showToast('📂 Imported Studio backup cleanly!'); }
    };
    reader.readAsText(file);
  });

  // Gentle 12fps cartoon animation loop for the active live turntable / action preview / auth guards!
  let lastAnim = 0;
  function animLoop(ts) {
    if (ts - lastAnim >= 85) {
      lastAnim = ts;
      ui.animPhase += 0.24;
      if (!authGate.hidden) {
        renderAuthGuards();
      } else if (ui.activeTab === 'cast') {
        updateLiveTurntableSvg();
      } else if (ui.activeTab === 'actions') {
        const wrap = document.getElementById('actPreviewSvgWrap');
        const act = studioConfig.getActionById(ui.selectedActionId);
        if (wrap && act) {
          wrap.innerHTML = renderCharacterSprite(act.actor, { posture: act.posture, mood: act.mood, prop: act.prop, phase: ui.animPhase });
        }
      }
    }
    requestAnimationFrame(animLoop);
  }
  requestAnimationFrame(animLoop);

  // Boot! Support optional ?demoUnlock=1 ONLY for automated visual testing when passcode is still default
  const demoUnlock = urlParams.get('demoUnlock') === '1' && studioConfig.verifyPasscode(STUDIO_META.DEFAULT_PASSCODE);
  if (studioConfig.isSessionUnlocked() || demoUnlock) {
    showStudioWorkspace();
  } else {
    showAuthLockScreen();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAdminApp);
} else {
  initAdminApp();
}
})(window);
