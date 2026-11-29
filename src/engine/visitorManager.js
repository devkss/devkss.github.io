// Reusable One-at-a-Time Visitor System for www.biddyboo.co.uk (V1.11)
// Keeps the 5 main crew members (Rani, Raja, Billie, Milo & Kandy) front-and-center while
// welcoming special human visitors one at a time through the KANDY Front Door!
//
// Starring Visitors:
//   1. MAGGIE 💐 (Milo's 68-year-old mum & dear friend in her blue floral dress):
//      - Rings doorbell -> Kandy opens KANDY Front Door -> warm welcome HUG!
//      - Milo runs over & leaps straight into Maggie's arms and stays held in one arm her ENTIRE visit!
//      - Cats go about their own business (politely moving off sofa/armchair when Maggie & Kandy sit down).
//      - Maggie makes tea at the kitchen kettle while Kandy grabs coffee -> Maggie sits on the navy sofa
//        with legs up on the coffee table (holding Milo!) while Kandy sits in the navy armchair with coffee,
//        as Maggie excitedly chats all about her brand-new expensive kitchen!
//      - Before she leaves, Milo jumps down and stays inside — barking at the front door for 10 seconds once she's gone!
//   2. HOPE 🦋 (Kandy's 10-year-old goddaughter):
//      - Rings doorbell -> Kandy opens door -> BOTH jump up & down excited!
//      - Opening trading cards together (15s multi-beat) -> Raja & Billie love cuddle pile -> VR headset co-op (15s)!
//      - Rani & Milo keep their distance while Raja & Billie smother Hope with love!

(function (global) {
const { CAT_PROFILES, VISITOR_ORDER, renderCatSVG, ROOM } = global.BiddyBoo;

// Hope timing constants
const CARD_ACTION_SECONDS = 15.0;
const VR_ACTION_SECONDS = 15.0;
const JUMP_GREET_SECONDS = 4.6;
const CUDDLE_PILE_SECONDS = 7.5;

// Maggie timing constants
const MAGGIE_HUG_SECONDS = 3.4;
const MAGGIE_TEA_SECONDS = 5.2;
const MAGGIE_SOFA_CHAT_SECONDS = 18.0;
const MAGGIE_FURNITURE_SPOTS = ['sofa_seat', 'sofa_top', 'armchair', 'coffee_table'];

// Gavin timing constants
const GAVIN_PARTY_SECONDS = 16.0;
const KANDY_DRUNK_WANDER_SECONDS = 30.0;

// Lacy timing constants
const LACY_HIGH_FIVE_SECONDS = 3.2;
const LACY_PET_LOVE_SECONDS = 5.8;
const LACY_LEGO_SECONDS = 15.0;
const LACY_PUZZLE_SECONDS = 15.0;

// Suky (Kandy's sister, turning 60!) timing constants
const SUKY_GREET_SECONDS = 3.6;
const SUKY_CLEAN_SECONDS = 15.0;
const SUKY_SOFA_WINE_SECONDS = 16.0;

// Max (Kandy's 24-year-old godson & Maggie's son — West Ham, Japan & Marvel Doomsday!) timing constants
const MAX_BOW_SECONDS = 3.8;
const MAX_MILO_REUNION_SECONDS = 4.6;
const MAX_GAME_SECONDS = 15.0;
const MAX_MOVIE_SECONDS = 15.0;

function rand(lo, hi) {
  return lo + Math.random() * (hi - lo);
}

class VisitorActor {
  constructor(id, sim, startX, startY) {
    this.id = id;
    this.profile = CAT_PROFILES[id];
    this.isVisitor = true;
    this.sim = sim;

    this.x = startX;
    this.y = startY;
    this.facing = -1;
    this.scale = ROOM.depthScale(startY) * (this.profile.scale || 0.9);

    this.currentVel = 0;
    this.moveSpeed = id === 'hope' ? 152 : 126;
    this.waypoints = [];
    this.onArrive = null;

    this.posture = 'stand';
    this.mood = this.profile.defaultMood || 'happy';
    this.holding = '';
    this.holdingMilo = false;
    this.cardStage = '';
    this.legoStage = '';
    this.phase = 0.2;
    this.speech = '';
    this.statusText = 'Visiting!';
    this.visible = true;
    this.blink = 0;
    this.blinkTimer = rand(2.2, 5.0);

    this._renderAccum = 0;
    this._dirtyPose = true;

    this.el = document.createElement('div');
    this.el.className = `cat-actor visitor-actor visitor-${id}`;
    this.el.dataset.cat = id;
    this.el.title = `${this.profile.name} — ${this.profile.title} (click to say hi!)`;

    this.svgWrap = document.createElement('div');
    this.svgWrap.className = 'cat-svg-wrap';
    this.el.appendChild(this.svgWrap);

    this.el.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleClick();
    });

    this.sim.catsLayer.appendChild(this.el);
    this._renderSvgNow();
    this._applyTransform();
  }

  setStatus(text) {
    this.statusText = text;
  }

  setSpeech(text) {
    const resolved = (text && global.BiddyBoo.studioConfig)
      ? global.BiddyBoo.studioConfig.resolveSpeech(this.id, text)
      : text;
    if (this.speech !== resolved) {
      this.speech = resolved;
      this._dirtyPose = true;
    }
  }

  handleClick() {
    if (this.id === 'maggie') {
      this.sim.world.spawnParticles(this.x, this.y - 165, 'heart', 4);
      const cheers = ['Lovely cuppa! ☕', 'Wait till you see my new kitchen! ✨', 'My sweet Milo! ♥', 'Lovely seeing Kandy! 💐'];
      this.setSpeech(cheers[Math.floor(Math.random() * cheers.length)]);
      if (this.holdingMilo) this.sim.soundFx.playHappyBark({ forced: true });
    } else if (this.id === 'gavin') {
      this.sim.world.spawnParticles(this.x, this.y - 165, 'note', 4);
      const cheers = ['Cheers mate!! 🍻', 'Shades stay ON! 🕶️', "Love this tune — I'm no dancer tho! 🍺", 'Turn the tunes up!! 🎶'];
      this.setSpeech(cheers[Math.floor(Math.random() * cheers.length)]);
      if (this.sim.soundFx.playClinkCheers) this.sim.soundFx.playClinkCheers({ forced: true });
    } else if (this.id === 'lacy') {
      this.sim.world.spawnParticles(this.x, this.y - 165, 'heart', 4);
      const cheers = ['Hi Kandy!! 🌷', "Hope's such a sweetheart! ♥", 'Love my LEGO flower! 🌷', 'Lucky retired life! 😂'];
      this.setSpeech(cheers[Math.floor(Math.random() * cheers.length)]);
      if (this.sim.soundFx.playLegoClick) this.sim.soundFx.playLegoClick({ forced: true });
    } else if (this.id === 'suky') {
      this.sim.world.spawnParticles(this.x, this.y - 165, 'confetti', 6);
      const cheers = ['60 & fabulous! 🪷', 'Let me tidy up in here! ✨', 'Still single, brother?! 💍😂', 'Cheers Kandy! 🍷'];
      this.setSpeech(cheers[Math.floor(Math.random() * cheers.length)]);
      if (this.sim.soundFx.playTidySparkle) this.sim.soundFx.playTidySparkle({ forced: true });
    } else if (this.id === 'max') {
      this.sim.world.spawnParticles(this.x, this.y - 165, 'confetti', 6);
      const cheers = ['Konnichiwa!! 🇯🇵', 'Come on you Irons!! ⚒️', "Can't wait for Doomsday!! 🎬", 'Love Milo & the cats! ♥'];
      this.setSpeech(cheers[Math.floor(Math.random() * cheers.length)]);
      if (this.sim.soundFx.playJpChime) this.sim.soundFx.playJpChime({ forced: true });
    } else {
      this.sim.world.spawnParticles(this.x, this.y - 140, 'confetti', 6);
      const cheers = ['Hi!! 🦋', 'Look at my holo! ✨', 'Kandy is the best!', 'So much fun! 🎉'];
      this.setSpeech(cheers[Math.floor(Math.random() * cheers.length)]);
      if (this.sim.soundFx.playPortalOpen) this.sim.soundFx.playPortalOpen({ forced: true });
    }
    this._dirtyPose = true;
  }

  walkToFloor(tx, ty, speed = 136, onArrive = null, postureOverride = 'walk') {
    const clamped = ROOM.clampToWalkableFloor(tx, ty);
    this.waypoints = ROOM.buildFloorPath(this.x, this.y, clamped.x, clamped.y);
    this.onArrive = onArrive;
    this.moveSpeed = speed;
    this.cardStage = '';
    this.posture = postureOverride || 'walk';
    this.mood = 'happy';
    this._dirtyPose = true;
  }

  update(dt) {
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blink = 1;
      if (this.blinkTimer <= -0.14) {
        this.blink = 0;
        this.blinkTimer = rand(2.4, 5.2);
        this._dirtyPose = true;
      } else {
        this._dirtyPose = true;
      }
    }

    const animSpd = this.waypoints.length > 0
      ? (this.posture === 'drunk_crawl' ? 4.8 : (this.id === 'hope' ? 7.6 : 6.0))
      : (this.posture === 'jump_excited' || this.posture === 'vr_play' || this.posture === 'party_drink_smoke' || this.posture === 'party_watch_drink' ? 2.6 : 2.1);
    this.phase += dt * animSpd;

    if (this.waypoints.length > 0) {
      const wp = this.waypoints[0];
      const dx = wp.x - this.x;
      const dy = wp.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > 4) this.facing = dx >= 0 ? 1 : -1;
      const targetVel = (this.waypoints.length === 1 && dist < 40)
        ? Math.max(54, this.moveSpeed * (dist / 40))
        : this.moveSpeed;
      this.currentVel += (targetVel - this.currentVel) * Math.min(1, dt * 12);
      const step = this.currentVel * dt;
      if (dist <= step + 2) {
        this.x = wp.x;
        this.y = wp.y;
        this.waypoints.shift();
        if (this.waypoints.length === 0) {
          this.currentVel = 0;
          const cb = this.onArrive;
          this.onArrive = null;
          if (cb) cb();
        }
      } else {
        this.x += (dx / dist) * step;
        this.y += (dy / dist) * step;
      }
      this.scale = ROOM.depthScale(this.y) * (this.profile.scale || 0.9);
    } else if (this.onArrive) {
      const cb = this.onArrive;
      this.onArrive = null;
      cb();
    }

    this._applyTransform();

    this._renderAccum += dt;
    if (this._dirtyPose || this._renderAccum >= 0.045) {
      this._renderAccum = 0;
      this._dirtyPose = false;
      this._renderSvgNow();
    }
  }

  _applyTransform() {
    const isChild = this.id === 'hope';
    const vbH = isChild ? 310 : 334;
    const footRatio = isChild ? (292 / 310) : (310 / 334);
    const w = 180 * this.scale;
    const h = w * (vbH / 220);
    const left = this.x - w * 0.5;
    const top = this.y - h * footRatio;

    this.el.style.width = `${w.toFixed(1)}px`;
    this.el.style.height = `${h.toFixed(1)}px`;
    this.el.style.transformOrigin = isChild ? '50% 94%' : '50% 93%';
    this.el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
    this.el.style.zIndex = Math.round(this.y + 8);
  }

  _renderSvgNow() {
    this.svgWrap.innerHTML = renderCatSVG(this.id, {
      posture: this.posture,
      mood: this.mood,
      holding: this.holding,
      holdingMilo: this.holdingMilo,
      cardStage: this.cardStage || '',
      legoStage: this.legoStage || '',
      phase: this.phase,
      facing: this.facing,
      blink: this.blink,
      speech: this.sim.speechOverlay ? '' : this.speech,
      width: '100%',
      height: '100%',
    });
  }

  destroy() {
    this.el.remove();
  }
}

class VisitorManager {
  constructor(sim) {
    this.sim = sim;
    const sc = global.BiddyBoo.studioConfig;
    this.roster = sc ? sc.getVisitorRoster() : (VISITOR_ORDER && VISITOR_ORDER.length ? [...VISITOR_ORDER] : ['maggie', 'hope']);
    this.rosterIdx = 0;

    this.activeVisitor = null;
    this.activeId = null;
    this.phase = 'idle';
    this.phaseTimer = 0;
    this._tick = 0;
    this._beatIdx = 0;
    this._hopeReady = false;
    this._kandyReady = false;
    this._cuddleCats = [];
    this._partyDanceCats = [];
    this._partyHidePets = [];
    this._miloHeld = false;
    this._furnitureReserved = false;
    this._pendingDoorbellAfterRani = false;
    this._pendingVisitorId = null;
    this._sukyStartleTimer = 0;
    this._sukyStartleCooldown = 0;
    this._sukyStartleCount = 0;
    this._sukySavedPosture = '';
    this._sukySavedMood = '';
    this._sukySavedStatus = '';
    this._miloFollowingMax = false;
    this._miloFollowTick = 0;
    this._raniExitingFrontDoor = false;
    this._lacyEnteredFrontDoor = false;
    this._lacyRaniCommentTimer = 0;

    // First visitor drops by naturally ~24 seconds after load (gives Rani's opening door service plenty of space!)
    this.nextVisitCooldown = 24.0;
  }

  isVisitorInside() {
    return Boolean(this.activeVisitor && this.activeVisitor.visible && this.phase !== 'idle' && this.phase !== 'ringing');
  }

  // True whenever a visitor actively occupies the KANDY Front Doorway (prevents Rani door-service collisions!)
  isUsingFrontDoor() {
    return this.phase === 'ringing' || this.phase === 'entering' || this.phase === 'maggie_milo_down' || this.phase === 'gavin_drunk_crawl' || this.phase === 'leaving';
  }

  hasPendingDoorbell() {
    return this._pendingDoorbellAfterRani && this.phase === 'idle';
  }

  triggerPendingDoorbell() {
    const chosenId = this._pendingVisitorId;
    this._pendingDoorbellAfterRani = false;
    this._pendingVisitorId = null;
    if (this.phase === 'idle') {
      this._startDoorbellRing(true, chosenId);
    }
  }

  getHudBanner() {
    if (this.phase === 'idle') return null;
    const prof = CAT_PROFILES[this.activeId];
    if (!prof) return null;
    if (this.phase === 'ringing') {
      return { id: this.activeId, icon: prof.badgeIcon || '🔔', name: prof.name, status: 'Ringing the front doorbell! 🔔' };
    }
    return {
      id: this.activeId,
      icon: prof.badgeIcon || '🦋',
      name: prof.name,
      status: this.activeVisitor?.statusText || 'Visiting!',
    };
  }

  // Click the KANDY Front Door anytime to invite the next visitor right away!
  triggerNextVisitNow() {
    if (this.phase !== 'idle') {
      if (this.activeVisitor) this.activeVisitor.handleClick();
      return false;
    }
    const kandy = this.sim.kandy;
    if (!kandy) return false;
    if (this._isDoorBusyWithRani()) {
      this._pendingDoorbellAfterRani = true;
      kandy.setSpeech('Opening for Rani first! 👑');
      return true;
    }
    this.nextVisitCooldown = 0;
    this._startDoorbellRing(true, null);
    return true;
  }

  // Invite a SPECIFIC guest immediately from the "Invite a Guest" Quick-Picker Popover (B.3 / V1.19)!
  inviteVisitorNow(visitorId, { swapIfBusy = true } = {}) {
    if (!visitorId || !CAT_PROFILES[visitorId] || !this.roster.includes(visitorId)) {
      return { status: 'invalid' };
    }
    const kandy = this.sim.kandy;
    if (!kandy) return { status: 'no_host' };

    // If this exact guest is already ringing or visiting inside, celebrate them!
    if (this.phase !== 'idle' && this.activeId === visitorId) {
      if (this.activeVisitor) this.activeVisitor.handleClick();
      return { status: 'already_visiting', id: visitorId };
    }

    // If another guest is currently visiting, cleanly finish their visit so there are zero ghost pets or stuck states!
    if (this.phase !== 'idle') {
      if (!swapIfBusy) return { status: 'busy', activeId: this.activeId };
      this._finishVisit();
      // Reset Kandy's drunk wander cleanly if we swapped out of Gavin so Kandy can greet the new guest!
      if (kandy.state === 'drunk_wander') {
        kandy.drunkTimer = 0;
        kandy.state = 'idle';
        kandy.posture = 'stand';
        kandy.mood = 'happy';
        kandy.setSpeech('');
      }
    }

    if (this._isDoorBusyWithRani()) {
      this._pendingDoorbellAfterRani = true;
      this._pendingVisitorId = visitorId;
      kandy.setSpeech('Opening for Rani first! 👑');
      return { status: 'queued_after_rani', id: visitorId };
    }

    this.nextVisitCooldown = 0;
    this._startDoorbellRing(true, visitorId);
    return { status: 'invited', id: visitorId };
  }

  _isDoorBusyWithRani() {
    const kandy = this.sim.kandy;
    if (!kandy) return true;
    if (kandy.state === 'door_service' || kandy.doorRequest) return true;
    return false;
  }

  _startDoorbellRing(userForced = false, specificVisitorId = null) {
    const kandy = this.sim.kandy;
    if (!kandy || this._isDoorBusyWithRani()) {
      if (userForced) {
        this._pendingDoorbellAfterRani = true;
        if (specificVisitorId) this._pendingVisitorId = specificVisitorId;
      }
      this.nextVisitCooldown = 3.0;
      return;
    }

    this.sim.abortPoopCleanupCleanly?.({ keepPoop: true });
    this.sim.abortTeddyHumpCleanly?.();
    this.sim.abortCatKitchenPlotCleanly?.();
    const targetId = specificVisitorId || this._pendingVisitorId;
    this._pendingDoorbellAfterRani = false;
    this._pendingVisitorId = null;

    let vid = null;
    if (targetId && CAT_PROFILES[targetId] && this.roster.includes(targetId)) {
      vid = targetId;
      const foundIdx = this.roster.indexOf(vid);
      if (foundIdx >= 0) this.rosterIdx = (foundIdx + 1) % this.roster.length;
    } else {
      vid = this.roster[this.rosterIdx % this.roster.length];
      this.rosterIdx++;
    }

    // Ensure all outdoor cats come back inside for visitors (EXCEPT Rani when pretty Lacy arrives!) (V1.22)
    this.sim.recallOutdoorPetsForVisitor?.(vid);

    this.activeId = vid;
    this.phase = 'ringing';
    this.phaseTimer = 9.5;
    this._tick = 0;

    const prof = CAT_PROFILES[vid];
    this.sim.world.setVisitorDoorbell(true, `DING-DONG! ${prof.name}'s here! ${prof.badgeIcon || '🔔'}`);
    this.sim.soundFx.playDoorbell({ forced: true });

    kandy.startVisitorHost(this, () => this._onKandyOpenedFrontDoor());
  }

