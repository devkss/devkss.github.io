// Reusable One-at-a-Time Visitor System for www.biddyboo.co.uk (V1.10)
// Keeps the 5 main crew members (Rani, Raja, Billie, Milo & Kandy) front-and-center while
// welcoming special human visitors one at a time through the KANDY Front Door!
//
// Currently starring: HOPE (Kandy's 10-year-old goddaughter)
//   1. Rings doorbell -> Kandy opens KANDY Front Door -> BOTH jump up & down excited!
//   2. Kandy & Hope excitedly open trading card packs & pull rainbow holos (15s multi-beat!)
//   3. Raja & Billie smother Hope with love & floating hearts (while Rani & Milo keep away!)
//   4. Kandy & Hope put on VR headsets & play VR co-op waving controllers (15s multi-beat!)
//   5. Warm goodbye & exit back out the KANDY Front Door.
//
// Hardened state machine:
//   - Door queue serialization prevents Rani Door Service vs. Hope Doorbell collisions
//   - Every transitional phase carries a safety watchdog timer (zero stuck states possible)
//   - Full mid-visit recovery if Queen Rani calls Kandy to a door during Hope's visit

(function (global) {
const { CAT_PROFILES, VISITOR_ORDER, renderCatSVG, ROOM } = global.BiddyBoo;

const CARD_ACTION_SECONDS = 15.0;
const VR_ACTION_SECONDS = 15.0;
const JUMP_GREET_SECONDS = 4.6;
const CUDDLE_PILE_SECONDS = 7.5;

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
    this.scale = ROOM.depthScale(startY) * (this.profile.scale || 0.78);

    this.currentVel = 0;
    this.moveSpeed = 148;
    this.waypoints = [];
    this.onArrive = null;

    this.posture = 'stand';
    this.mood = 'excited';
    this.holding = '';
    this.cardStage = '';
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
    if (this.speech !== text) {
      this.speech = text;
      this._dirtyPose = true;
    }
  }

  handleClick() {
    this.sim.world.spawnParticles(this.x, this.y - 140, 'confetti', 6);
    const cheers = ['Hi!! 🦋', 'Look at my holo! ✨', 'Uncle Kandy is the best!', 'So much fun! 🎉'];
    this.setSpeech(cheers[Math.floor(Math.random() * cheers.length)]);
    if (this.sim.soundFx.playPortalOpen) this.sim.soundFx.playPortalOpen({ forced: true });
    this._dirtyPose = true;
  }

  walkToFloor(tx, ty, speed = 152, onArrive = null) {
    const clamped = ROOM.clampToWalkableFloor(tx, ty);
    this.waypoints = ROOM.buildFloorPath(this.x, this.y, clamped.x, clamped.y);
    this.onArrive = onArrive;
    this.moveSpeed = speed;
    this.cardStage = '';
    this.posture = 'walk';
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
      ? 7.6
      : (this.posture === 'jump_excited' || this.posture === 'vr_play' ? 2.5 : 2.1);
    this.phase += dt * animSpd;

    if (this.waypoints.length > 0) {
      const wp = this.waypoints[0];
      const dx = wp.x - this.x;
      const dy = wp.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > 4) this.facing = dx >= 0 ? 1 : -1;
      const targetVel = (this.waypoints.length === 1 && dist < 40)
        ? Math.max(58, this.moveSpeed * (dist / 40))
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
      this.scale = ROOM.depthScale(this.y) * (this.profile.scale || 0.78);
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
    // 10-year-old child proportion (~178px tall at scale=1.0 vs Kandy's ~238px!)
    const w = 180 * this.scale;
    const h = w * (310 / 220);
    const left = this.x - w * 0.5;
    // Feet anchored at y=278 inside viewBox 0..-14..296 (total height 310 -> offset 292/310)
    const top = this.y - h * (292 / 310);

    this.el.style.width = `${w.toFixed(1)}px`;
    this.el.style.height = `${h.toFixed(1)}px`;
    this.el.style.transformOrigin = '50% 94%';
    this.el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
    this.el.style.zIndex = Math.round(this.y + 8);
  }

  _renderSvgNow() {
    this.svgWrap.innerHTML = renderCatSVG(this.id, {
      posture: this.posture,
      mood: this.mood,
      holding: this.holding,
      cardStage: this.cardStage || '',
      phase: this.phase,
      facing: this.facing,
      blink: this.blink,
      speech: this.speech,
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
    this.roster = VISITOR_ORDER && VISITOR_ORDER.length ? [...VISITOR_ORDER] : ['hope'];
    this.rosterIdx = 0;

    this.activeVisitor = null;
    this.activeId = null;
    this.phase = 'idle'; // 'idle' | 'ringing' | 'entering' | 'jump_greet' | 'move_cards' | 'open_cards' | 'cuddle_pile' | 'move_vr' | 'vr_play' | 'move_exit' | 'leaving'
    this.phaseTimer = 0;
    this._tick = 0;
    this._beatIdx = 0;
    this._hopeReady = false;
    this._kandyReady = false;
    this._cuddleCats = [];
    this._pendingDoorbellAfterRani = false;

    // First visitor drops by naturally ~24 seconds after load (gives Rani's opening door service plenty of space!)
    this.nextVisitCooldown = 24.0;
  }

  isVisitorInside() {
    return Boolean(this.activeVisitor && this.activeVisitor.visible && this.phase !== 'idle' && this.phase !== 'ringing');
  }

  // True whenever a visitor actively occupies the KANDY Front Doorway (prevents Rani door-service collisions!)
  isUsingFrontDoor() {
    return this.phase === 'ringing' || this.phase === 'entering' || this.phase === 'leaving';
  }

  hasPendingDoorbell() {
    return this._pendingDoorbellAfterRani && this.phase === 'idle';
  }

  triggerPendingDoorbell() {
    this._pendingDoorbellAfterRani = false;
    if (this.phase === 'idle') {
      this._startDoorbellRing(true);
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
    this._startDoorbellRing(true);
    return true;
  }

  _isDoorBusyWithRani() {
    const kandy = this.sim.kandy;
    const rani = this.sim.cats.rani;
    if (!kandy) return true;
    if (kandy.state === 'door_service' || kandy.doorRequest || kandy.queuedDoorRequest) return true;
    if (rani && rani.activeAction === 'door_meow') return true;
    if (rani && rani.state === 'rani_outside_trip' && rani.subStep === 2) return true;
    return false;
  }

  _startDoorbellRing(userForced = false) {
    const kandy = this.sim.kandy;
    if (!kandy || this._isDoorBusyWithRani()) {
      if (userForced) this._pendingDoorbellAfterRani = true;
      this.nextVisitCooldown = 3.0;
      return;
    }

    this._pendingDoorbellAfterRani = false;
    const vid = this.roster[this.rosterIdx % this.roster.length];
    this.rosterIdx++;
    this.activeId = vid;
    this.phase = 'ringing';
    this.phaseTimer = 9.5; // Watchdog guarantees door always opens even if Kandy comes from upstairs!
    this._tick = 0;

    const prof = CAT_PROFILES[vid];
    this.sim.world.setVisitorDoorbell(true, `DING-DONG! ${prof.name}'s here! ${prof.badgeIcon || '🔔'}`);
    this.sim.soundFx.playDoorbell({ forced: true });

    // Summon Kandy immediately to answer the KANDY Front Door!
    kandy.startVisitorHost(this, () => this._onKandyOpenedFrontDoor());
  }

  _onKandyOpenedFrontDoor() {
    if (this.phase !== 'ringing') return;
    const kandy = this.sim.kandy;
    if (!kandy) return;

    this.sim.world.setVisitorDoorbell(false);
    this.sim.world.setDoorOpen('front', true);
    this.sim.soundFx.playDoorOpen({ forced: true });

    // Ensure Kandy is standing cleanly beside the front door welcoming Hope!
    kandy.resumeVisitorHost(this);
    kandy.waypoints = [];
    kandy.onArrive = null;
    kandy.facing = 1;
    kandy.posture = 'open_door';
    kandy.mood = 'laugh';
    kandy.cardStage = '';
    kandy.setSpeech('HOPE!! COME IN!! 🎉');
    kandy.setStatus('Answering doorbell for Hope!');
    kandy._dirtyPose = true;

    // Spawn Hope right in the sunlit open KANDY Front Doorway!
    if (this.activeVisitor) this.activeVisitor.destroy();
    this.activeVisitor = new VisitorActor(this.activeId, this.sim, 1148, 578);
    this.activeVisitor.facing = -1;
    this.activeVisitor.setSpeech('UNCLE KANDY!! 🦋');
    this.activeVisitor.setStatus('Arriving at the front door!');

    this.phase = 'entering';
    this.phaseTimer = 4.5; // Watchdog safety for Hope walking inside

    // Immediately alert Rani & Milo to keep away, and Raja & Billie to show affection!
    this._triggerPetReactionsOnArrival();

    // Hope skips inside onto the sunny open living room floorboards while Kandy welcomes her!
    this.activeVisitor.walkToFloor(1062, 668, 168, () => {
      if (this.phase !== 'entering') return;
      this.sim.world.setDoorOpen('front', false);
      this.sim.soundFx.playDoorClose({ forced: true });
      this._startExcitedJumpGreeting();
    });
  }

  _triggerPetReactionsOnArrival() {
    const rani = this.sim.cats.rani;
    const milo = this.sim.cats.milo;
    // Rani & Milo immediately prefer keeping their distance from bouncy energetic Hope!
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

    // Hope jumps excitedly immediately!
    hope.waypoints = [];
    hope.onArrive = null;
    hope.facing = -1;
    hope.posture = 'jump_excited';
    hope.mood = 'excited';
    hope.cardStage = '';
    hope.setSpeech('YAY!! UNCLE KANDY!! ✨');
    hope.setStatus('Jumping excited with Kandy!');
    this.sim.world.spawnParticles(1056, 548, 'confetti', 8);
    if (this.sim.soundFx.playPortalOpen) this.sim.soundFx.playPortalOpen();
    hope._dirtyPose = true;

    // Kandy steps smoothly beside Hope and jumps up & down excitedly with her!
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

    // If Queen Rani queued a door request while Hope was entering, let Kandy serve Rani cleanly first!
    this.phase = 'move_cards';
    this.phaseTimer = 6.5; // Watchdog guarantees transition to open_cards!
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

    if (kandy.flushQueuedDoorRequest()) {
      // Kandy popped off for Queen Rani — he'll automatically walk to cards in onKandyReturnedFromRani()!
      return;
    }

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

    // Beat 0 (0s–3.8s): Ripping open Marvel booster packs!
    hope.waypoints = [];
    hope.onArrive = null;
    hope.facing = -1;
    hope.posture = 'open_cards';
    hope.mood = 'excited';
    hope.holding = '';
    hope.cardStage = 'rip';
    hope.setSpeech('Ooh shiny foil!! 🦋');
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

    // Call BOTH Raja & Billie right over to Hope's sides to smother her with purrs & hearts!
    // Never interrupt a cat that is currently outside or heading through the cat flap!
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
    this.phaseTimer = 6.5; // Watchdog safety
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
    this.phaseTimer = 6.5; // Watchdog safety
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

  _beginLeavingDoor() {
    const kandy = this.sim.kandy;
    const hope = this.activeVisitor;
    if (!hope) {
      this._finishVisit();
      return;
    }

    this.phase = 'leaving';
    this.phaseTimer = 2.6;

    if (kandy && kandy.state !== 'door_service') {
      kandy.resumeVisitorHost(this);
      kandy.waypoints = [];
      kandy.onArrive = null;
      kandy.facing = 1;
      kandy.posture = 'open_door';
      kandy.mood = 'fond';
      kandy.setSpeech('Bye Hope! Come back soon! ♥');
      kandy.setStatus('Saying goodbye to Hope');
      kandy._dirtyPose = true;
    }

    this.sim.world.setDoorOpen('front', true);
    this.sim.soundFx.playDoorOpen({ forced: true });

    hope.facing = 1;
    hope.setSpeech('Bye Uncle Kandy! 🦋');
    hope.setStatus('Heading home!');
    hope.walkToFloor(1152, 578, 145, () => {
      if (this.activeVisitor) {
        this.activeVisitor.visible = false;
        this.activeVisitor.el.style.opacity = '0';
      }
    });
  }

  _finishVisit() {
    this._releaseCuddleCats();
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
    this.nextVisitCooldown = rand(52, 82);

    const kandy = this.sim.kandy;
    if (kandy) {
      kandy.cardStage = '';
      if (kandy.state === 'hosting_visitor') {
        kandy.endVisitorHost();
      }
      // Flush any Rani door request that waited while Hope exited!
      kandy.flushQueuedDoorRequest();
    }
  }

  // If Queen Rani calls Kandy to a door mid-visit, Hope waits warmly & Kandy rejoins seamlessly right after!
  onKandyTemporarilyInterrupted() {
    if (this.phase === 'ringing') return;
    if (this.activeVisitor && this.phase !== 'leaving') {
      this.activeVisitor.setSpeech('Hi Queen Rani! 👑');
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
      kandy.setSpeech('HOPE!! COME IN!! 🎉');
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

  update(dt) {
    if (this.activeVisitor) {
      this.activeVisitor.update(dt);
    }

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
      if (this.phaseTimer <= 0) {
        this._onKandyOpenedFrontDoor();
      }
    } else if (this.phase === 'entering') {
      if (this.phaseTimer <= 0) {
        // Safety watchdog: ensure Hope completes entry & starts jump greeting!
        if (this.activeVisitor) {
          this.activeVisitor.x = 1062;
          this.activeVisitor.y = 668;
          this.activeVisitor.waypoints = [];
          this.activeVisitor.onArrive = null;
        }
        this._startExcitedJumpGreeting();
      }
    } else if (this.phase === 'jump_greet') {
      if (this._tick >= 1.5) {
        this._tick = 0;
        this.sim.world.spawnParticles(1006, 535, 'confetti', 6);
      }
      if (this.phaseTimer <= 0) {
        this._startMoveToCards();
      }
    } else if (this.phase === 'move_cards') {
      if (this.phaseTimer <= 0) {
        // Watchdog: never get stuck walking to cards!
        this._beginOpenCardsAction();
      }
    } else if (this.phase === 'open_cards') {
      const elapsed = CARD_ACTION_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const hope = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      // Synchronized 15-second 4-beat Trading Card Pack Rip & Rainbow Holo Celebration!
      if (this._beatIdx === 0 && elapsed >= 3.8) {
        this._beatIdx = 1;
        if (hope) { hope.cardStage = 'reveal'; hope.setSpeech('OMG RAINBOW HOLO!! 🌈'); hope._dirtyPose = true; }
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

      if (this.phaseTimer <= 0) {
        this._startCatCuddlePile();
      }
    } else if (this.phase === 'cuddle_pile') {
      if (this._tick >= 1.9) {
        this._tick = 0;
        this.activeVisitor?.setSpeech('So many cuddles!! 🥰');
        for (const cat of this._cuddleCats) {
          this.sim.world.spawnParticles(cat.x, cat.y - 58, 'heart', 3);
        }
        this.sim.soundFx.playPurr('billie');
      }
      if (this.phaseTimer <= 0) {
        this._startMoveToVr();
      }
    } else if (this.phase === 'move_vr') {
      if (this.phaseTimer <= 0) {
        this._beginVrPlayAction();
      }
    } else if (this.phase === 'vr_play') {
      const elapsed = VR_ACTION_SECONDS - this.phaseTimer;
      const kandy = this.sim.kandy;
      const hope = this.activeVisitor;
      const kandyHere = kandy && kandy.state === 'hosting_visitor' && kandy.waypoints.length === 0;

      // Synchronized 15-second 4-beat VR Headset Co-Op Adventure!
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

      if (this.phaseTimer <= 0) {
        this._startGoodbyeAndLeave();
      }
    } else if (this.phase === 'move_exit') {
      if (this.phaseTimer <= 0) {
        this._beginLeavingDoor();
      }
    } else if (this.phase === 'leaving') {
      if (this.phaseTimer <= 0) {
        this._finishVisit();
      }
    }
  }
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.VisitorActor = VisitorActor;
global.BiddyBoo.VisitorManager = VisitorManager;
})(window);