  _onKandyOpenedFrontDoor() {
    if (this.phase !== 'ringing') return;
    const kandy = this.sim.kandy;
    if (!kandy) return;

    this.sim.world.setVisitorDoorbell(false);
    this.sim.world.setDoorOpen('front', true);
    this.sim.soundFx.playDoorOpen({ forced: true });

    kandy.resumeVisitorHost(this);
    kandy.waypoints = [];
    kandy.onArrive = null;
    kandy.facing = 1;
    kandy.posture = 'open_door';
    kandy.mood = 'laugh';
    kandy.cardStage = '';

    if (this.activeVisitor) this.activeVisitor.destroy();
    this.activeVisitor = new VisitorActor(this.activeId, this.sim, 1148, 578);
    this.activeVisitor.facing = -1;

    this.phase = 'entering';
    this.phaseTimer = 4.5;

    if (this.activeId === 'maggie') {
      kandy.setSpeech('MAGGIE!! COME IN!! 💐');
      kandy.setStatus('Answering doorbell for Maggie!');
      kandy._dirtyPose = true;

      this.activeVisitor.setSpeech('Kandy!! Lovely to see you! 💐');
      this.activeVisitor.setStatus('Arriving at the front door!');
      // Cats go about their own business when Maggie visits!
      this.activeVisitor.walkToFloor(1042, 656, 132, () => {
        if (this.phase !== 'entering') return;
        this.sim.world.setDoorOpen('front', false);
        this.sim.soundFx.playDoorClose({ forced: true });
        this._startMaggieHug();
      });
    } else if (this.activeId === 'gavin') {
      kandy.setSpeech('GAVIN!! GET IN HERE MATE!! 🍻');
      kandy.setStatus('Answering doorbell for Gavin!');
      kandy._dirtyPose = true;

      // Play the Music Channel on TV for the entire duration of Gavin's visit! (V1.24)
      this.sim.world.setTvOn(true, 'music');

      this.activeVisitor.holding = 'pint';
      this.activeVisitor.setSpeech('Alright mate!! Disco time?! 🕶️');
      this.activeVisitor.setStatus('Arriving for loud music & drinks!');
      this.activeVisitor.walkToFloor(1028, 668, 140, () => {
        if (this.phase !== 'entering') return;
        this.sim.world.setDoorOpen('front', false);
        this.sim.soundFx.playDoorClose({ forced: true });
        this._startGavinMoveToParty();
      });
    } else if (this.activeId === 'lacy') {
      kandy.setSpeech('LACY!! Come on in! 🌷');
      kandy.setStatus('Answering doorbell for Lacy!');
      kandy._dirtyPose = true;

      this._raniExitingFrontDoor = false;
      this._lacyEnteredFrontDoor = false;
      this.activeVisitor.setSpeech('Hey Kandy!! 🌷');
      this.activeVisitor.setStatus('Arriving at the front door!');
      // Jealous Queen Rani ALWAYS leaves when pretty Lacy arrives — EVEN in rain or snow, WITHOUT interrupting Kandy! (V1.22)
      this._triggerRaniJealousExitForLacy();

      this.activeVisitor.walkToFloor(1060, 656, 136, () => {
        if (this.phase !== 'entering') return;
        this._lacyEnteredFrontDoor = true;
        if (!this._raniExitingFrontDoor) {
          this.sim.world.setDoorOpen('front', false);
          this.sim.soundFx.playDoorClose({ forced: true });
        }
        this._startLacyHighFive();
      });
    } else if (this.activeId === 'suky') {
      kandy.setSpeech('SUKY!! Come in sis!! 🪷');
      kandy.setStatus('Answering doorbell for sister Suky!');
      kandy._dirtyPose = true;

      this._sukyStartleTimer = 0;
      this._sukyStartleCooldown = 1.2;
      this._sukyStartleCount = 0;
      this.activeVisitor.setSpeech("Kandy!! It's your younger more beautiful sister! 🪷");
      this.activeVisitor.setStatus('Arriving in her colourful pink sari!');
      this.activeVisitor.walkToFloor(1042, 656, 134, () => {
        if (this.phase !== 'entering') return;
        this.sim.world.setDoorOpen('front', false);
        this.sim.soundFx.playDoorClose({ forced: true });
        this._startSukyGreeting();
      });
    } else if (this.activeId === 'max') {
      kandy.setSpeech('OKAERI, MAX-SAN!! 🇯🇵⚒️');
      kandy.setStatus('Welcoming godson Max Japanese style!');
      kandy._dirtyPose = true;

      this._miloFollowingMax = false;
      this._miloFollowTick = 0;
      this.activeVisitor.setSpeech('Konnichiwa Kandy!! 🇯🇵');
      this.activeVisitor.setStatus('Arriving home from Japan! 🇯🇵');
      this.activeVisitor.walkToFloor(1060, 656, 140, () => {
        if (this.phase !== 'entering') return;
        this.sim.world.setDoorOpen('front', false);
        this.sim.soundFx.playDoorClose({ forced: true });
        this._startMaxJapaneseBow();
      });
    } else {
      // HOPE arrival!
      kandy.setSpeech('HOPE!! COME IN!! 🎉');
      kandy.setStatus('Answering doorbell for Hope!');
      kandy._dirtyPose = true;

      this.activeVisitor.setSpeech('KANDY!! 🦋');
      this.activeVisitor.setStatus('Arriving at the front door!');
      this._triggerHopePetReactionsOnArrival();

      this.activeVisitor.walkToFloor(1062, 668, 168, () => {
        if (this.phase !== 'entering') return;
        this.sim.world.setDoorOpen('front', false);
        this.sim.soundFx.playDoorClose({ forced: true });
        this._startExcitedJumpGreeting();
      });
    }
  }

  // =========================================================================
  // VISITOR #2: MAGGIE 💐 (Milo's Mum — Hug, Milo Jumps Into Arms, Tea, Sofa & New Kitchen Chat, 10s Door Bark!)
  // =========================================================================
  _startMaggieHug() {
    const kandy = this.sim.kandy;
    const maggie = this.activeVisitor;
    if (!kandy || !maggie) return;

    this.sim.world.setDoorOpen('front', false);
    this.phase = 'maggie_hug';
    this.phaseTimer = MAGGIE_HUG_SECONDS;
    this._tick = 0;

    maggie.waypoints = [];
    maggie.onArrive = null;
    maggie.facing = -1;
    maggie.posture = 'stand';
    maggie.setSpeech('Give us a hug, Kandy! ♥');
    maggie.setStatus('Hugging Kandy hello! ♥');
    maggie._dirtyPose = true;

    if (kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.walkToFloor(982, 656, 155, () => {
        if (this.phase !== 'maggie_hug') return;
        kandy.facing = 1;
        kandy.posture = 'hug';
        kandy.mood = 'fond';
        kandy.setSpeech('Great to see you! ♥');
        kandy.setStatus('Hugging Maggie hello! ♥');
        kandy._dirtyPose = true;

        maggie.facing = -1;
        maggie.posture = 'hug';
        maggie.mood = 'laugh';
        maggie.setSpeech('Lovely to see you! ♥');
        maggie._dirtyPose = true;

        this.sim.world.spawnParticles(1012, 520, 'heart', 6);
      });
    }
  }

  _startMiloJumpToMaggie() {
    const kandy = this.sim.kandy;
    const maggie = this.activeVisitor;
    const milo = this.sim.cats.milo;
    if (!maggie) return;

    this.phase = 'maggie_milo_jump';
    this.phaseTimer = 5.5; // Watchdog safety
    this._tick = 0;

    maggie.facing = -1;
    maggie.posture = 'stand';
    maggie.mood = 'laugh';
    maggie.setSpeech("Where's my baby Milo?! 🎀");
    maggie.setStatus('Calling Milo over for a cuddle!');
    maggie._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.facing = 1;
      kandy.posture = 'stand';
      kandy.mood = 'happy';
      kandy.holding = 'thumbsup';
      kandy.setSpeech("Look who's here, Milo! ♥");
      kandy.setStatus('Watching Milo rush to Maggie');
      kandy._dirtyPose = true;
    }

    if (!milo) {
      this._scoopMiloIntoMaggieArms();
      return;
    }

    // Clear any active social script involving Milo so he can sprint straight to his Mum!
    if (this.sim.activeSocialScript) {
      for (const cid of ['rani', 'raja', 'billie', 'milo']) {
        const c = this.sim.cats[cid];
        if (c && c.inSocialScript && c.state !== 'rani_outside_trip') {
          c.inSocialScript = false;
          c.setSpeech('');
        }
      }
      this.sim.activeSocialScript = null;
    }

    milo.inSocialScript = true;
    milo.visible = true;
    milo.el.style.opacity = '1';
    milo.setUnderBlanket(false);
    milo.releaseSpot();
    milo.waypoints = [];
    milo.onArrive = null;
    milo.jumpData = null;

    milo.setSpeech('MUM!! ARF ARF!!');
    milo.setStatus('Sprinting to Mum Maggie!! ♥');
    this.sim.soundFx.playHappyBark({ forced: true });

    const runTarget = ROOM.clampToWalkableFloor(maggie.x - 46, maggie.y + 8);
    milo.walkToFloor(runTarget.x, runTarget.y, 'run', () => {
      if (this.phase !== 'maggie_milo_jump') return;
      milo.setSpeech('MUM!! ♥');
      this.sim.soundFx.playHappyBark({ forced: true });
      // Parabolic joyful leap RIGHT UP into Maggie's arms!!
      milo.jumpTo(maggie.x - 6, maggie.y - 102, 0.72, 0.48, () => {
        if (this.phase !== 'maggie_milo_jump') return;
        this._scoopMiloIntoMaggieArms();
      });
    });
  }

  _scoopMiloIntoMaggieArms() {
    const maggie = this.activeVisitor;
    const milo = this.sim.cats.milo;
    if (!maggie) return;

    this._miloHeld = true;
    maggie.holdingMilo = true;
    maggie.posture = 'stand';
    maggie.mood = 'laugh';
    maggie.setSpeech('Aww my baby boy Milo!! ♥');
    maggie.setStatus('Holding Milo in her arms! ♥');
    maggie._dirtyPose = true;

    if (milo) {
      milo.dropTeddyIfCarrying?.();
      milo.inSocialScript = true;
      milo.state = 'held_by_visitor';
      milo.waypoints = [];
      milo.onArrive = null;
      milo.jumpData = null;
      milo.visible = false;
      milo.el.style.opacity = '0';
      milo.setSpeech('');
      milo.setStatus("Snuggled in Mum Maggie's arms! ♥");
    }

    this.sim.world.spawnParticles(maggie.x, maggie.y - 140, 'heart', 6);
    this.sim.soundFx.playHappyBark({ forced: true });

    // Brief beat of delight, then head to kitchen to pop the kettle on for tea!
    this._startMaggieMoveToTea();
  }

  _startMaggieMoveToTea() {
    const kandy = this.sim.kandy;
    const maggie = this.activeVisitor;
    if (!maggie) return;

    this.phase = 'maggie_move_tea';
    this.phaseTimer = 8.5; // Watchdog safety
    this._hopeReady = false;
    this._kandyReady = false;

    const teaSpot = ROOM.KANDY_SPOTS.kitchen_tea;
    const coffeeSpot = ROOM.KANDY_SPOTS.kitchen_coffee;

    maggie.holdingMilo = true;
    maggie.setSpeech("I'll pop the kettle on! ☕");
    maggie.setStatus('Heading to kitchen to make tea');
    maggie.walkToFloor(teaSpot.x, teaSpot.y, 128, () => {
      if (this.phase !== 'maggie_move_tea') return;
      this._hopeReady = true;
      maggie.facing = teaSpot.facing;
      maggie.posture = 'make_tea';
      maggie._dirtyPose = true;
      if (this._kandyReady) this._beginMaggieMakeTea();
    });

    if (kandy && kandy.flushQueuedDoorRequest()) {
      return;
    }

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech("I'll grab a coffee too! ☕");
      kandy.setStatus('Heading to kitchen with Maggie');
      kandy.walkToFloor(coffeeSpot.x - 28, coffeeSpot.y, 138, () => {
        if (this.phase !== 'maggie_move_tea') return;
        this._kandyReady = true;
        kandy.facing = coffeeSpot.facing;
        kandy.posture = 'coffee';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginMaggieMakeTea();
      });
    }
  }

  _beginMaggieMakeTea() {
    const kandy = this.sim.kandy;
    const maggie = this.activeVisitor;
    if (!maggie) return;

    this.phase = 'maggie_make_tea';
    this.phaseTimer = MAGGIE_TEA_SECONDS;
    this._tick = 0;

    maggie.waypoints = [];
    maggie.onArrive = null;
    maggie.facing = -1;
    maggie.holdingMilo = true;
    maggie.posture = 'make_tea';
    maggie.mood = 'happy';
    maggie.setSpeech("Kettle's on for tea! ☕");
    maggie.setStatus('Making tea in the kitchen (holding Milo!)');
    maggie._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.facing = -1;
      kandy.posture = 'coffee';
      kandy.mood = 'happy';
      kandy.setSpeech('Fresh coffee! ☕');
      kandy.setStatus('Making coffee with Maggie');
      kandy._dirtyPose = true;
    }

    this.sim.soundFx.playCoffeeBrew({ forced: true });
    this.sim.world.spawnParticles(410, 405, 'steam', 4);
    this.sim.world.spawnParticles(306, 396, 'steam', 4);
  }

  _startMaggieMoveToSofa() {
    const kandy = this.sim.kandy;
    const maggie = this.activeVisitor;
    if (!maggie) return;

    this.phase = 'maggie_move_sofa';
    this.phaseTimer = 8.5; // Watchdog safety
    this._hopeReady = false;
    this._kandyReady = false;

    // Politely move any cats sitting on the navy sofa, armchair, or coffee table!
    this._furnitureReserved = true;
    this.sim.clearFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);

    const sofaSpot = ROOM.KANDY_SPOTS.sofa_maggie;
    const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;

    maggie.holdingMilo = true;
    maggie.holding = 'tea';
    maggie.setSpeech('Feet up on the sofa! ☕');
    maggie.setStatus('Heading to sofa with tea & Milo');
    maggie.walkToFloor(sofaSpot.x, sofaSpot.y, 124, () => {
      if (this.phase !== 'maggie_move_sofa') return;
      this._hopeReady = true;
      maggie.x = sofaSpot.x;
      maggie.y = sofaSpot.y;
      maggie.scale = ROOM.depthScale(maggie.y) * (maggie.profile.scale || 0.93);
      maggie.facing = sofaSpot.facing;
      maggie.posture = 'sofa_feet_up';
      maggie._dirtyPose = true;
      if (this._kandyReady) this._beginMaggieSofaChat();
    });

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.holding = 'coffee';
      kandy.setSpeech('Grab the sofa, Maggie! ☕');
      kandy.setStatus('Heading to armchair with coffee');
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 134, () => {
        if (this.phase !== 'maggie_move_sofa') return;
        this._kandyReady = true;
        kandy.x = chairSpot.x;
        kandy.y = chairSpot.y;
        kandy.scale = ROOM.depthScale(kandy.y);
        kandy.facing = chairSpot.facing;
        kandy.posture = 'sit_armchair_coffee';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginMaggieSofaChat();
      });
    }
  }

  _beginMaggieSofaChat() {
    const kandy = this.sim.kandy;
    const maggie = this.activeVisitor;
    if (!maggie) return;

    const sofaSpot = ROOM.KANDY_SPOTS.sofa_maggie;
    const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;

    this.phase = 'maggie_sofa_chat';
    this.phaseTimer = MAGGIE_SOFA_CHAT_SECONDS;
    this._beatIdx = 0;

    // Make sure furniture stays clear of cats
    this._furnitureReserved = true;
    this.sim.clearFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);

    maggie.waypoints = [];
    maggie.onArrive = null;
    maggie.x = sofaSpot.x;
    maggie.y = sofaSpot.y;
    maggie.scale = ROOM.depthScale(maggie.y) * (maggie.profile.scale || 0.93);
    maggie.facing = sofaSpot.facing;
    maggie.holdingMilo = true;
    maggie.holding = 'tea';
    maggie.posture = 'sofa_feet_up';
    maggie.mood = 'laugh';
    maggie.setSpeech('Wait till you see my new kitchen!! ✨');
    maggie.setStatus('Chatting about her new expensive kitchen! ☕');
    maggie._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.x = chairSpot.x;
      kandy.y = chairSpot.y;
      kandy.scale = ROOM.depthScale(kandy.y);
      kandy.facing = chairSpot.facing;
      kandy.posture = 'sit_armchair_coffee';
      kandy.mood = 'laugh';
      kandy.setSpeech('Ooh tell me all about it! ☕');
      kandy.setStatus('Drinking coffee & listening to Maggie');
      kandy._dirtyPose = true;
    }

    this.sim.world.spawnParticles(maggie.x + 56, maggie.y - 122, 'steam', 3);
    this.sim.world.spawnParticles(chairSpot.x - 42, chairSpot.y - 120, 'steam', 3);
  }

  _startMaggieMoveToExit() {
    const kandy = this.sim.kandy;
    const maggie = this.activeVisitor;
    if (!maggie) return;

    if (this._furnitureReserved) {
      this._furnitureReserved = false;
      this.sim.releaseFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);
    }

    this.phase = 'maggie_move_exit';
    this.phaseTimer = 8.0; // Watchdog safety
    this._hopeReady = false;
    this._kandyReady = false;

    maggie.holding = '';
    maggie.holdingMilo = true;
    maggie.setSpeech('Better head off, Kandy! 💐');
    maggie.setStatus('Heading to the front door with Milo');
    maggie.walkToFloor(1106, 618, 128, () => {
      if (this.phase !== 'maggie_move_exit') return;
      this._hopeReady = true;
      maggie.facing = -1;
      maggie.posture = 'stand';
      maggie._dirtyPose = true;
      if (this._kandyReady) this._startMiloJumpDown();
    });

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.holding = '';
      kandy.setSpeech('Walk you to the door, Maggie! ♥');
      kandy.setStatus('Walking Maggie to the door');
      const sp = ROOM.KANDY_SPOTS.front_door_service;
      kandy.walkToFloor(sp.x - 24, sp.y + 8, 136, () => {
        if (this.phase !== 'maggie_move_exit') return;
        this._kandyReady = true;
        kandy.facing = 1;
        kandy.posture = 'stand';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._startMiloJumpDown();
      });
    }
  }

  _startMiloJumpDown() {
    const maggie = this.activeVisitor;
    const milo = this.sim.cats.milo;
    if (!maggie) {
      this._finishVisit();
      return;
    }

    this.phase = 'maggie_milo_down';
    this.phaseTimer = 2.0; // Watchdog safety

    this._miloHeld = false;
    maggie.holdingMilo = false;
    maggie.facing = -1;
    maggie.posture = 'stand';
    maggie.mood = 'fond';
    maggie.setSpeech('Stay with Kandy, Milo! ♥');
    maggie.setStatus('Putting Milo gently down');
    maggie._dirtyPose = true;

    if (milo) {
      milo.visible = true;
      milo.el.style.opacity = '1';
      milo.x = maggie.x - 16;
      milo.y = maggie.y - 98;
      milo.scale = 0.76;
      milo.facing = -1;
      milo.setSpeech('WAIT MUM!!');
      milo.setStatus('Jumping down from Maggie!');
      const landPt = ROOM.clampToWalkableFloor(1058, 652);
      milo.jumpTo(landPt.x, landPt.y, ROOM.depthScale(landPt.y) * milo.profile.scale, 0.46, () => {
        milo.pulseSquash(0.16);
        milo.facing = 1;
        milo.posture = 'sit';
        milo.mood = 'yap';
        milo.state = 'action';
        milo.activeAction = 'sit';
        milo.stateTimer = 4.0;
        milo.setSpeech('MUM?! ARF!');
        milo._dirtyPose = true;
        this.sim.soundFx.playBark({ forced: true });
        if (this.phase === 'maggie_milo_down') {
          this._beginLeavingDoor();
        }
      });
    } else {
      this._beginLeavingDoor();
    }
  }

  // =========================================================================
  // VISITOR #3: GAVIN 🕶️ (Best Friend — Loud Music, Disco Lights, Drinks/Smokes,
  //   Rani & Billie Dance, Milo & Raja Hide, Gavin Crawls Out Drunk, Kandy Wanders Drunk 30s!)
  // =========================================================================
  _startGavinMoveToParty() {
    const kandy = this.sim.kandy;
    const gavin = this.activeVisitor;
    if (!gavin) return;

    this.sim.world.setDoorOpen('front', false);
    this.phase = 'gavin_move_party';
    this.phaseTimer = 6.5;
    this._hopeReady = false;
    this._kandyReady = false;

    // BLAST THE DISCO LIGHTS & LOUD MUSIC IMMEDIATELY!!
    this.sim.world.setDiscoMode(true);
    this.sim.world.setTvOn(true, 'music');
    this.sim.soundFx.playDiscoBar({ forced: true });
    this.sim.world.spawnParticles(842, 160, 'note', 6);

    // Milo & Raja HIDE from the loud noise; Billie & Rani strut over to DANCE with Kandy & Gavin!!
    this._triggerGavinPetPartyReactions();

    gavin.holding = 'pint';
    gavin.setSpeech('TURN THE TUNES UP!! 🎶🕶️');
    gavin.setStatus('Cranking up loud disco music!');
    gavin.walkToFloor(918, 694, 145, () => {
      if (this.phase !== 'gavin_move_party') return;
      this._hopeReady = true;
      gavin.facing = -1;
      gavin.posture = 'party_watch_drink';
      gavin._dirtyPose = true;
      if (this._kandyReady) this._beginGavinDiscoParty();
    });

    if (kandy && kandy.flushQueuedDoorRequest()) return;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech('KITCHEN DISCO TIME!! 🍻🕺');
      kandy.setStatus('Cranking disco lights with Gavin!');
      kandy.walkToFloor(770, 694, 150, () => {
        if (this.phase !== 'gavin_move_party') return;
        this._kandyReady = true;
        kandy.facing = 1;
        kandy.posture = 'party_drink_smoke';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginGavinDiscoParty();
      });
    }
  }

  _triggerGavinPetPartyReactions() {
    this._partyDanceCats = [];
    this._partyHidePets = [];

    // 1. MILO hides underneath the navy sofa from the loud disco noise!
    const milo = this.sim.cats.milo;
    if (milo && milo.visible && !milo.isBusyOutsideOrDoor()) {
      this._partyHidePets.push(milo);
      milo.inSocialScript = true;
      milo.releaseSpot();
      milo.ensureOnFloor(() => {
        if (!this.sim.world.discoActive) { milo.inSocialScript = false; return; }
        milo.setSpeech('TOO LOUD!! 🙉');
        milo.setStatus('Hiding under sofa from loud music!');
        milo.walkToFloor(ROOM.SPOTS.under_sofa.x, ROOM.SPOTS.under_sofa.y, 'run', () => {
          if (!this.sim.world.discoActive) { milo.inSocialScript = false; return; }
          milo.claimSpot('under_sofa');
          milo.state = 'being_petted'; // stays tucked safely under sofa while disco plays!
          milo.posture = 'sofa_hide';
          milo.mood = 'scared';
          milo.facing = 1;
          milo.setSpeech('is the disco over?!');
          milo.setStatus('Hiding under sofa from loud music!');
          milo._dirtyPose = true;
          this.sim.soundFx.playWhimper();
        });
      });
    }

    // 2. RAJA spooks & hides high up on top of the fridge / kitchen corner away from the loud noise!
    const raja = this.sim.cats.raja;
    if (raja && raja.visible && !raja.isBusyOutsideOrDoor()) {
      this._partyHidePets.push(raja);
      raja.inSocialScript = true;
      raja.setSpeech('EEK! TOO LOUD!!');
      raja.setStatus('Hiding from the loud disco!');
      this.sim.soundFx.playSpook('raja');
      const hideSpotId = raja.isSpotFree('fridge_top') ? 'fridge_top' : 'kitchen_counter';
      const sp = ROOM.SPOTS[hideSpotId];
      raja.ensureOnFloor(() => {
        if (!this.sim.world.discoActive) { raja.inSocialScript = false; return; }
        raja.walkToFloor(sp.jumpFrom.x, sp.jumpFrom.y, 'run', () => {
          if (!this.sim.world.discoActive) { raja.inSocialScript = false; return; }
          raja.claimSpot(hideSpotId);
          raja.jumpTo(sp.x, sp.y, (sp.scale || 0.84) * raja.profile.scale, 0.52, () => {
            if (!this.sim.world.discoActive) { raja.inSocialScript = false; return; }
            raja.state = 'being_petted'; // stays tucked high out of the noise while disco plays!
            raja.posture = 'sit';
            raja.mood = 'spook';
            raja.facing = 1;
            raja.setSpeech('too noisy!! 🙉');
            raja.setStatus('Hiding on fridge from loud music!');
            raja._dirtyPose = true;
          });
        });
      });
    }

    // 3. RANI & BILLIE love the disco — strutting onto the dance floor to BOOGIE with Kandy & Gavin!!
    const summonDancer = (cat, dx, dy, facing, speech, status) => {
      if (!cat || !cat.visible || cat.isBusyOutsideOrDoor()) return;
      this._partyDanceCats.push(cat);
      cat.inSocialScript = true;
      cat.ensureOnFloor(() => {
        if (!this.sim.world.discoActive) { cat.inSocialScript = false; return; }
        const pt = ROOM.clampToWalkableFloor(dx, dy);
        cat.setStatus('Strutting onto the dance floor! 🎵');
        cat.walkToFloor(pt.x, pt.y, 'walk', () => {
          if (!this.sim.world.discoActive) { cat.inSocialScript = false; return; }
          cat.state = 'being_petted';
          cat.waypoints = [];
          cat.onArrive = null;
          cat.speed = 0;
          cat.currentVel = 0;
          cat.facing = facing;
          cat.posture = 'dance';
          cat.mood = 'happy';
          cat.setSpeech(speech);
          cat.setStatus(status);
          cat._dirtyPose = true;
          this.sim.world.spawnParticles(cat.x, cat.y - 80, 'note', 3);
        });
      });
    };

    summonDancer(this.sim.cats.rani, 610, 718, 1, 'DISCO QUEEN!! 👑🎵', 'Dancing for Kandy & Gavin! 🕺');
    summonDancer(this.sim.cats.billie, 1020, 704, -1, 'GROOVY!! 🕺🎶', 'Dancing for Kandy & Gavin! 🕺');
  }

  _releaseGavinPartyPets() {
    for (const pet of [...this._partyDanceCats, ...this._partyHidePets]) {
      pet.inSocialScript = false;
      if (pet.state === 'being_petted') {
        pet.setSpeech('');
        pet.posture = 'sit';
        pet.mood = pet.profile.defaultMood;
        pet.state = 'idle';
        pet.stateTimer = rand(0.9, 2.0);
        pet._dirtyPose = true;
      }
    }
    this._partyDanceCats = [];
    this._partyHidePets = [];
  }

  _beginGavinDiscoParty() {
    const kandy = this.sim.kandy;
    const gavin = this.activeVisitor;
    if (!gavin) return;

    this.phase = 'gavin_disco_party';
    this.phaseTimer = GAVIN_PARTY_SECONDS;
    this._beatIdx = 0;
    this._tick = 0;

    this.sim.world.setDiscoMode(true);
    this.sim.world.setTvOn(true, 'music');
    this.sim.soundFx.playDiscoBar({ forced: true });
    this.sim.soundFx.playClinkCheers({ forced: true });

    gavin.waypoints = [];
    gavin.onArrive = null;
    gavin.facing = -1;
    gavin.posture = 'party_watch_drink';
    gavin.mood = 'laugh';
    gavin.setSpeech("Love this tune — I'm no dancer tho! 🍻🕶️");
    gavin.setStatus('Watching Kandy & cats dance (drinking & smoking!)');
    gavin._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.facing = 1;
      kandy.posture = 'party_drink_smoke';
      kandy.mood = 'laugh';
      kandy.setSpeech('Leave the dancing to me & the cats, Gav!! 🕺🍻');
      kandy.setStatus('Dancing with Rani & Billie while Gavin watches!');
      kandy._dirtyPose = true;
    }

    this.sim.world.spawnParticles(844, 520, 'note', 5);
    this.sim.world.spawnParticles(750, 560, 'smoke', 3);
    this.sim.world.spawnParticles(938, 560, 'smoke', 3);
  }

  _startGavinDrunkCrawlOut() {
    const kandy = this.sim.kandy;
    const gavin = this.activeVisitor;
    if (!gavin) {
      this._finishVisit();
      return;
    }

    // Turn OFF disco music & lights and release dancing/hiding pets cleanly!
    this.sim.world.setDiscoMode(false);
    this._releaseGavinPartyPets();

    this.phase = 'gavin_drunk_crawl';
    this.phaseTimer = 9.5; // Watchdog guarantees Gavin finishes crawling out!
    this._tick = 0;

    // Open the KANDY Front Door as Kandy staggers over drunkenly!
    this.sim.world.setDoorOpen('front', true);
    this.sim.soundFx.playDoorOpen({ forced: true });

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.facing = 1;
      kandy.posture = 'drunk_wander';
      kandy.setSpeech('Mind the step, Gav! *hic* 🍺');
      kandy.setStatus('Drunkenly seeing Gavin out!');
      kandy.walkToFloor(1056, 626, 78, () => {
        if (this.phase !== 'gavin_drunk_crawl') return;
        kandy.facing = 1;
        kandy.posture = 'drunk_wander';
        kandy.setSpeech("G'night mate... hic! 😵‍💫");
        kandy._dirtyPose = true;
      });
    }

    // COMEDY FINALE: Gavin drops to hands & knees (shades STILL on!) & crawls all the way to the front door!!
    gavin.facing = 1;
    gavin.holding = '';
    gavin.setSpeech('Crawling home... *hic* 🕶️');
    gavin.setStatus('Crawling drunkenly to the front door!');
    this.sim.soundFx.playHiccup({ forced: true });
    gavin.walkToFloor(1152, 578, 52, () => {
      if (this.activeVisitor) {
        this.activeVisitor.visible = false;
        this.activeVisitor.el.style.opacity = '0';
      }
      if (this.phase === 'gavin_drunk_crawl') {
        this._finishVisit();
      }
    }, 'drunk_crawl');
  }

  // =========================================================================
  // VISITOR #4: LACY 🌷 (Pretty Neighbour & Hope's Mum — High Five, Rani Storms Out Jealous,
  //   Raja & Billie Adore Her, Sofa/Armchair LEGO Flower to Take Home, Floor Jigsaw Puzzle!)
  // =========================================================================
  _triggerRaniJealousExitForLacy() {
    const rani = this.sim.cats.rani;
    if (!rani) return;

    // Clear any leftover door badges cleanly (NEVER interrupts Kandy!)
    this.sim.world.setRaniWaitingOutside('front', false);
    this.sim.world.setRaniWaitingOutside('back', false);
    this._lacyRaniCommentTimer = 0;

    const atm = global.BiddyBoo.atmosphere ? global.BiddyBoo.atmosphere.getState() : null;
    const isSnow = atm?.weather === 'snow';
    const isRain = atm?.weather === 'rain';

    if (!rani.visible) {
      // Rani was ALREADY outside — keep her outside until Lacy leaves, AND show her jealous remark on entry! (V1.22)
      rani.inSocialScript = true;
      rani.state = 'rani_avoiding_lacy';
      const outsideRemark = isSnow
        ? "Pretty Lacy's inside?! Staying in the snow!! 👑❄️"
        : (isRain ? "Pretty Lacy's inside?! Staying in the rain!! 👑🌧️" : "Pretty Lacy's inside?! Staying out till she leaves!! 👑😤");
      rani.setSpeech(outsideRemark);
      rani.setStatus('Staying outside — jealous of pretty Lacy! 👑');
      this.sim.world.setRaniWaitingOutside('front', true, outsideRemark);
      this._lacyRaniCommentTimer = 4.6;
      this.sim.soundFx.playLoudMeow('rani', { forced: true });
      return;
    }

    // Clear any stale multi-pet social script involving Rani so nothing can overwrite her jealous exit!
    if (this.sim.activeSocialScript && ['raja_bothers_rani', 'billie_greets_rani', 'milo_scared_by_rani'].includes(this.sim.activeSocialScript.name)) {
      for (const cid of ['rani', 'raja', 'billie', 'milo']) {
        const c = this.sim.cats[cid];
        if (c && c.inSocialScript && c.state !== 'held_by_visitor') {
          c.inSocialScript = false;
          c.setSpeech('');
        }
      }
      this.sim.activeSocialScript = null;
    }

    // Rani is INSIDE — she ALWAYS leaves when pretty Lacy arrives, EVEN in rain or snow,
    // clearly explaining WHY she's leaving, WITHOUT interrupting Kandy to open the door! (V1.22)
    rani.inSocialScript = true;
    rani.releaseSpot();
    rani.waypoints = [];
    rani.onArrive = null;
    rani.jumpData = null;

    const exitSpeech = isSnow
      ? "Snow?! Still leaving — Lacy's too pretty!! 👑❄️"
      : (isRain ? "Rain?! Still leaving — Lacy's too pretty!! 👑🌧️" : "HMPH! Lacy's too pretty! I'm leaving!! 👑😤");
    const exitStatus = isSnow
      ? 'Storming out into snow — jealous of pretty Lacy! 👑❄️'
      : (isRain ? 'Storming out into rain — jealous of pretty Lacy! 👑🌧️' : 'Storming out — jealous of pretty Lacy! 👑');
    rani.setSpeech(exitSpeech);
    rani.setStatus(exitStatus);
    this.sim.soundFx.playLoudMeow('rani', { forced: true });
    this.sim.world.spawnBurst(rani.x, rani.y - 135, isSnow ? 'TOO PRETTY! ❄️👑' : (isRain ? 'TOO PRETTY! 🌧️👑' : 'TOO PRETTY! 👑'), '#ffe57f');

    // Use the already-open KANDY Front Door (or kitchen back door if she's over in the kitchen) — Kandy NEVER interrupted!
    const useBack = rani.x < 430;
    const exitPt = useBack ? { x: 112, y: 646 } : { x: 1150, y: 580 };
    if (!useBack) {
      this._raniExitingFrontDoor = true;
      this.sim.world.setDoorOpen('front', true);
    }

    rani.ensureOnFloor(() => {
      if (this.activeId !== 'lacy' || this.phase === 'idle') {
        this._raniExitingFrontDoor = false;
        rani.inSocialScript = false;
        return;
      }
      if (useBack) this.sim.world.setDoorOpen('back', true);
      else this.sim.world.setDoorOpen('front', true);
      rani.walkToFloor(exitPt.x, exitPt.y, 'run', () => {
        if (useBack) {
          this.sim.world.setDoorOpen('back', false);
        } else {
          this._raniExitingFrontDoor = false;
          if (this._lacyEnteredFrontDoor && !this.isUsingFrontDoor()) {
            this.sim.world.setDoorOpen('front', false);
            this.sim.soundFx.playDoorClose();
          }
        }
        if (this.activeId !== 'lacy' || this.phase === 'idle') {
          rani.inSocialScript = false;
          return;
        }
        rani.visible = false;
        rani.el.style.opacity = '0';
        rani.state = 'rani_avoiding_lacy';
        rani.setSpeech('');
        rani.setStatus('Left house — jealous of pretty Lacy! 👑');
      });
      // Keep Rani's clear jealous explanation displayed while she storms straight out the door!
      rani.setSpeech(exitSpeech);
    });
  }

  _returnRaniAfterLacyLeaves() {
    this._raniExitingFrontDoor = false;
    this._lacyRaniCommentTimer = 0;
    // Only returns AFTER Lacy has left — slips right back in WITHOUT interrupting Kandy and remarks "Has she gone!" (V1.22)
    this.sim.returnRaniFromLacyCleanly?.();
  }

  _startLacyHighFive() {
    const kandy = this.sim.kandy;
    const lacy = this.activeVisitor;
    if (!kandy || !lacy) return;

    if (!this._raniExitingFrontDoor) {
      this.sim.world.setDoorOpen('front', false);
    }
    this.phase = 'lacy_high_five';
    this.phaseTimer = LACY_HIGH_FIVE_SECONDS;
    this._tick = 0;

    lacy.waypoints = [];
    lacy.onArrive = null;
    lacy.facing = -1;
    lacy.posture = 'stand';
    lacy.setSpeech('High five, Kandy!! 🙌');
    lacy.setStatus('High-fiving Kandy hello! 🙌');
    lacy._dirtyPose = true;

    if (kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.walkToFloor(942, 656, 155, () => {
        if (this.phase !== 'lacy_high_five') return;
        kandy.facing = 1;
        kandy.posture = 'high_five';
        kandy.mood = 'laugh';
        kandy.setSpeech('Up top, Lacy!! 🙌');
        kandy.setStatus('High-fiving Lacy hello! 🙌');
        kandy._dirtyPose = true;

        lacy.facing = -1;
        lacy.posture = 'high_five';
        lacy.mood = 'laugh';
        lacy.setSpeech('HIGH FIVE!! ✨');
        lacy._dirtyPose = true;

        this.sim.soundFx.playHighFive({ forced: true });
        this.sim.world.spawnBurst(1002, 372, 'HIGH FIVE! ✨', '#ffe57f');
      });
    }
  }

  _startLacyPetLove() {
    const kandy = this.sim.kandy;
    const lacy = this.activeVisitor;
    if (!lacy) return;

    this.phase = 'lacy_pet_love';
    this.phaseTimer = LACY_PET_LOVE_SECONDS;
    this._tick = 0;
    this._cuddleCats = [];

    lacy.waypoints = [];
    lacy.onArrive = null;
    lacy.facing = -1;
    lacy.posture = 'pet_love';
    lacy.mood = 'laugh';
    lacy.setSpeech('Aww Raja & Billie!! I adore you!! ♥');
    lacy.setStatus('Cuddling adoring Raja & Billie! ♥');
    lacy._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.facing = 1;
      kandy.posture = 'stand';
      kandy.mood = 'fond';
      kandy.holding = 'thumbsup';
      kandy.setSpeech('Raja & Billie adore you, Lacy! ♥');
      kandy.setStatus('Watching Raja & Billie love Lacy');
      kandy._dirtyPose = true;
    }

    const summonCat = (cat, offsetX, speechText, statusText, sfxFn) => {
      if (!cat || !cat.visible || cat.inSocialScript || cat.isBusyOutsideOrDoor()) return;
      this._cuddleCats.push(cat);
      cat.inSocialScript = true;
      cat.ensureOnFloor(() => {
        if (this.phase !== 'lacy_pet_love') { cat.inSocialScript = false; return; }
        const pt = ROOM.clampToWalkableFloor(lacy.x + offsetX, lacy.y + 10);
        cat.setStatus('Running to adore Lacy! ♥');
        cat.walkToFloor(pt.x, pt.y, cat.id === 'raja' ? 'run' : 'walk', () => {
          if (this.phase !== 'lacy_pet_love') { cat.inSocialScript = false; return; }
          cat.state = 'being_petted';
          cat.waypoints = [];
          cat.onArrive = null;
          cat.speed = 0;
          cat.currentVel = 0;
          cat.facing = lacy.x >= cat.x ? 1 : -1;
          cat.posture = 'sit';
          cat.mood = cat.id === 'billie' ? 'greet' : 'happy';
          cat.setSpeech(speechText);
          cat.setStatus(statusText);
          cat._dirtyPose = true;
          sfxFn();
          this.sim.world.spawnParticles(cat.x, cat.y - 58, 'heart', 4);
        });
      });
    };

    summonCat(this.sim.cats.raja, -68, 'prrr-ip ♥♥', 'Adoring Lacy! ♥', () => this.sim.soundFx.playChirp('raja'));
    summonCat(this.sim.cats.billie, 68, 'mrow ♥♥♥', 'Adoring Lacy! ♥', () => this.sim.soundFx.playPurr('billie'));
  }

  _startLacyMoveToLego() {
    this._releaseCuddleCats();
    const kandy = this.sim.kandy;
    const lacy = this.activeVisitor;
    if (!lacy) return;

    this.phase = 'lacy_move_lego';
    this.phaseTimer = 8.0;
    this._hopeReady = false;
    this._kandyReady = false;

    this._furnitureReserved = true;
    this.sim.clearFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);

    const sofaSpot = ROOM.KANDY_SPOTS.sofa_maggie;
    const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;

    lacy.setSpeech("Let's make a LEGO flower! 🌷");
    lacy.setStatus('Heading to sofa to build a LEGO flower');
    lacy.walkToFloor(sofaSpot.x, sofaSpot.y, 130, () => {
      if (this.phase !== 'lacy_move_lego') return;
      this._hopeReady = true;
      lacy.x = sofaSpot.x; lacy.y = sofaSpot.y;
      lacy.scale = ROOM.depthScale(lacy.y) * (lacy.profile.scale || 0.94);
      lacy.facing = sofaSpot.facing;
      lacy.posture = 'sofa_lego';
      lacy.legoStage = 'build';
      lacy._dirtyPose = true;
      if (this._kandyReady) this._beginLacySofaLego();
    });

    if (kandy && kandy.flushQueuedDoorRequest()) return;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech('Got the LEGO flower kit! 🌷');
      kandy.setStatus('Heading to armchair with LEGO bricks');
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 138, () => {
        if (this.phase !== 'lacy_move_lego') return;
        this._kandyReady = true;
        kandy.x = chairSpot.x; kandy.y = chairSpot.y;
        kandy.scale = ROOM.depthScale(kandy.y);
        kandy.facing = chairSpot.facing;
        kandy.posture = 'armchair_lego';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginLacySofaLego();
      });
    }
  }

  _beginLacySofaLego() {
    const kandy = this.sim.kandy;
    const lacy = this.activeVisitor;
    if (!lacy) return;

    const sofaSpot = ROOM.KANDY_SPOTS.sofa_maggie;
    const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;

    this.phase = 'lacy_sofa_lego';
    this.phaseTimer = LACY_LEGO_SECONDS; // 15 seconds building LEGO flower + chatting about Hope & retirement!
    this._beatIdx = 0;
    this._tick = 0;

    this._furnitureReserved = true;
    this.sim.clearFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);

    lacy.waypoints = [];
    lacy.onArrive = null;
    lacy.x = sofaSpot.x; lacy.y = sofaSpot.y;
    lacy.scale = ROOM.depthScale(lacy.y) * (lacy.profile.scale || 0.94);
    lacy.facing = sofaSpot.facing;
    lacy.posture = 'sofa_lego';
    lacy.legoStage = 'build';
    lacy.mood = 'laugh';
    lacy.setSpeech("Let's build this LEGO flower!! 🌷");
    lacy.setStatus('Making a LEGO flower with Kandy! 🌷');
    lacy._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.x = chairSpot.x; kandy.y = chairSpot.y;
      kandy.scale = ROOM.depthScale(kandy.y);
      kandy.facing = chairSpot.facing;
      kandy.posture = 'armchair_lego';
      kandy.mood = 'laugh';
      kandy.setSpeech('Pass the pink petals, Lacy! 🧱');
      kandy.setStatus('Making a LEGO flower with Lacy! 🌷');
      kandy._dirtyPose = true;
    }

    this.sim.soundFx.playLegoClick({ forced: true });
  }

  _startLacyMoveToPuzzle() {
    const kandy = this.sim.kandy;
    const lacy = this.activeVisitor;
    if (!lacy) return;

    if (this._furnitureReserved) {
      this._furnitureReserved = false;
      this.sim.releaseFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);
    }

    this.phase = 'lacy_move_puzzle';
    this.phaseTimer = 7.0;
    this._hopeReady = false;
    this._kandyReady = false;

    lacy.holding = 'lego_flower';
    lacy.legoStage = 'done';
    lacy.setSpeech('Jigsaw puzzle on the floor! 🧩');
    lacy.setStatus('Heading to floor for a jigsaw puzzle');
    lacy.walkToFloor(916, 696, 130, () => {
      if (this.phase !== 'lacy_move_puzzle') return;
      this._hopeReady = true;
      lacy.facing = -1;
      lacy.posture = 'floor_puzzle';
      lacy._dirtyPose = true;
      if (this._kandyReady) this._beginLacyFloorPuzzle();
    });

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech("Let's do the jigsaw!! 🧩");
      kandy.setStatus('Setting out floor jigsaw puzzle');
      kandy.walkToFloor(756, 696, 138, () => {
        if (this.phase !== 'lacy_move_puzzle') return;
        this._kandyReady = true;
        kandy.facing = 1;
        kandy.posture = 'floor_puzzle';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginLacyFloorPuzzle();
      });
    }
  }

  _beginLacyFloorPuzzle() {
    const kandy = this.sim.kandy;
    const lacy = this.activeVisitor;
    if (!lacy) return;

    this.phase = 'lacy_floor_puzzle';
    this.phaseTimer = LACY_PUZZLE_SECONDS; // 15 seconds floor jigsaw puzzle + Hope & retired banter!
    this._beatIdx = 0;
    this._tick = 0;

    this.sim.world.setFloorPuzzle(true);

    lacy.waypoints = [];
    lacy.onArrive = null;
    lacy.x = 916; lacy.y = 696;
    lacy.scale = ROOM.depthScale(lacy.y) * (lacy.profile.scale || 0.94);
    lacy.facing = -1;
    lacy.posture = 'floor_puzzle';
    lacy.mood = 'laugh';
    lacy.setSpeech('Oooh a corner piece!! 🧩');
    lacy.setStatus('Doing a floor jigsaw puzzle with Kandy! 🧩');
    lacy._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.x = 756; kandy.y = 696;
      kandy.scale = ROOM.depthScale(kandy.y);
      kandy.facing = 1;
      kandy.posture = 'floor_puzzle';
      kandy.mood = 'laugh';
      kandy.setSpeech('Nice find, Lacy!! ✨');
      kandy.setStatus('Doing a floor jigsaw puzzle with Lacy! 🧩');
      kandy._dirtyPose = true;
    }

    this.sim.soundFx.playLegoClick({ forced: true });
  }

  _startLacyGoodbyeWithFlower() {
    this._releaseCuddleCats();
    this.sim.world.setFloorPuzzle(false);
    if (this._furnitureReserved) {
      this._furnitureReserved = false;
      this.sim.releaseFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);
    }

    const kandy = this.sim.kandy;
    const lacy = this.activeVisitor;
    if (!lacy) return;

    this.phase = 'move_exit';
    this.phaseTimer = 7.0;
    this._hopeReady = false;
    this._kandyReady = false;

    // Lacy proudly carries her completed LEGO flower home every time she leaves!!
    lacy.holding = 'lego_flower';
    lacy.legoStage = 'done';
    lacy.setSpeech('Taking my LEGO flower home! 🌷');
    lacy.setStatus('Taking her LEGO flower home! 🌷');
    lacy.walkToFloor(1112, 612, 134, () => {
      if (this.phase !== 'move_exit') return;
      this._hopeReady = true;
      lacy.facing = 1;
      lacy.posture = 'stand';
      lacy._dirtyPose = true;
      if (this._kandyReady) this._beginLeavingDoor();
    });

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech('Bye Lacy! Enjoy work tomorrow! 😂');
      kandy.setStatus('Walking Lacy to the door');
      const sp = ROOM.KANDY_SPOTS.front_door_service;
      kandy.walkToFloor(sp.x, sp.y, 142, () => {
        if (this.phase !== 'move_exit') return;
        this._kandyReady = true;
        kandy.facing = 1;
        kandy.posture = 'stand';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginLeavingDoor();
      });
    }
  }

  // =========================================================================
  // VISITOR #5: SUKY 🪷 (Kandy's 60-Year-Old Sister in Pink Indian Sari —
  //   Jumps Startled Around Pets, Loves Cleaning & Tidying, Sofa Wine Chat
  //   Missing Mum & Dad, & Always Trying to Arrange Kandy a Marriage!)
  // =========================================================================
  _updateSukyPetStartle(dt) {
    if (this.activeId !== 'suky' || !this.activeVisitor || !this.activeVisitor.visible) return;
    if (this.phase === 'idle' || this.phase === 'ringing' || this.phase === 'leaving') return;

    const suky = this.activeVisitor;
    if (this._sukyStartleCooldown > 0) this._sukyStartleCooldown -= dt;

    // Recover smoothly from an active jump startle!
    if (this._sukyStartleTimer > 0) {
      this._sukyStartleTimer -= dt;
      if (this._sukyStartleTimer <= 0) {
        if (this.phase === 'suky_sofa_wine') {
          suky.posture = 'sofa_wine';
          suky.mood = this._sukySavedMood || 'fond';
        } else {
          suky.posture = suky.waypoints.length > 0 ? 'walk' : (this._sukySavedPosture || 'stand');
          suky.mood = this._sukySavedMood || 'happy';
        }
        if (this._sukySavedStatus) suky.setStatus(this._sukySavedStatus);
        suky._dirtyPose = true;
      }
      return;
    }

    if (this._sukyStartleCooldown > 0) return;

    // Scan Milo & all 3 cats — Suky isn't animal-friendly and jumps whenever any pet gets close!
    const isSeated = this.phase === 'suky_sofa_wine';
    // Keep the tender heartfelt Mum & Dad wine conversation respectful & uninterrupted!
    if (isSeated && (this._beatIdx === 1 || this._beatIdx === 2)) return;
    const triggerDist = isSeated ? 78 : 118;
    let closestPet = null;
    let bestDist = triggerDist;
    for (const cid of ['milo', 'rani', 'raja', 'billie']) {
      const pet = this.sim.cats[cid];
      if (!pet || !pet.visible) continue;
      if (pet.state === 'held_by_visitor' || pet.state === 'rani_avoiding_lacy' || pet.posture === 'sofa_hide' || pet.underBlanket) continue;
      const d = Math.hypot(pet.x - suky.x, pet.y - suky.y);
      if (d < bestDist) {
        bestDist = d;
        closestPet = pet;
      }
    }

    if (!closestPet) return;

    this._sukyStartleCount += 1;
    this._sukySavedPosture = suky.posture;
    this._sukySavedMood = suky.mood;
    this._sukySavedStatus = suky.statusText;
    this._sukyStartleTimer = isSeated ? 1.1 : 1.3;
    this._sukyStartleCooldown = isSeated ? 7.5 : 6.2;

    const linesByPet = {
      milo: 'EEK!! Milo!! Watch my sari!! 😱',
      rani: 'WHOA!! Keep that cat back!! 😱',
      raja: 'EEK!! Too close, kitty!! 🐾',
      billie: 'AAH!! A big black cat!! 😱',
    };

    if (isSeated) {
      suky.mood = 'startled';
      suky.setSpeech('EEK!! Watch my silk sari!! 😱');
      suky.setStatus('Startled — pet walked past her sari! 😱');
    } else {
      suky.posture = 'pet_startle';
      suky.mood = 'startled';
      suky.setSpeech(linesByPet[closestPet.id] || 'EEK!! Animal alert!! 😱');
      suky.setStatus(`Jumping startled — ${closestPet.profile.name} got close! 😱`);
    }
    suky._dirtyPose = true;

    this.sim.soundFx.playStartleJump({ forced: true });
    this.sim.world.spawnBurst(suky.x, suky.y - 252, 'EEK! 🐾', '#ffe57f');

    const kandy = this.sim.kandy;
    if (kandy && kandy.state === 'hosting_visitor' && this.phase !== 'suky_sofa_wine') {
      kandy.setSpeech("Haha relax sis, they're harmless! 😂");
    }
  }

  _startSukyGreeting() {
    const kandy = this.sim.kandy;
    const suky = this.activeVisitor;
    if (!kandy || !suky) return;

    this.sim.world.setDoorOpen('front', false);
    this.phase = 'suky_greet';
    this.phaseTimer = SUKY_GREET_SECONDS;
    this._tick = 0;

    suky.waypoints = [];
    suky.onArrive = null;
    suky.facing = -1;
    suky.posture = 'stand';
    suky.setSpeech('Lovely to see you, brother! ♥');
    suky.setStatus('Hugging Kandy hello! 🪷');
    suky._dirtyPose = true;

    if (kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.walkToFloor(982, 656, 148, () => {
        if (this.phase !== 'suky_greet') return;
        kandy.facing = 1;
        kandy.posture = 'hug';
        kandy.mood = 'fond';
        kandy.setSpeech('Single and Happy, Suky!! ♥');
        kandy.setStatus('Hugging sister Suky hello! ♥');
        kandy._dirtyPose = true;

        suky.facing = -1;
        suky.posture = 'hug';
        suky.mood = 'laugh';
        suky.setSpeech('Still single, Kandy?! 😂🪷');
        suky._dirtyPose = true;

        this.sim.world.spawnParticles(1012, 520, 'heart', 5);
      });
    }
  }

  _startSukyMoveToClean() {
    const kandy = this.sim.kandy;
    const suky = this.activeVisitor;
    if (!suky) return;

    this.phase = 'suky_move_clean';
    this.phaseTimer = 7.0;
    this._hopeReady = false;
    this._kandyReady = false;

    suky.holding = 'duster';
    suky.setSpeech('Honestly Kandy, let me tidy up! ✨');
    suky.setStatus('Grabbing her feather duster to tidy up!');
    suky.walkToFloor(908, 672, 134, () => {
      if (this.phase !== 'suky_move_clean') return;
      this._hopeReady = true;
      suky.facing = -1;
      suky.posture = 'clean_tidy';
      suky._dirtyPose = true;
      if (this._kandyReady) this._beginSukyCleaning();
    });

    if (kandy && kandy.flushQueuedDoorRequest()) return;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech('Sis, stop cleaning & sit down! 😂');
      kandy.setStatus('Watching Suky tidy the house');
      kandy.walkToFloor(772, 686, 136, () => {
        if (this.phase !== 'suky_move_clean') return;
        this._kandyReady = true;
        kandy.facing = 1;
        kandy.posture = 'stand';
        kandy.holding = 'thumbsup';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginSukyCleaning();
      });
    }
  }

  _beginSukyCleaning() {
    const kandy = this.sim.kandy;
    const suky = this.activeVisitor;
    if (!suky) return;

    this.phase = 'suky_cleaning';
    this.phaseTimer = SUKY_CLEAN_SECONDS; // 15s cleaning & tidying (+ auto-tidies any knocked props!)
    this._beatIdx = 0;
    this._tick = 0;

    suky.waypoints = [];
    suky.onArrive = null;
    suky.holding = 'duster';
    suky.facing = -1;
    suky.posture = 'clean_tidy';
    suky.mood = 'happy';
    suky.setSpeech('Dusting & tidying this place! ✨');
    suky.setStatus('Cleaning & tidying Kandy’s house! ✨');
    suky._dirtyPose = true;

    // Suky genuinely tidies any knocked-over mugs/remotes/trophies right back upright!!
    if (this.sim.world.getKnockedCount() > 0) {
      this.sim.world.resetAllProps();
      this.sim.world.spawnBurst(832, 540, 'SPOTLESS! ✨', '#fff078');
    }
    this.sim.soundFx.playTidySparkle({ forced: true });
    this.sim.world.spawnParticles(860, 560, 'confetti', 6);

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.facing = 1;
      kandy.posture = 'stand';
      kandy.mood = 'laugh';
      kandy.setSpeech("You're a cleaning tornado, sis! 😂");
      kandy.setStatus('Laughing while Suky cleans & tidies');
      kandy._dirtyPose = true;
    }
  }

  _startSukyMoveToSofaWine() {
    const kandy = this.sim.kandy;
    const suky = this.activeVisitor;
    if (!suky) return;

    this.phase = 'suky_move_sofa';
    this.phaseTimer = 8.0;
    this._hopeReady = false;
    this._kandyReady = false;

    this._furnitureReserved = true;
    this.sim.clearFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);

    const sofaSpot = ROOM.KANDY_SPOTS.sofa_maggie;
    const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;

    suky.holding = 'wine';
    suky.setSpeech('Right, wine on the sofa now! 🍷');
    suky.setStatus('Heading to the sofa with red wine 🍷');
    suky.walkToFloor(sofaSpot.x, sofaSpot.y, 130, () => {
      if (this.phase !== 'suky_move_sofa') return;
      this._hopeReady = true;
      suky.x = sofaSpot.x; suky.y = sofaSpot.y;
      suky.scale = ROOM.depthScale(suky.y) * (suky.profile.scale || 0.94);
      suky.facing = sofaSpot.facing;
      suky.posture = 'sofa_wine';
      suky.mood = 'happy';
      suky._dirtyPose = true;
      if (this._kandyReady) this._beginSukySofaWine();
    });

    if (kandy && kandy.flushQueuedDoorRequest()) return;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech('Pouring two glasses of wine! 🍷');
      kandy.setStatus('Joining Suky for wine & a chat');
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 138, () => {
        if (this.phase !== 'suky_move_sofa') return;
        this._kandyReady = true;
        kandy.x = chairSpot.x; kandy.y = chairSpot.y;
        kandy.scale = ROOM.depthScale(kandy.y);
        kandy.facing = chairSpot.facing;
        kandy.posture = 'armchair_wine';
        kandy.mood = 'happy';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginSukySofaWine();
      });
    }
  }

  _beginSukySofaWine() {
    const kandy = this.sim.kandy;
    const suky = this.activeVisitor;
    if (!suky) return;

    const sofaSpot = ROOM.KANDY_SPOTS.sofa_maggie;
    const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;

    this.phase = 'suky_sofa_wine';
    this.phaseTimer = SUKY_SOFA_WINE_SECONDS; // 16s wine chat about late Mum & Dad + arranged marriage banter!
    this._beatIdx = 0;
    this._tick = 0;

    this._furnitureReserved = true;
    this.sim.clearFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);

    suky.waypoints = [];
    suky.onArrive = null;
    suky.x = sofaSpot.x; suky.y = sofaSpot.y;
    suky.scale = ROOM.depthScale(suky.y) * (suky.profile.scale || 0.94);
    suky.facing = sofaSpot.facing;
    suky.holding = 'wine';
    suky.posture = 'sofa_wine';
    suky.mood = 'happy';
    suky.setSpeech('Cheers brother! Missed you! 🍷');
    suky.setStatus('Drinking wine & chatting with Kandy 🍷');
    suky._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.x = chairSpot.x; kandy.y = chairSpot.y;
      kandy.scale = ROOM.depthScale(kandy.y);
      kandy.facing = chairSpot.facing;
      kandy.posture = 'armchair_wine';
      kandy.mood = 'happy';
      kandy.setSpeech('Cheers Suky! Great to catch up! 🍷');
      kandy.setStatus('Drinking wine & reminiscing with Suky');
      kandy._dirtyPose = true;
    }

    this.sim.soundFx.playClinkCheers({ forced: true });
  }

  _startSukyGoodbye() {
    if (this._furnitureReserved) {
      this._furnitureReserved = false;
      this.sim.releaseFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);
    }

    const kandy = this.sim.kandy;
    const suky = this.activeVisitor;
    if (!suky) return;

    this.phase = 'move_exit';
    this.phaseTimer = 7.0;
    this._hopeReady = false;
    this._kandyReady = false;

    suky.holding = '';
    suky.setSpeech('Think about that nice girl! 💍😂');
    suky.setStatus('Heading to the front door');
    suky.walkToFloor(1112, 612, 134, () => {
      if (this.phase !== 'move_exit') return;
      this._hopeReady = true;
      suky.facing = 1;
      suky.posture = 'stand';
      suky._dirtyPose = true;
      if (this._kandyReady) this._beginLeavingDoor();
    });

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech('Haha still happily single, sis! 😂');
      kandy.setStatus('Walking Suky to the door');
      const sp = ROOM.KANDY_SPOTS.front_door_service;
      kandy.walkToFloor(sp.x, sp.y, 142, () => {
        if (this.phase !== 'move_exit') return;
        this._kandyReady = true;
        kandy.facing = 1;
        kandy.posture = 'stand';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginLeavingDoor();
      });
    }
  }

  // =========================================================================
  // VISITOR #6: MAX ⚒️ (Kandy's 24-Year-Old Godson & Maggie's Son —
  //   Japanese Bow Welcome, Ecstatic Milo Follows Him Everywhere, Friendly Cats,
  //   West Ham vs Man Utd TV Video Games & Marvel Avengers: Doomsday Movie Night!)
  // =========================================================================
  _updateMiloFollowingMax(dt) {
    if (this.activeId !== 'max' || !this._miloFollowingMax) return;
    if (!this.activeVisitor || !this.activeVisitor.visible) return;
    if (this.phase === 'idle' || this.phase === 'ringing' || this.phase === 'max_milo_reunion') return;

    const milo = this.sim.cats.milo;
    const max = this.activeVisitor;
    if (!milo) return;

    milo.visible = true;
    milo.el.style.opacity = '1';
    milo.inSocialScript = true;
    if (milo.underBlanket) milo.setUnderBlanket(false);

    this._miloFollowTick += dt;
    if (this._miloFollowTick < 0.4) return;
    this._miloFollowTick = 0;

    const isSeated = this.phase === 'max_gaming' || this.phase === 'max_marvel_movie';
    const target = isSeated
      ? ROOM.clampToWalkableFloor(max.x - 52, 706)
      : ROOM.clampToWalkableFloor(max.x - 58, max.y + 18);
    const dist = Math.hypot(milo.x - target.x, milo.y - target.y);

    if (dist > 54 && milo.state !== 'walking' && milo.state !== 'jumping') {
      milo.releaseSpot();
      milo.setStatus('Ecstatically following Max everywhere!! ♥');
      milo.walkToFloor(target.x, target.y, 'run', () => {
        if (!this._miloFollowingMax || this.activeId !== 'max') return;
        milo.state = 'following_max';
        milo.facing = max.x >= milo.x ? 1 : -1;
        milo.posture = 'sit';
        milo.mood = 'playful';
        milo.speed = 0;
        milo.currentVel = 0;
        milo.setSpeech(Math.random() < 0.5 ? 'MAX!! ♥' : 'ARF! ♥');
        milo.setStatus('Loyally beside Max!! ♥');
        milo._dirtyPose = true;
      });
    } else if (dist <= 54 && milo.state !== 'walking' && milo.state !== 'jumping') {
      milo.state = 'following_max';
      milo.facing = max.x >= milo.x ? 1 : -1;
      if (milo.posture !== 'sit' && milo.posture !== 'party_trick') {
        milo.posture = 'sit';
        milo.mood = 'playful';
        milo._dirtyPose = true;
      }
    }
  }

  _releaseMiloFromMax() {
    this._miloFollowingMax = false;
    const milo = this.sim.cats.milo;
    if (!milo) return;
    milo.inSocialScript = false;
    milo.visible = true;
    milo.el.style.opacity = '1';
    milo.waypoints = [];
    milo.onArrive = null;
    milo.state = 'action';
    milo.activeAction = 'sit';
    milo.posture = 'sit';
    milo.mood = 'happy';
    milo.facing = 1;
    milo.stateTimer = 2.6;
    milo.setSpeech('ARF! Bye Max! ♥');
    milo.setStatus('Waving goodbye to Max! ♥');
    milo._dirtyPose = true;
  }

  _startMaxJapaneseBow() {
    const kandy = this.sim.kandy;
    const max = this.activeVisitor;
    if (!kandy || !max) return;

    this.sim.world.setDoorOpen('front', false);
    this.phase = 'max_jp_bow';
    this.phaseTimer = MAX_BOW_SECONDS;
    this._tick = 0;

    max.waypoints = [];
    max.onArrive = null;
    max.facing = -1;
    max.posture = 'stand';
    max.setSpeech('Konnichiwa Kandy!! 🇯🇵');
    max.setStatus('Bowing Japanese style to Kandy! 🇯🇵');
    max._dirtyPose = true;

    if (kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.walkToFloor(922, 656, 150, () => {
        if (this.phase !== 'max_jp_bow') return;
        kandy.facing = 1;
        kandy.posture = 'jp_bow';
        kandy.mood = 'happy';
        kandy.setSpeech('Okaeri, Max-san!! Konnichiwa! 🇯🇵');
        kandy.setStatus('Welcoming Max Japanese style! 🇯🇵');
        kandy._dirtyPose = true;

        max.facing = -1;
        max.posture = 'jp_bow';
        max.mood = 'happy';
        max.setSpeech('Konnichiwa Kandy!! Back from Japan! 🇯🇵⚒️');
        max._dirtyPose = true;

        this.sim.soundFx.playJpChime({ forced: true });
        this.sim.world.spawnBurst(998, 286, 'KONNICHIWA! 🇯🇵', '#ffe0ee');
        this.sim.world.spawnParticles(998, 490, 'confetti', 10);
      });
    }
  }

  _startMaxMiloReunion() {
    const kandy = this.sim.kandy;
    const max = this.activeVisitor;
    const milo = this.sim.cats.milo;
    if (!max) return;

    this.phase = 'max_milo_reunion';
    this.phaseTimer = MAX_MILO_REUNION_SECONDS;
    this._tick = 0;
    this._miloFollowingMax = true;

    max.waypoints = [];
    max.onArrive = null;
    max.facing = -1;
    max.posture = 'pet_love';
    max.mood = 'laugh';
    max.setSpeech('MILO!! Missed you buddy!! ♥');
    max.setStatus('Ecstatic reunion with Milo!! ♥');
    max._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.facing = 1;
      kandy.posture = 'stand';
      kandy.mood = 'laugh';
      kandy.holding = 'thumbsup';
      kandy.setSpeech('Look how ecstatic Milo is!! ♥');
      kandy.setStatus('Watching ecstatic Milo greet Max');
      kandy._dirtyPose = true;
    }

    if (milo) {
      if (this.sim.activeSocialScript) {
        for (const cid of ['rani', 'raja', 'billie', 'milo']) {
          const c = this.sim.cats[cid];
          if (c && c.inSocialScript && c.state !== 'rani_outside_trip') {
            c.inSocialScript = false;
            c.setSpeech('');
          }
        }
        this.sim.activeSocialScript = null;
      }

      milo.inSocialScript = true;
      milo.visible = true;
      milo.el.style.opacity = '1';
      milo.setUnderBlanket(false);
      milo.releaseSpot();
      milo.waypoints = [];
      milo.onArrive = null;
      milo.jumpData = null;

      milo.setSpeech('MAX!! ARF ARF!! 🎀♥');
      milo.setStatus('Ecstatically sprinting to Max!! ♥');
      this.sim.soundFx.playHappyBark({ forced: true });

      const pt = ROOM.clampToWalkableFloor(max.x - 56, max.y + 12);
      milo.walkToFloor(pt.x, pt.y, 'run', () => {
        if (this.activeId !== 'max') return;
        milo.state = 'following_max';
        milo.facing = 1;
        milo.posture = 'party_trick';
        milo.mood = 'playful';
        milo.setSpeech('MAX IS HERE!! ARF!! ♥');
        milo.setStatus('Ecstatically following Max!! ♥');
        milo._dirtyPose = true;
        this.sim.soundFx.playHappyBark({ forced: true });
        this.sim.world.spawnParticles(milo.x, milo.y - 60, 'heart', 6);
      });
    }
  }

  _startMaxMoveToGame() {
    const kandy = this.sim.kandy;
    const max = this.activeVisitor;
    if (!max) return;

    this.phase = 'max_move_game';
    this.phaseTimer = 8.0;
    this._hopeReady = false;
    this._kandyReady = false;

    this._furnitureReserved = true;
    this.sim.clearFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);

    const sofaSpot = ROOM.KANDY_SPOTS.sofa_maggie;
    const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;

    max.setSpeech('TV gaming! West Ham vs Man Utd!! 🎮⚒️');
    max.setStatus('Heading to sofa for TV video games! 🎮');
    max.walkToFloor(sofaSpot.x, sofaSpot.y, 138, () => {
      if (this.phase !== 'max_move_game') return;
      this._hopeReady = true;
      max.x = sofaSpot.x; max.y = sofaSpot.y;
      max.scale = ROOM.depthScale(max.y) * (max.profile.scale || 1.03);
      max.facing = sofaSpot.facing;
      max.posture = 'sofa_game';
      max.mood = 'excited';
      max._dirtyPose = true;
      if (this._kandyReady) this._beginMaxGaming();
    });

    if (kandy && kandy.flushQueuedDoorRequest()) return;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech('Man Utd will crush you, Max!! 🔴🎮');
      kandy.setStatus('Grabbing controllers for TV gaming');
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 142, () => {
        if (this.phase !== 'max_move_game') return;
        this._kandyReady = true;
        kandy.x = chairSpot.x; kandy.y = chairSpot.y;
        kandy.scale = ROOM.depthScale(kandy.y);
        kandy.facing = chairSpot.facing;
        kandy.posture = 'armchair_game';
        kandy.mood = 'laugh';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginMaxGaming();
      });
    }
  }

  _beginMaxGaming() {
    const kandy = this.sim.kandy;
    const max = this.activeVisitor;
    if (!max) return;

    const sofaSpot = ROOM.KANDY_SPOTS.sofa_maggie;
    const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;

    this.phase = 'max_gaming';
    this.phaseTimer = MAX_GAME_SECONDS; // 15s TV video gaming + West Ham vs Man Utd rivalry!
    this._beatIdx = 0;
    this._tick = 0;

    this._furnitureReserved = true;
    this.sim.clearFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);
    this.sim.world.setTvOn(true, 'football');

    max.waypoints = [];
    max.onArrive = null;
    max.x = sofaSpot.x; max.y = sofaSpot.y;
    max.scale = ROOM.depthScale(max.y) * (max.profile.scale || 1.03);
    max.facing = sofaSpot.facing;
    max.posture = 'sofa_game';
    max.mood = 'excited';
    max.setSpeech('Come on you Irons!! ⚒️🎮');
    max.setStatus('Playing video games — West Ham vs Man Utd! 🎮');
    max._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.x = chairSpot.x; kandy.y = chairSpot.y;
      kandy.scale = ROOM.depthScale(kandy.y);
      kandy.facing = chairSpot.facing;
      kandy.posture = 'armchair_game';
      kandy.mood = 'laugh';
      kandy.setSpeech('GLORY GLORY MAN UTD!! 🔴🎮');
      kandy.setStatus('Playing video games & debating football with Max!');
      kandy._dirtyPose = true;
    }

    this.sim.soundFx.playGameBlip({ forced: true });
  }

  _beginMaxMarvelMovie() {
    const kandy = this.sim.kandy;
    const max = this.activeVisitor;
    if (!max) return;

    const sofaSpot = ROOM.KANDY_SPOTS.sofa_maggie;
    const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;

    this.phase = 'max_marvel_movie';
    this.phaseTimer = MAX_MOVIE_SECONDS; // 15s watching Marvel films & hyped for Avengers: Doomsday!
    this._beatIdx = 0;
    this._tick = 0;

    this._furnitureReserved = true;
    this.sim.world.setTvOn(true, 'superheroes');

    max.waypoints = [];
    max.onArrive = null;
    max.x = sofaSpot.x; max.y = sofaSpot.y;
    max.scale = ROOM.depthScale(max.y) * (max.profile.scale || 1.03);
    max.facing = sofaSpot.facing;
    max.posture = 'sofa_movie';
    max.mood = 'laugh';
    max.setSpeech('Marvel movie marathon time!! 🍿🎬');
    max.setStatus('Watching Marvel films — hyped for Doomsday! 🎬');
    max._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.x = chairSpot.x; kandy.y = chairSpot.y;
      kandy.scale = ROOM.depthScale(kandy.y);
      kandy.facing = chairSpot.facing;
      kandy.posture = 'armchair_movie';
      kandy.mood = 'laugh';
      kandy.setSpeech('Popcorn ready! Love Marvel! 🍿✨');
      kandy.setStatus('Watching Marvel films with Max! 🎬');
      kandy._dirtyPose = true;
    }

    this.sim.soundFx.playHeroChime({ forced: true });
  }

  _startMaxGoodbye() {
    if (this._furnitureReserved) {
      this._furnitureReserved = false;
      this.sim.releaseFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);
    }
    this.sim.world.setTvOn(false);

    const kandy = this.sim.kandy;
    const max = this.activeVisitor;
    if (!max) return;

    this.phase = 'move_exit';
    this.phaseTimer = 7.0;
    this._hopeReady = false;
    this._kandyReady = false;

    max.setSpeech('Mata ne, Kandy!! Bye Milo!! 🇯🇵⚒️');
    max.setStatus('Heading to the front door with Milo!');
    max.walkToFloor(1112, 612, 138, () => {
      if (this.phase !== 'move_exit') return;
      this._hopeReady = true;
      max.facing = 1;
      max.posture = 'stand';
      max._dirtyPose = true;
      if (this._kandyReady) this._beginLeavingDoor();
    });

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech('Safe trip to Japan, Max-san! 🔴♥');
      kandy.setStatus('Walking godson Max to the door');
      const sp = ROOM.KANDY_SPOTS.front_door_service;
      kandy.walkToFloor(sp.x, sp.y, 144, () => {
        if (this.phase !== 'move_exit') return;
        this._kandyReady = true;
        kandy.facing = 1;
        kandy.posture = 'stand';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginLeavingDoor();
      });
    }
  }

  // =========================================================================
  // VISITOR #1: HOPE 🦋 (Excited Jump, 15s Cards, Cuddle Pile, 15s VR Co-Op!)
  // =========================================================================
  _triggerHopePetReactionsOnArrival() {
    const rani = this.sim.cats.rani;
    const milo = this.sim.cats.milo;
    if (rani && rani.visible && !rani.inSocialScript && !rani.isBusyOutsideOrDoor() && rani.x > 520) {
      rani.setSpeech('Too bouncy! 👑');
      rani.setStatus('Keeping away from Hope');
      const safeSpot = rani.isSpotFree('fridge_top') ? 'fridge_top' : (rani.isSpotFree('kitchen_counter') ? 'kitchen_counter' : 'kitchen_floor');
      rani.goToSpot(safeSpot, 'sit', 'walk');
    }
    if (milo && milo.visible && !milo.inSocialScript && milo.posture !== 'sofa_hide') {
      milo.mood = 'wary';
      milo.setSpeech('ulp!');
      milo.setStatus('Keeping away from Hope!');
      milo.ensureOnFloor(() => {
        milo.walkToFloor(rand(220, 420), rand(610, 685), 'run', () => {
          milo.startSpotAction({ label: 'Kitchen corner' }, 'sit');
        });
      });
    }
  }

  _startExcitedJumpGreeting() {
    const kandy = this.sim.kandy;
    const hope = this.activeVisitor;
    if (!kandy || !hope) return;

    this.sim.world.setDoorOpen('front', false);
    this.phase = 'jump_greet';
    this.phaseTimer = JUMP_GREET_SECONDS;
    this._tick = 0;

    hope.waypoints = [];
    hope.onArrive = null;
    hope.facing = -1;
    hope.posture = 'jump_excited';
    hope.mood = 'excited';
    hope.cardStage = '';
    hope.setSpeech('YAY!! KANDY!! ✨');
    hope.setStatus('Jumping excited with Kandy!');
    this.sim.world.spawnParticles(1056, 548, 'confetti', 8);
    if (this.sim.soundFx.playPortalOpen) this.sim.soundFx.playPortalOpen();
    hope._dirtyPose = true;

    if (kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.walkToFloor(950, 668, 170, () => {
        if (this.phase !== 'jump_greet') return;
        kandy.facing = 1;
        kandy.posture = 'jump_excited';
        kandy.mood = 'laugh';
        kandy.cardStage = '';
        kandy.setSpeech('HOPE IS HERE!! 🎉');
        kandy.setStatus('Jumping excited with Hope!');
        kandy._dirtyPose = true;
        this.sim.world.spawnParticles(1006, 528, 'confetti', 10);
      });
    }
  }

  _startMoveToCards() {
    const kandy = this.sim.kandy;
    const hope = this.activeVisitor;
    if (!kandy || !hope) return;

    this.phase = 'move_cards';
    this.phaseTimer = 6.5;
    this._hopeReady = false;
    this._kandyReady = false;

    hope.setSpeech("Let's open cards! ✨");
    hope.setStatus('Heading to open trading cards!');
    hope.walkToFloor(886, 696, 158, () => {
      if (this.phase !== 'move_cards') return;
      this._hopeReady = true;
      hope.facing = -1;
      hope.posture = 'stand';
      hope.holding = 'peace';
      hope.setSpeech('Ready to rip packs!! ✨');
      hope._dirtyPose = true;
      if (this._kandyReady) this._beginOpenCardsAction();
    });

    if (kandy.flushQueuedDoorRequest()) return;

    if (kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech('Grab the packs! ✨');
      kandy.setStatus('Getting trading card packs!');
      kandy.walkToFloor(744, 696, 152, () => {
        if (this.phase !== 'move_cards') return;
        this._kandyReady = true;
        kandy.facing = 1;
        kandy.posture = 'stand';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginOpenCardsAction();
      });
    }
  }

  _beginOpenCardsAction() {
    const kandy = this.sim.kandy;
    const hope = this.activeVisitor;
    if (!hope) return;

    this.phase = 'open_cards';
    this.phaseTimer = CARD_ACTION_SECONDS; // Exact 15 seconds!
    this._beatIdx = 0;

    hope.waypoints = [];
    hope.onArrive = null;
    hope.facing = -1;
    hope.posture = 'open_cards';
    hope.mood = 'excited';
    hope.holding = '';
    hope.cardStage = 'rip';
    hope.setSpeech('Ooh numbered card!! 🦋');
    hope.setStatus('Opening trading cards with Kandy!');
    hope._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.facing = 1;
      kandy.posture = 'open_cards';
      kandy.mood = 'laugh';
      kandy.holding = '';
      kandy.cardStage = 'rip';
      kandy.setSpeech('Ripping Marvel packs!! ✨');
      kandy.setStatus('Opening trading cards with Hope!');
      kandy._dirtyPose = true;
    }

    this.sim.soundFx.playCardRip({ forced: true });
    this.sim.world.spawnParticles(815, 565, 'confetti', 8);
  }

  _startCatCuddlePile() {
    const kandy = this.sim.kandy;
    const hope = this.activeVisitor;
    if (!hope) return;

    this.phase = 'cuddle_pile';
    this.phaseTimer = CUDDLE_PILE_SECONDS;
    this._tick = 0;
    this._cuddleCats = [];

    hope.waypoints = [];
    hope.onArrive = null;
    hope.facing = -1;
    hope.posture = 'pet_love';
    hope.mood = 'laugh';
    hope.cardStage = '';
    hope.holding = '';
    hope.setSpeech('Aww Raja & Billie!! ♥');
    hope.setStatus('Smothered with love by Raja & Billie!');
    hope._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.facing = 1;
      kandy.posture = 'stand';
      kandy.mood = 'fond';
      kandy.cardStage = '';
      kandy.holding = 'thumbsup';
      kandy.setSpeech('They adore you, Hope! ♥');
      kandy.setStatus('Watching Raja & Billie love Hope');
      kandy._dirtyPose = true;
    }

    const raja = this.sim.cats.raja;
    const billie = this.sim.cats.billie;

    const summonCat = (cat, offsetX, speechText, statusText, sfxFn) => {
      if (!cat || !cat.visible || cat.inSocialScript || cat.isBusyOutsideOrDoor()) return;
      this._cuddleCats.push(cat);
      cat.inSocialScript = true;
      cat.ensureOnFloor(() => {
        if (this.phase !== 'cuddle_pile') {
          cat.inSocialScript = false;
          return;
        }
        const pt = ROOM.clampToWalkableFloor(hope.x + offsetX, hope.y + 8);
        cat.setStatus('Running to smother Hope with love! ♥');
        cat.walkToFloor(pt.x, pt.y, cat.id === 'raja' ? 'run' : 'walk', () => {
          if (this.phase !== 'cuddle_pile') {
            cat.inSocialScript = false;
            return;
          }
          cat.state = 'being_petted';
          cat.waypoints = [];
          cat.onArrive = null;
          cat.speed = 0;
          cat.currentVel = 0;
          cat.facing = hope.x >= cat.x ? 1 : -1;
          cat.posture = 'sit';
          cat.mood = cat.id === 'billie' ? 'greet' : 'happy';
          cat.setSpeech(speechText);
          cat.setStatus(statusText);
          cat._dirtyPose = true;
          sfxFn();
          this.sim.world.spawnParticles(cat.x, cat.y - 58, 'heart', 4);
        });
      });
    };

    summonCat(raja, -68, 'prrr-ip ♥♥', 'Smothering Hope with love! ♥', () => this.sim.soundFx.playChirp('raja'));
    summonCat(billie, 70, 'mrow ♥♥♥', 'Purring all over Hope! ♥', () => this.sim.soundFx.playPurr('billie'));
  }

  _releaseCuddleCats() {
    for (const cat of this._cuddleCats) {
      cat.inSocialScript = false;
      if (cat.state === 'being_petted') {
        cat.setSpeech('');
        cat.state = 'idle';
        cat.stateTimer = rand(0.9, 2.0);
      }
    }
    this._cuddleCats = [];
  }

  _startMoveToVr() {
    this._releaseCuddleCats();
    const kandy = this.sim.kandy;
    const hope = this.activeVisitor;
    if (!hope) return;

    this.phase = 'move_vr';
    this.phaseTimer = 6.5;
    this._hopeReady = false;
    this._kandyReady = false;

    hope.setSpeech('VR HEADSET TIME!! 🥽');
    hope.setStatus('Getting ready for VR!');
    hope.walkToFloor(882, 704, 155, () => {
      if (this.phase !== 'move_vr') return;
      this._hopeReady = true;
      hope.facing = -1;
      hope.posture = 'stand';
      hope._dirtyPose = true;
      if (this._kandyReady) this._beginVrPlayAction();
    });

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.setSpeech('VR co-op time! 🥽');
      kandy.setStatus('Grabbing the VR headsets!');
      kandy.walkToFloor(746, 704, 148, () => {
        if (this.phase !== 'move_vr') return;
        this._kandyReady = true;
        kandy.facing = 1;
        kandy.posture = 'stand';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginVrPlayAction();
      });
    }
  }

  _beginVrPlayAction() {
    const kandy = this.sim.kandy;
    const hope = this.activeVisitor;
    if (!hope) return;

    this.phase = 'vr_play';
    this.phaseTimer = VR_ACTION_SECONDS; // Exact 15 seconds!
    this._beatIdx = 0;

    hope.waypoints = [];
    hope.onArrive = null;
    hope.facing = -1;
    hope.posture = 'vr_play';
    hope.mood = 'excited';
    hope.cardStage = '';
    hope.setSpeech("WHOA!! I'M IN!! 🥽");
    hope.setStatus('Playing VR headset with Kandy!');
    hope._dirtyPose = true;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.facing = 1;
      kandy.posture = 'vr_play';
      kandy.mood = 'laugh';
      kandy.cardStage = '';
      kandy.setSpeech('VR CO-OP!! 🥽✨');
      kandy.setStatus('Playing VR headset with Hope!');
      kandy._dirtyPose = true;
    }

    this.sim.soundFx.playVrWhoosh({ forced: true });
    this.sim.world.spawnParticles(815, 575, 'bubble', 5);
  }

  _startGoodbyeAndLeave() {
    this._releaseCuddleCats();
    const kandy = this.sim.kandy;
    const hope = this.activeVisitor;
    if (!hope) return;

    this.phase = 'move_exit';
    this.phaseTimer = 6.5;
    this._hopeReady = false;
    this._kandyReady = false;

    hope.cardStage = '';
    hope.setSpeech('Best visit ever!! 🦋');
    hope.setStatus('Heading to the front door');
    hope.walkToFloor(1118, 608, 150, () => {
      if (this.phase !== 'move_exit') return;
      this._hopeReady = true;
      hope.facing = 1;
      hope.posture = 'stand';
      hope._dirtyPose = true;
      if (this._kandyReady) this._beginLeavingDoor();
    });

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.cardStage = '';
      kandy.setSpeech('See you soon, Hope! ♥');
      kandy.setStatus('Walking Hope to the door');
      const sp = ROOM.KANDY_SPOTS.front_door_service;
      kandy.walkToFloor(sp.x, sp.y, 148, () => {
        if (this.phase !== 'move_exit') return;
        this._kandyReady = true;
        kandy.facing = 1;
        kandy.posture = 'stand';
        kandy._dirtyPose = true;
        if (this._hopeReady) this._beginLeavingDoor();
      });
    }
  }

  // =========================================================================
  // SHARED EXIT & CLEANUP (plus Milo's 10-second front-door bark after Maggie leaves!)
  // =========================================================================
  _beginLeavingDoor() {
    const kandy = this.sim.kandy;
    const visitor = this.activeVisitor;
    if (!visitor) {
      this._finishVisit();
      return;
    }

    this.phase = 'leaving';
    this.phaseTimer = 2.6;

    const isMaggie = this.activeId === 'maggie';
    const isLacy = this.activeId === 'lacy';
    const isSuky = this.activeId === 'suky';
    const isMax = this.activeId === 'max';
    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.facing = 1;
      kandy.posture = 'open_door';
      kandy.mood = 'fond';
      kandy.setSpeech(isMaggie ? 'Bye Maggie! Lovely catch-up! ♥'
        : (isLacy ? 'Bye Lacy! 🌷'
          : (isSuky ? 'Love you sis! Bye! ♥'
            : (isMax ? 'Sayonara Max! Glory Man Utd! 🔴' : 'Bye Hope! Come back soon! ♥'))));
      kandy.setStatus(isMaggie ? 'Saying goodbye to Maggie'
        : (isLacy ? 'Saying goodbye to Lacy'
          : (isSuky ? 'Saying goodbye to sister Suky'
            : (isMax ? 'Saying goodbye to godson Max' : 'Saying goodbye to Hope'))));
      kandy._dirtyPose = true;
    }

    this.sim.world.setDoorOpen('front', true);
    this.sim.soundFx.playDoorOpen({ forced: true });

    visitor.facing = 1;
    if (isLacy) visitor.holding = 'lego_flower';
    visitor.setSpeech(isMaggie ? 'Bye Kandy! Bye Milo! 💐'
      : (isLacy ? 'Taking it home! 🌷'
        : (isSuky ? 'Call that girl, Kandy! 💍🪷'
          : (isMax ? 'Mata ne! Come on Irons! 🇯🇵⚒️' : 'Bye Kandy! 🦋'))));
    visitor.setStatus('Heading home!');
    visitor.walkToFloor(1152, 578, isMaggie || isLacy || isSuky || isMax ? 134 : 145, () => {
      if (this.activeVisitor) {
        this.activeVisitor.visible = false;
        this.activeVisitor.el.style.opacity = '0';
      }
    });
  }

  _finishVisit() {
    const wasMaggie = this.activeId === 'maggie';
    const wasGavin = this.activeId === 'gavin';
    const wasLacy = this.activeId === 'lacy';
    const wasMax = this.activeId === 'max';
    this._releaseCuddleCats();
    this._releaseGavinPartyPets();
    if (wasMax || this._miloFollowingMax) {
      this._releaseMiloFromMax();
      this.sim.world.setTvOn(false);
    }
    if (wasGavin) {
      this.sim.world.setTvOn(false);
    }
    this.sim.world.setDiscoMode(false);
    this.sim.world.setFloorPuzzle(false);
    if (this._furnitureReserved) {
      this._furnitureReserved = false;
      this.sim.releaseFurnitureForHumans(MAGGIE_FURNITURE_SPOTS);
    }

    // Safety: ensure Milo is ALWAYS visibly back inside on the floor if Maggie left!
    const milo = this.sim.cats.milo;
    if (wasMaggie && milo) {
      this._miloHeld = false;
      milo.inSocialScript = false;
      milo.visible = true;
      milo.el.style.opacity = '1';
      milo.jumpData = null;
      milo.waypoints = [];
      milo.onArrive = null;
      if (milo.state === 'held_by_visitor') {
        milo.x = 1068;
        milo.y = 636;
        milo.scale = ROOM.depthScale(milo.y) * milo.profile.scale;
      }
      // Milo stays inside and barks faithfully at the closed KANDY Front Door for 10 full seconds!!
      const doorMat = ROOM.SPOTS.front_door_mat;
      milo.walkToFloor(doorMat.x - 10, doorMat.y + 8, 'run', () => {
        milo.facing = 1;
        milo.startSpotAction(doorMat, 'door_bark_maggie');
      });
    }

    this.sim.world.setDoorOpen('front', false);
    this.sim.world.setVisitorDoorbell(false);
    this.sim.soundFx.playDoorClose();

    if (this.activeVisitor) {
      this.activeVisitor.destroy();
      this.activeVisitor = null;
    }
    this.activeId = null;
    this.phase = 'idle';
    this._hopeReady = false;
    this._kandyReady = false;
    this._sukyStartleTimer = 0;
    this._sukyStartleCooldown = 0;
    this._raniExitingFrontDoor = false;
    this._lacyEnteredFrontDoor = false;
    this._lacyRaniCommentTimer = 0;
    const sc = global.BiddyBoo.studioConfig;
    if (sc) this.roster = sc.getVisitorRoster();
    const baseCd = sc ? Number(sc.getRule('visitorCooldown', 42)) : 52;
    this.nextVisitCooldown = rand(Math.max(12, baseCd * 0.8), Math.max(20, baseCd * 1.35));

    const kandy = this.sim.kandy;
    if (kandy) {
      kandy.cardStage = '';
      if (wasGavin) {
        // After Gavin crawls home, Kandy wanders around hilariously drunk for 30 seconds before returning to normal!
        kandy.startDrunkWander(KANDY_DRUNK_WANDER_SECONDS);
      } else if (kandy.state === 'hosting_visitor') {
        kandy.endVisitorHost();
      }
      kandy.flushQueuedDoorRequest();
    }

    // The instant pretty Lacy leaves, jealous Queen Rani immediately returns demanding to come back inside!
    if (wasLacy) {
      this._returnRaniAfterLacyLeaves();
    }
  }

  // =========================================================================
  // FULL MID-VISIT RECOVERY IF QUEEN RANI CALLS KANDY TO A DOOR!
  // =========================================================================
  onKandyTemporarilyInterrupted() {
    if (this.phase === 'ringing') return;
    if (this.activeVisitor && this.phase !== 'leaving') {
      this.activeVisitor.setSpeech(this.activeId === 'maggie' ? 'Hello Rani! 👑' : 'Hi Queen Rani! 👑');
    }
  }

  onKandyReturnedFromRani() {
    const kandy = this.sim.kandy;
    if (!kandy || this.phase === 'idle') return;

    if (this.phase === 'ringing') {
      kandy.startVisitorHost(this, () => this._onKandyOpenedFrontDoor());
      return;
    }

    if (!this.activeVisitor) {
      kandy.endVisitorHost();
      this.phase = 'idle';
      return;
    }

    kandy.resumeVisitorHost(this);

    if (this.phase === 'entering') {
      kandy.facing = 1;
      kandy.posture = 'open_door';
      kandy._dirtyPose = true;
    } else if (this.phase === 'jump_greet') {
      kandy.walkToFloor(950, 668, 165, () => {
        if (this.phase !== 'jump_greet') return;
        kandy.facing = 1;
        kandy.posture = 'jump_excited';
        kandy.mood = 'laugh';
        kandy.setSpeech('HOPE IS HERE!! 🎉');
        kandy.setStatus('Jumping excited with Hope!');
        kandy._dirtyPose = true;
      });
    } else if (this.phase === 'move_cards') {
      kandy.walkToFloor(744, 696, 155, () => {
        if (this.phase !== 'move_cards') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginOpenCardsAction();
      });
    } else if (this.phase === 'open_cards') {
      kandy.walkToFloor(744, 696, 155, () => {
        if (this.phase !== 'open_cards') return;
        kandy.facing = 1;
        kandy.posture = 'open_cards';
        kandy.mood = 'laugh';
        kandy.cardStage = this.activeVisitor?.cardStage || 'reveal';
        kandy.setSpeech('Back to ripping packs! ✨');
        kandy.setStatus('Opening trading cards with Hope!');
        kandy._dirtyPose = true;
      });
    } else if (this.phase === 'cuddle_pile') {
      kandy.walkToFloor(736, 698, 150, () => {
        if (this.phase !== 'cuddle_pile') return;
        kandy.facing = 1;
        kandy.posture = 'stand';
        kandy.mood = 'fond';
        kandy.holding = 'thumbsup';
        kandy.setSpeech('They adore you, Hope! ♥');
        kandy.setStatus('Watching Raja & Billie love Hope');
        kandy._dirtyPose = true;
      });
    } else if (this.phase === 'move_vr') {
      kandy.walkToFloor(746, 704, 155, () => {
        if (this.phase !== 'move_vr') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginVrPlayAction();
      });
    } else if (this.phase === 'vr_play') {
      kandy.walkToFloor(746, 704, 155, () => {
        if (this.phase !== 'vr_play') return;
        kandy.facing = 1;
        kandy.posture = 'vr_play';
        kandy.mood = 'laugh';
        kandy.setSpeech('Back in VR! 🥽');
        kandy.setStatus('Playing VR headset with Hope!');
        kandy._dirtyPose = true;
      });
    } else if (this.phase === 'maggie_hug') {
      kandy.walkToFloor(982, 656, 150, () => {
        if (this.phase !== 'maggie_hug') return;
        kandy.facing = 1; kandy.posture = 'hug'; kandy._dirtyPose = true;
      });
    } else if (this.phase === 'maggie_milo_jump') {
      kandy.facing = 1; kandy.posture = 'stand'; kandy._dirtyPose = true;
    } else if (this.phase === 'maggie_move_tea') {
      const coffeeSpot = ROOM.KANDY_SPOTS.kitchen_coffee;
      kandy.walkToFloor(coffeeSpot.x - 14, coffeeSpot.y, 145, () => {
        if (this.phase !== 'maggie_move_tea') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginMaggieMakeTea();
      });
    } else if (this.phase === 'maggie_make_tea') {
      const coffeeSpot = ROOM.KANDY_SPOTS.kitchen_coffee;
      kandy.walkToFloor(coffeeSpot.x - 14, coffeeSpot.y, 145, () => {
        if (this.phase !== 'maggie_make_tea') return;
        kandy.facing = -1; kandy.posture = 'coffee'; kandy.setSpeech('Back to my coffee! ☕'); kandy._dirtyPose = true;
      });
    } else if (this.phase === 'maggie_move_sofa') {
      const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 145, () => {
        if (this.phase !== 'maggie_move_sofa') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginMaggieSofaChat();
      });
    } else if (this.phase === 'maggie_sofa_chat') {
      const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 145, () => {
        if (this.phase !== 'maggie_sofa_chat') return;
        kandy.x = chairSpot.x; kandy.y = chairSpot.y;
        kandy.scale = ROOM.depthScale(kandy.y);
        kandy.facing = chairSpot.facing;
        kandy.posture = 'sit_armchair_coffee';
        kandy.setSpeech('Carry on about the kitchen! ☕');
        kandy._dirtyPose = true;
      });
    } else if (this.phase === 'maggie_move_exit') {
      const sp = ROOM.KANDY_SPOTS.front_door_service;
      kandy.walkToFloor(sp.x - 24, sp.y + 8, 148, () => {
        if (this.phase !== 'maggie_move_exit') return;
        this._kandyReady = true;
        if (this._hopeReady) this._startMiloJumpDown();
      });
    } else if (this.phase === 'gavin_move_party') {
      kandy.walkToFloor(770, 694, 150, () => {
        if (this.phase !== 'gavin_move_party') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginGavinDiscoParty();
      });
    } else if (this.phase === 'gavin_disco_party') {
      kandy.walkToFloor(770, 694, 150, () => {
        if (this.phase !== 'gavin_disco_party') return;
        kandy.facing = 1;
        kandy.posture = this._beatIdx >= 3 ? 'drunk_wander' : 'party_drink_smoke';
        kandy.setSpeech('Back to the party!! 🍻');
        kandy._dirtyPose = true;
      });
    } else if (this.phase === 'gavin_drunk_crawl') {
      kandy.facing = 1;
      kandy.posture = 'drunk_wander';
      kandy._dirtyPose = true;
    } else if (this.phase === 'lacy_high_five') {
      kandy.walkToFloor(942, 656, 150, () => {
        if (this.phase !== 'lacy_high_five') return;
        kandy.facing = 1; kandy.posture = 'high_five'; kandy._dirtyPose = true;
      });
    } else if (this.phase === 'lacy_pet_love') {
      kandy.facing = 1; kandy.posture = 'stand'; kandy.holding = 'thumbsup'; kandy._dirtyPose = true;
    } else if (this.phase === 'lacy_move_lego') {
      const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 145, () => {
        if (this.phase !== 'lacy_move_lego') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginLacySofaLego();
      });
    } else if (this.phase === 'lacy_sofa_lego') {
      const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 145, () => {
        if (this.phase !== 'lacy_sofa_lego') return;
        kandy.x = chairSpot.x; kandy.y = chairSpot.y;
        kandy.scale = ROOM.depthScale(kandy.y);
        kandy.facing = chairSpot.facing;
        kandy.posture = 'armchair_lego';
        kandy._dirtyPose = true;
      });
    } else if (this.phase === 'lacy_move_puzzle') {
      kandy.walkToFloor(762, 696, 145, () => {
        if (this.phase !== 'lacy_move_puzzle') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginLacyFloorPuzzle();
      });
    } else if (this.phase === 'lacy_floor_puzzle') {
      kandy.walkToFloor(756, 696, 145, () => {
        if (this.phase !== 'lacy_floor_puzzle') return;
        kandy.facing = 1; kandy.posture = 'floor_puzzle'; kandy._dirtyPose = true;
      });
    } else if (this.phase === 'suky_greet') {
      kandy.walkToFloor(982, 656, 148, () => {
        if (this.phase !== 'suky_greet') return;
        kandy.facing = 1; kandy.posture = 'hug'; kandy._dirtyPose = true;
      });
    } else if (this.phase === 'suky_move_clean') {
      kandy.walkToFloor(772, 686, 145, () => {
        if (this.phase !== 'suky_move_clean') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginSukyCleaning();
      });
    } else if (this.phase === 'suky_cleaning') {
      kandy.walkToFloor(772, 686, 145, () => {
        if (this.phase !== 'suky_cleaning') return;
        kandy.facing = 1; kandy.posture = 'stand'; kandy._dirtyPose = true;
      });
    } else if (this.phase === 'suky_move_sofa') {
      const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 145, () => {
        if (this.phase !== 'suky_move_sofa') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginSukySofaWine();
      });
    } else if (this.phase === 'suky_sofa_wine') {
      const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 145, () => {
        if (this.phase !== 'suky_sofa_wine') return;
        kandy.x = chairSpot.x; kandy.y = chairSpot.y;
        kandy.scale = ROOM.depthScale(kandy.y);
        kandy.facing = chairSpot.facing;
        kandy.posture = 'armchair_wine';
        kandy._dirtyPose = true;
      });
    } else if (this.phase === 'max_jp_bow') {
      kandy.walkToFloor(942, 656, 150, () => {
        if (this.phase !== 'max_jp_bow') return;
        kandy.facing = 1; kandy.posture = 'jp_bow'; kandy._dirtyPose = true;
      });
    } else if (this.phase === 'max_milo_reunion') {
      kandy.facing = 1; kandy.posture = 'stand'; kandy.holding = 'thumbsup'; kandy._dirtyPose = true;
    } else if (this.phase === 'max_move_game') {
      const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 145, () => {
        if (this.phase !== 'max_move_game') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginMaxGaming();
      });
    } else if (this.phase === 'max_gaming' || this.phase === 'max_marvel_movie') {
      const chairSpot = ROOM.KANDY_SPOTS.armchair_coffee;
      const targetPosture = this.phase === 'max_gaming' ? 'armchair_game' : 'armchair_movie';
      kandy.walkToFloor(chairSpot.x, chairSpot.y, 145, () => {
        if (this.phase !== 'max_gaming' && this.phase !== 'max_marvel_movie') return;
        kandy.x = chairSpot.x; kandy.y = chairSpot.y;
        kandy.scale = ROOM.depthScale(kandy.y);
        kandy.facing = chairSpot.facing;
        kandy.posture = targetPosture;
        kandy._dirtyPose = true;
      });
    } else if (this.phase === 'move_exit') {
      const sp = ROOM.KANDY_SPOTS.front_door_service;
      kandy.walkToFloor(sp.x, sp.y, 150, () => {
        if (this.phase !== 'move_exit') return;
        this._kandyReady = true;
        if (this._hopeReady) this._beginLeavingDoor();
      });
    } else if (this.phase === 'leaving') {
      this._beginLeavingDoor();
    }
  }

  // =========================================================================
  // MAIN TICK UPDATE
  // =========================================================================
  update(dt) {
    if (this._lacyRaniCommentTimer > 0) {
      this._lacyRaniCommentTimer -= dt;
      if (this._lacyRaniCommentTimer <= 0) {
        this._lacyRaniCommentTimer = 0;
        if (this.sim.cats.rani?.state === 'rani_avoiding_lacy') {
          this.sim.world.setRaniWaitingOutside('front', false);
          this.sim.cats.rani.setSpeech('');
        }
      }
    }
    if (this.activeVisitor) {
      this.activeVisitor.update(dt);
    }
    this._updateSukyPetStartle(dt);
    this._updateMiloFollowingMax(dt);

    if (this.phase === 'idle') {
      if (this._pendingDoorbellAfterRani && !this._isDoorBusyWithRani()) {
        this._startDoorbellRing(true);
        return;
      }
      this.nextVisitCooldown -= dt;
      if (this.nextVisitCooldown <= 0) {
        this._startDoorbellRing(false);
      }
      return;
    }

    this.phaseTimer -= dt;
    this._tick += dt;

    if (this.phase === 'ringing') {
      if (this._tick >= 3.0) {
        this._tick = 0;
        this.sim.soundFx.playDoorbell();
      }
      if (this.phaseTimer <= 0) this._onKandyOpenedFrontDoor();
    } else if (this.phase === 'entering') {
      if (this.phaseTimer <= 0) {
        if (this.activeVisitor) {
          this.activeVisitor.waypoints = [];
          this.activeVisitor.onArrive = null;
        }
        if (this.activeId === 'maggie') {
          if (this.activeVisitor) { this.activeVisitor.x = 1042; this.activeVisitor.y = 656; }
          this._startMaggieHug();
        } else if (this.activeId === 'gavin') {
          if (this.activeVisitor) { this.activeVisitor.x = 1028; this.activeVisitor.y = 668; }
          this._startGavinMoveToParty();
        } else if (this.activeId === 'lacy') {
          if (this.activeVisitor) { this.activeVisitor.x = 1060; this.activeVisitor.y = 656; }
          this._startLacyHighFive();
        } else if (this.activeId === 'suky') {
          if (this.activeVisitor) { this.activeVisitor.x = 1042; this.activeVisitor.y = 656; }
          this._startSukyGreeting();
        } else if (this.activeId === 'max') {
          if (this.activeVisitor) { this.activeVisitor.x = 1060; this.activeVisitor.y = 656; }
          this._startMaxJapaneseBow();
        } else {
          if (this.activeVisitor) { this.activeVisitor.x = 1062; this.activeVisitor.y = 668; }
          this._startExcitedJumpGreeting();
        }
      }
    // ---------- HOPE PHASES ----------
    } else if (this.phase === 'jump_greet') {
      if (this._tick >= 1.5) {
        this._tick = 0;
        this.sim.world.spawnParticles(1006, 535, 'confetti', 6);
      }
      if (this.phaseTimer <= 0) this._startMoveToCards();
    } else if (this.phase === 'move_cards') {
      if (this.phaseTimer <= 0) this._beginOpenCardsAction();
    } else if (this.phase === 'open_cards') {
      const elapsed = CARD_ACTION_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const hope = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      if (this._beatIdx === 0 && elapsed >= 3.8) {
        this._beatIdx = 1;
        if (hope) { hope.cardStage = 'reveal'; hope.setSpeech('OMG CLAWED CARD!! 🌈'); hope._dirtyPose = true; }
        if (kandyHere) { kandy.cardStage = 'reveal'; kandy.setSpeech('ACE 10 PULL!! ✨'); kandy._dirtyPose = true; }
        this.sim.world.spawnParticles(815, 555, 'confetti', 12);
        this.sim.soundFx.playPortalOpen();
      } else if (this._beatIdx === 1 && elapsed >= 7.0) {
        this._beatIdx = 2;
        if (hope) { hope.cardStage = 'reveal'; hope.setSpeech('DEVIL DINOSAUR!! 🦖'); hope._dirtyPose = true; }
        if (kandyHere) { kandy.cardStage = 'reveal'; kandy.setSpeech('NO WAY!! HUGE HIT!!'); kandy._dirtyPose = true; }
        this.sim.world.spawnParticles(815, 555, 'confetti', 8);
      } else if (this._beatIdx === 2 && elapsed >= 9.8) {
        this._beatIdx = 3;
        if (hope) { hope.cardStage = 'rip'; hope.setSpeech('One more pack!! ✨'); hope._dirtyPose = true; }
        if (kandyHere) { kandy.cardStage = 'rip'; kandy.setSpeech('Ripping pack #2!!'); kandy._dirtyPose = true; }
        this.sim.soundFx.playCardRip();
      } else if (this._beatIdx === 3 && elapsed >= 12.2) {
        this._beatIdx = 4;
        if (hope) { hope.cardStage = 'reveal'; hope.setSpeech('DOUBLE HOLO!! 🌈✨'); hope._dirtyPose = true; }
        if (kandyHere) { kandy.cardStage = 'reveal'; kandy.setSpeech('Straight in the Vault! ✨'); kandy._dirtyPose = true; }
        this.sim.world.spawnParticles(815, 555, 'confetti', 12);
        this.sim.soundFx.playPortalOpen();
      }
      if (this.phaseTimer <= 0) this._startCatCuddlePile();
    } else if (this.phase === 'cuddle_pile') {
      if (this._tick >= 1.9) {
        this._tick = 0;
        this.activeVisitor?.setSpeech('So many cuddles!! 🥰');
        for (const cat of this._cuddleCats) {
          this.sim.world.spawnParticles(cat.x, cat.y - 58, 'heart', 3);
        }
        this.sim.soundFx.playPurr('billie');
      }
      if (this.phaseTimer <= 0) this._startMoveToVr();
    } else if (this.phase === 'move_vr') {
      if (this.phaseTimer <= 0) this._beginVrPlayAction();
    } else if (this.phase === 'vr_play') {
      const elapsed = VR_ACTION_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const hope = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      if (this._beatIdx === 0 && elapsed >= 3.8) {
        this._beatIdx = 1;
        if (hope) hope.setSpeech('WHOA!! DUCK!! 🥽');
        if (kandyHere) kandy.setSpeech('WATCH LEFT, HOPE!! 😂');
        this.sim.world.spawnParticles(815, 570, 'bubble', 5);
        this.sim.soundFx.playVrWhoosh();
      } else if (this._beatIdx === 1 && elapsed >= 7.5) {
        this._beatIdx = 2;
        if (hope) hope.setSpeech("I'M FLYING!! ✨");
        if (kandyHere) kandy.setSpeech('Awesome move, Hope! 🎮');
        this.sim.world.spawnParticles(815, 570, 'bubble', 5);
        this.sim.soundFx.playVrWhoosh();
      } else if (this._beatIdx === 2 && elapsed >= 11.2) {
        this._beatIdx = 3;
        if (hope) hope.setSpeech('WE BEAT THE BOSS!! 🏆');
        if (kandyHere) kandy.setSpeech('HIGH SCORE!! 🎮✨');
        this.sim.world.spawnParticles(815, 555, 'confetti', 12);
        this.sim.soundFx.playPortalOpen();
      }
      if (this.phaseTimer <= 0) this._startGoodbyeAndLeave();
    // ---------- MAGGIE PHASES ----------
    } else if (this.phase === 'maggie_hug') {
      if (this._tick >= 1.5) {
        this._tick = 0;
        this.sim.world.spawnParticles(1012, 520, 'heart', 4);
      }
      if (this.phaseTimer <= 0) this._startMiloJumpToMaggie();
    } else if (this.phase === 'maggie_milo_jump') {
      if (this.phaseTimer <= 0) this._scoopMiloIntoMaggieArms();
    } else if (this.phase === 'maggie_move_tea') {
      if (this.phaseTimer <= 0) this._beginMaggieMakeTea();
    } else if (this.phase === 'maggie_make_tea') {
      if (this._tick >= 1.6) {
        this._tick = 0;
        this.sim.world.spawnParticles(410, 405, 'steam', 3);
        this.sim.world.spawnParticles(306, 396, 'steam', 3);
      }
      if (this.phaseTimer <= 0) this._startMaggieMoveToSofa();
    } else if (this.phase === 'maggie_move_sofa') {
      if (this.phaseTimer <= 0) this._beginMaggieSofaChat();
    } else if (this.phase === 'maggie_sofa_chat') {
      const elapsed = MAGGIE_SOFA_CHAT_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const maggie = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      if (this._tick >= 2.2) {
        this._tick = 0;
        if (maggie) this.sim.world.spawnParticles(maggie.x + 56, maggie.y - 122, 'steam', 2);
        if (kandyHere) this.sim.world.spawnParticles(kandy.x - 42, kandy.y - 120, 'steam', 2);
      }

      // 5-beat animated chat about Maggie's brand-new expensive kitchen!!
      if (this._beatIdx === 0 && elapsed >= 3.6) {
        this._beatIdx = 1;
        if (maggie) maggie.setSpeech('Italian quartz worktops & black taps!! 😍');
        if (kandyHere) kandy.setSpeech('Sounds dead posh, Maggie! 😂');
      } else if (this._beatIdx === 1 && elapsed >= 7.2) {
        this._beatIdx = 2;
        if (maggie) maggie.setSpeech('Soft-close cupboards & boiling tap!! ✨');
        if (kandyHere) kandy.setSpeech('Cost a small fortune then! 😅');
      } else if (this._beatIdx === 2 && elapsed >= 10.8) {
        this._beatIdx = 3;
        if (maggie) maggie.setSpeech('Worth every penny! Best kitchen ever!! ☕');
        if (kandyHere) kandy.setSpeech('Haha love it! Cheers, Maggie! ♥');
      } else if (this._beatIdx === 3 && elapsed >= 14.4) {
        this._beatIdx = 4;
        if (maggie) maggie.setSpeech('Come see it soon, Kandy! ♥');
        if (kandyHere) kandy.setSpeech("Definitely! Kettle's on next time! ☕");
        if (maggie) this.sim.world.spawnParticles(maggie.x + 20, maggie.y - 140, 'heart', 3);
      }

      if (this.phaseTimer <= 0) this._startMaggieMoveToExit();
    } else if (this.phase === 'maggie_move_exit') {
      if (this.phaseTimer <= 0) this._startMiloJumpDown();
    } else if (this.phase === 'maggie_milo_down') {
      if (this.phaseTimer <= 0) this._beginLeavingDoor();
    // ---------- GAVIN PHASES ----------
    } else if (this.phase === 'gavin_move_party') {
      if (this.phaseTimer <= 0) this._beginGavinDiscoParty();
    } else if (this.phase === 'gavin_disco_party') {
      const elapsed = GAVIN_PARTY_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const gavin = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      // Repeating funky disco beats + music notes + smoke wisps throughout the party!
      if (this._tick >= 1.8) {
        this._tick = 0;
        if (this._beatIdx < 2) {
          this.sim.soundFx.playDiscoBar();
          this.sim.world.spawnParticles(844, 515, 'note', 4);
          this.sim.world.spawnParticles(752, 558, 'smoke', 2);
          this.sim.world.spawnParticles(936, 558, 'smoke', 2);
          for (const cat of this._partyDanceCats) {
            this.sim.world.spawnParticles(cat.x, cat.y - 78, 'note', 2);
          }
        } else {
          this.sim.soundFx.playHiccup();
          this.sim.world.spawnParticles(844, 535, 'confetti', 4);
        }
      }

      // 3-beat escalation: Gavin proclaims he's no dancer & watches -> Cheers Rani & Billie's moves -> Hilariously Drunk!!
      if (this._beatIdx === 0 && elapsed >= 3.8) {
        this._beatIdx = 1;
        if (gavin) gavin.setSpeech("Two left feet mate — I'll drink & watch! 🍺🚬");
        if (kandyHere) kandy.setSpeech('BEST KITCHEN DISCO EVER!! 🕺🍻');
        if (this.sim.cats.rani?.posture === 'dance') this.sim.cats.rani.setSpeech('BOOGIE!! 👑🎵');
        if (this.sim.cats.billie?.posture === 'dance') this.sim.cats.billie.setSpeech('yeah baby. 🕺');
        this.sim.soundFx.playClinkCheers();
      } else if (this._beatIdx === 1 && elapsed >= 7.8) {
        this._beatIdx = 2;
        if (gavin) gavin.setSpeech("LOOK AT BILLIE & RANI GO!! Wish I could dance! 😂🎶");
        if (kandyHere) kandy.setSpeech("Show Gav how it's done, cats!! 🕺✨");
        this.sim.soundFx.playClinkCheers();
      } else if (this._beatIdx === 2 && elapsed >= 11.6) {
        // Now both Kandy & Gavin become hilariously drunk!!
        this._beatIdx = 3;
        if (gavin) {
          gavin.posture = 'drunk_sway';
          gavin.setSpeech("Whoa... I'm hammered! *hic* 🕶️");
          gavin.setStatus('Hilariously drunk with Kandy! 🍺');
          gavin._dirtyPose = true;
        }
        if (kandyHere) {
          kandy.posture = 'drunk_wander';
          kandy.setSpeech('One pint too many... *hic* 😵‍💫');
          kandy.setStatus('Getting tipsy with Gavin! 🍺');
          kandy._dirtyPose = true;
        }
        this.sim.soundFx.playHiccup({ forced: true });
      }

      if (this.phaseTimer <= 0) this._startGavinDrunkCrawlOut();
    } else if (this.phase === 'gavin_drunk_crawl') {
      if (this._tick >= 2.1) {
        this._tick = 0;
        const lines = ['Crawling home... *hic* 🕶️', "Shades still on... 😵‍💫", "See ya mate... *hic*"];
        this.activeVisitor?.setSpeech(lines[Math.floor(Math.random() * lines.length)]);
        this.sim.soundFx.playHiccup();
      }
      if (this.phaseTimer <= 0) this._finishVisit();
    // ---------- LACY PHASES ----------
    } else if (this.phase === 'lacy_high_five') {
      if (this.phaseTimer <= 0) this._startLacyPetLove();
    } else if (this.phase === 'lacy_pet_love') {
      if (this._tick >= 1.9) {
        this._tick = 0;
        for (const cat of this._cuddleCats) {
          this.sim.world.spawnParticles(cat.x, cat.y - 58, 'heart', 3);
        }
        this.sim.soundFx.playPurr('billie');
      }
      if (this.phaseTimer <= 0) this._startLacyMoveToLego();
    } else if (this.phase === 'lacy_move_lego') {
      if (this.phaseTimer <= 0) this._beginLacySofaLego();
    } else if (this.phase === 'lacy_sofa_lego') {
      const elapsed = LACY_LEGO_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const lacy = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      if (this._tick >= 2.2) {
        this._tick = 0;
        this.sim.soundFx.playLegoClick();
      }

      if (this._beatIdx === 0 && elapsed >= 3.8) {
        this._beatIdx = 1;
        if (lacy) lacy.setSpeech("Hope's such a wonderful kid! ♥");
        if (kandyHere) kandy.setSpeech('Best goddaughter ever!! ✨');
      } else if (this._beatIdx === 1 && elapsed >= 7.6) {
        this._beatIdx = 2;
        if (lacy) lacy.setSpeech('So lucky being retired & free!! 😅');
        if (kandyHere) kandy.setSpeech('Haha no alarm clock for me! 😎');
      } else if (this._beatIdx === 2 && elapsed >= 11.4) {
        this._beatIdx = 3;
        if (lacy) {
          lacy.legoStage = 'done';
          lacy.holding = 'lego_flower';
          lacy.setSpeech("While I've got work tomorrow! 😂🌷");
          lacy._dirtyPose = true;
        }
        if (kandyHere) kandy.setSpeech('Ta-da! Take this flower home! 🌷✨');
        this.sim.world.spawnParticles(760, 520, 'confetti', 8);
        this.sim.soundFx.playPortalOpen();
      }

      if (this.phaseTimer <= 0) this._startLacyMoveToPuzzle();
    } else if (this.phase === 'lacy_move_puzzle') {
      if (this.phaseTimer <= 0) this._beginLacyFloorPuzzle();
    } else if (this.phase === 'lacy_floor_puzzle') {
      const elapsed = LACY_PUZZLE_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const lacy = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      if (this._tick >= 2.3) {
        this._tick = 0;
        this.sim.soundFx.playLegoClick();
      }

      if (this._beatIdx === 0 && elapsed >= 3.8) {
        this._beatIdx = 1;
        if (lacy) lacy.setSpeech("Hope's gonna love my LEGO flower! 🌷");
        if (kandyHere) kandy.setSpeech("She's an absolute star! ♥");
      } else if (this._beatIdx === 1 && elapsed >= 7.6) {
        this._beatIdx = 2;
        if (lacy) lacy.setSpeech('Retired life really suits you! 😂');
        if (kandyHere) kandy.setSpeech('Free every single day!! 😎');
      } else if (this._beatIdx === 2 && elapsed >= 11.4) {
        this._beatIdx = 3;
        if (lacy) lacy.setSpeech('Last piece... PUZZLE DONE!! 🎉');
        if (kandyHere) kandy.setSpeech('Dream team, Lacy!! 🙌');
        this.sim.world.spawnParticles(836, 610, 'confetti', 10);
        this.sim.soundFx.playPortalOpen();
      }

      if (this.phaseTimer <= 0) this._startLacyGoodbyeWithFlower();
    // ---------- SUKY PHASES ----------
    } else if (this.phase === 'suky_greet') {
      if (this.phaseTimer <= 0) this._startSukyMoveToClean();
    } else if (this.phase === 'suky_move_clean') {
      if (this.phaseTimer <= 0) this._beginSukyCleaning();
    } else if (this.phase === 'suky_cleaning') {
      const elapsed = SUKY_CLEAN_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const suky = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      if (this._tick >= 2.6 && this._sukyStartleTimer <= 0) {
        this._tick = 0;
        if (suky) this.sim.world.spawnParticles(suky.x - 30, suky.y - 125, 'confetti', 4);
        this.sim.soundFx.playTidySparkle();
      }

      if (this._beatIdx === 0 && elapsed >= 3.8) {
        this._beatIdx = 1;
        // If Suky hasn't jumped startled yet, invite curious Milo (or Raja) to innocently trot over & say hi!
        if (this._sukyStartleCount === 0 && suky) {
          const curious = [this.sim.cats.milo, this.sim.cats.raja].find(
            (p) => p && p.visible && !p.inSocialScript && !p.isBusyOutsideOrDoor()
          );
          if (curious) {
            curious.ensureOnFloor(() => {
              if (this.phase !== 'suky_cleaning' || !this.activeVisitor) return;
              const pt = ROOM.clampToWalkableFloor(this.activeVisitor.x - 62, this.activeVisitor.y + 12);
              curious.setSpeech(curious.id === 'milo' ? 'ARF! Hi!' : 'prrr-ip?');
              curious.walkToFloor(pt.x, pt.y, 'walk', () => {
                curious.facing = 1;
                curious.startSpotAction({ label: 'Living Room' }, 'sit');
              });
            });
          }
        }
        if (suky && this._sukyStartleTimer <= 0) suky.setSpeech('A nice wife would keep this spotless! 😂');
        if (kandyHere) kandy.setSpeech('Here we go again, Suky!! 😂');
      } else if (this._beatIdx === 1 && elapsed >= 7.8) {
        this._beatIdx = 2;
        // Zip over to dust near the kitchen/hallway too!
        if (suky) {
          suky.holding = 'duster';
          if (this._sukyStartleTimer <= 0) suky.setSpeech('Quick tidy by the kitchen too! ✨');
          suky.walkToFloor(540, 646, 134, () => {
            if (this.phase !== 'suky_cleaning' || !this.activeVisitor) return;
            this.activeVisitor.facing = -1;
            if (this._sukyStartleTimer <= 0) {
              this.activeVisitor.posture = 'clean_tidy';
              this.activeVisitor.setSpeech('Sparkling clean now! ✨');
            }
            this.sim.soundFx.playTidySparkle();
            this.sim.world.spawnParticles(505, 520, 'confetti', 6);
          });
        }
      } else if (this._beatIdx === 2 && elapsed >= 12.0) {
        this._beatIdx = 3;
        if (suky && this._sukyStartleTimer <= 0) suky.setSpeech('All spotless! Time for wine!! 🍷');
        if (kandyHere) kandy.setSpeech("Now you're talking, sis!! 🍷");
      }

      if (this.phaseTimer <= 0) this._startSukyMoveToSofaWine();
    } else if (this.phase === 'suky_move_sofa') {
      if (this.phaseTimer <= 0) this._beginSukySofaWine();
    } else if (this.phase === 'suky_sofa_wine') {
      const elapsed = SUKY_SOFA_WINE_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const suky = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      // Heartfelt beats remembering Mum & Dad -> Hilarious sister arranged-marriage banter!
      if (this._beatIdx === 0 && elapsed >= 3.6) {
        this._beatIdx = 1;
        if (suky) {
          suky.mood = 'fond';
          suky.setSpeech('Really miss Mum & Dad today... ♥');
          suky.setStatus('Reminiscing about Mum & Dad with Kandy ♥');
          suky._dirtyPose = true;
        }
        if (kandyHere) {
          kandy.mood = 'fond';
          kandy.setSpeech('Me too sis, every single day ♥');
          kandy._dirtyPose = true;
        }
        this.sim.world.spawnParticles(762, 505, 'heart', 5);
      } else if (this._beatIdx === 1 && elapsed >= 7.8) {
        this._beatIdx = 2;
        if (suky) {
          suky.mood = 'fond';
          suky.setSpeech('Mum & Dad would be proud of us ♥');
          suky._dirtyPose = true;
        }
        if (kandyHere) {
          kandy.mood = 'fond';
          kandy.setSpeech('To Mum & Dad — always in our hearts 🍷');
          kandy._dirtyPose = true;
        }
        this.sim.soundFx.playClinkCheers();
        this.sim.world.spawnParticles(762, 505, 'heart', 4);
      } else if (this._beatIdx === 2 && elapsed >= 12.0) {
        this._beatIdx = 3;
        if (suky) {
          suky.mood = 'laugh';
          suky.setSpeech('So... Auntie knows a lovely girl! 💍😂');
          suky.setStatus('Trying to arrange a marriage for Kandy! 💍');
          suky._dirtyPose = true;
        }
        if (kandyHere) {
          kandy.mood = 'laugh';
          kandy.setSpeech('NOT AN ARRANGED MARRIAGE!! 😂🙈');
          kandy.setStatus('Dodging Suky’s matchmaking! 😂');
          kandy._dirtyPose = true;
        }
      }

      if (this.phaseTimer <= 0) this._startSukyGoodbye();
    // ---------- MAX PHASES ----------
    } else if (this.phase === 'max_jp_bow') {
      if (this.phaseTimer <= 0) this._startMaxMiloReunion();
    } else if (this.phase === 'max_milo_reunion') {
      if (this._tick >= 1.8) {
        this._tick = 0;
        const milo = this.sim.cats.milo;
        if (milo) this.sim.world.spawnParticles(milo.x, milo.y - 58, 'heart', 4);
        this.sim.soundFx.playHappyBark();
      }
      if (this.phaseTimer <= 0) this._startMaxMoveToGame();
    } else if (this.phase === 'max_move_game') {
      if (this.phaseTimer <= 0) this._beginMaxGaming();
    } else if (this.phase === 'max_gaming') {
      const elapsed = MAX_GAME_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const max = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      if (this._tick >= 2.2) {
        this._tick = 0;
        this.sim.soundFx.playGameBlip();
      }

      if (this._beatIdx === 0 && elapsed >= 3.8) {
        this._beatIdx = 1;
        if (max) max.setSpeech('West Ham are massive, Kandy!! ⚒️');
        if (kandyHere) kandy.setSpeech('20 league titles mate!! 😂🏆');
      } else if (this._beatIdx === 1 && elapsed >= 7.6) {
        this._beatIdx = 2;
        if (max) max.setSpeech('Still living in the 90s, Kandy!! 😂');
        if (kandyHere) kandy.setSpeech('Better than blowing bubbles!! 🫧😂');
      } else if (this._beatIdx === 2 && elapsed >= 11.4) {
        this._beatIdx = 3;
        if (max) max.setSpeech('GOAAAL!! West Ham win!! ⚒️🎉');
        if (kandyHere) kandy.setSpeech("Rematch!! Controller's dodgy!! 😂🎮");
        this.sim.world.spawnParticles(762, 515, 'confetti', 8);
        this.sim.soundFx.playGameBlip({ forced: true });
      }

      if (this.phaseTimer <= 0) this._beginMaxMarvelMovie();
    } else if (this.phase === 'max_marvel_movie') {
      const elapsed = MAX_MOVIE_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const max = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      if (this._beatIdx === 0 && elapsed >= 3.8) {
        this._beatIdx = 1;
        if (max) max.setSpeech("Can't wait for Avengers: Doomsday!! 🔥");
        if (kandyHere) kandy.setSpeech('RDJ as Doctor Doom is gonna be EPIC!!');
        this.sim.soundFx.playHeroChime();
      } else if (this._beatIdx === 1 && elapsed >= 7.6) {
        this._beatIdx = 2;
        if (max) max.setSpeech("I'll be watching it in Tokyo!! 🇯🇵🎬");
        if (kandyHere) kandy.setSpeech('Save me a seat, Max-san!! 😂🍿');
      } else if (this._beatIdx === 2 && elapsed >= 11.4) {
        this._beatIdx = 3;
        if (max) max.setSpeech('Best Marvel phase incoming!! ✨');
        if (kandyHere) kandy.setSpeech('Doomsday hype is REAL!! 🔥🎬');
        this.sim.world.spawnParticles(762, 515, 'confetti', 8);
      }

      if (this.phaseTimer <= 0) this._startMaxGoodbye();
    // ---------- SHARED EXIT ----------
    } else if (this.phase === 'move_exit') {
      if (this.phaseTimer <= 0) this._beginLeavingDoor();
    } else if (this.phase === 'leaving') {
      if (this.phaseTimer <= 0) this._finishVisit();
    }
  }
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.VisitorActor = VisitorActor;
global.BiddyBoo.VisitorManager = VisitorManager;
})(window);
