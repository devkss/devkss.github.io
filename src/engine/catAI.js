// Autonomous Personality & Multi-Pet Social Behavior Engine (V1.3)
// Starring Rani (Queen), Raja (Joker), Billie (Strong Silent Guardian) & Milo (Bow-Tie Chihuahua)!
// Smooth 60 FPS motion with velocity easing, elastic jump squash-and-stretch,
// parabolic furniture jumping, knockable props, and 5 rich multi-pet social scripts!

(function (global) {
const { CAT_PROFILES, CAT_ORDER, renderCatSVG, ROOM } = global.BiddyBoo;

// Hard safety cap: no cat ever stays outside longer than 1 minute!
const MAX_OUTSIDE_SECONDS = 60.0;

function rand(lo, hi) {
  return lo + Math.random() * (hi - lo);
}

function pickWeighted(items) {
  let total = 0;
  for (const it of items) total += Math.max(0, it.w);
  if (total <= 0) return items[0];
  let r = Math.random() * total;
  for (const it of items) {
    r -= Math.max(0, it.w);
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

class PetActor {
  constructor(id, sim, startX, startY) {
    this.id = id;
    this.profile = CAT_PROFILES[id];
    this.isDog = this.profile.species === 'dog';
    this.sim = sim;

    this.x = startX;
    this.y = startY;
    this.facing = id === 'billie' ? 1 : (id === 'raja' ? -1 : (id === 'milo' ? -1 : 1));
    this.scale = ROOM.depthScale(startY) * this.profile.scale;

    // Smooth locomotion & elastic squash-and-stretch spring
    this.currentVel = 0;
    this.squash = 0;       // positive = wide/flat landing squash; negative = tall takeoff stretch
    this.squashVel = 0;

    // Visual rig state
    this.posture = 'sit';
    this.mood = this.profile.defaultMood;
    this.speed = 0;
    this.phase = Math.random() * 10;
    this.speech = '';
    this.jumpTilt = 0;
    this.underBlanket = false;
    this.carryingTeddy = false;
    this.visible = true;
    this.blink = 0;
    this.blinkTimer = rand(2.2, 5.5);
    this.catnipDazedTimer = 0;
    this._dazedTick = 0;
    this._dazedPause = 0;

    // State machine
    this.state = 'idle';
    this.statusText = 'Chilling';
    this.stateTimer = rand(1.0, 2.8);
    this.subStep = 0;
    this.currentSpot = null;
    this.targetSpot = null;
    this.pendingAction = null;
    this.waypoints = [];
    this.moveSpeed = 105;

    // Jump arc kinematics
    this.jumpData = null;

    // Internal needs / personality cooldowns
    this.hunger = rand(0.2, 0.6);
    this.energy = rand(0.4, 0.9);
    this.socialCooldown = rand(5, 12);
    this.spookCooldown = 0;
    this.knockCooldown = rand(4, 10);
    this.flapCooldown = rand(14, 28);
    this.scareCooldown = 0;
    this.peeCooldown = rand(14, 28);
    this.poopCooldown = rand(26, 48);
    this.teddyCooldown = rand(16, 32);
    this.inSocialScript = false;
    this.outsideElapsed = 0;

    // Cel animation render throttle (~22 FPS twos!)
    this._renderAccum = 0;
    this._dirtyPose = true;

    // DOM Element
    this.el = document.createElement('div');
    this.el.className = `cat-actor cat-${id}`;
    this.el.dataset.cat = id;
    this.el.title = `${this.profile.name} — ${this.profile.title} (click to interact!)`;

    this.svgWrap = document.createElement('div');
    this.svgWrap.className = 'cat-svg-wrap';
    this.el.appendChild(this.svgWrap);

    this.el.addEventListener('click', (e) => {
      e.stopPropagation();
      this.sim.handlePetClick(this);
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

  // Execute a user-created Custom Action from the BiddyBoo Cartoon Studio! (V1.21)
  executeCustomAction(act) {
    if (!act) return;
    const sc = global.BiddyBoo.studioConfig;
    const sp = ROOM.SPOTS[act.spotId] || ROOM.KANDY_SPOTS[act.spotId] || null;
    const runPose = () => {
      this.state = 'action';
      this.activeAction = 'custom_' + act.id;
      this.posture = act.posture || 'sit';
      this.mood = act.mood || this.profile.defaultMood;
      this.speed = 0;
      this.stateTimer = Math.max(1.5, Number(act.duration) || 5.0);
      this._actionTick = 0;
      const lines = String(act.speech || '').split('|').map((s) => s.trim()).filter(Boolean);
      this.setSpeech(lines.length ? lines[Math.floor(Math.random() * lines.length)] : '');
      this.setStatus(act.status || act.name || 'Doing custom action!');
      if (act.sfx && sc) sc.playSfxById(act.sfx, this.sim.soundFx);
      if (act.particle && act.particle !== 'none') {
        this.sim.world.spawnParticles(this.x, this.y - 54, act.particle, 5);
      }
      if (act.burst) {
        this.sim.world.spawnBurst(this.x, this.y - 84, act.burst, '#ffe47a');
      }
      this._dirtyPose = true;
    };

    if (sp && ROOM.SPOTS[act.spotId] && !sp.elevated) {
      this.ensureOnFloor(() => {
        this.setStatus(`Heading to ${sp.label || 'spot'} (${act.name})`);
        this.walkToFloor(sp.x, sp.y, 'walk', () => {
          this.facing = sp.facing || this.facing;
          runPose();
        });
      });
    } else if (sp && ROOM.SPOTS[act.spotId] && sp.elevated && !this.isDog) {
      this.setStatus(`Hopping to ${sp.label || 'spot'} (${act.name})`);
      this.goToSpot(act.spotId, 'sit', 'walk');
      // Apply custom pose smoothly once arrived
      const origStart = this.startSpotAction.bind(this);
      this._pendingCustomAfterSpot = act;
    } else {
      const targetPt = sp ? ROOM.clampToWalkableFloor(sp.x, sp.y) : ROOM.clampToWalkableFloor(rand(560, 1080), rand(650, 720));
      this.ensureOnFloor(() => {
        this.setStatus(`Heading over for ${act.name}`);
        this.walkToFloor(targetPt.x, targetPt.y, 'walk', runPose);
      });
    }
  }

  // Subtle cartoon squash-and-stretch impulse (e.g. +0.16 on landing, -0.14 on leap!)
  pulseSquash(amount) {
    this.squash = amount;
    this.squashVel = 0;
  }

  setUnderBlanket(val) {
    if (this.underBlanket !== val) {
      this.underBlanket = val;
      if (this.id === 'milo') {
        this.sim.world.setMiloUnderBlanket(val);
      }
      this._dirtyPose = true;
    }
  }

  claimSpot(spotId) {
    this.releaseSpot();
    this.currentSpot = spotId;
    this.sim.occupiedSpots.set(spotId, this.id);
  }

  releaseSpot() {
    if (this.underBlanket) this.setUnderBlanket(false);
    if (this.currentSpot && this.sim.occupiedSpots.get(this.currentSpot) === this.id) {
      this.sim.occupiedSpots.delete(this.currentSpot);
    }
    this.currentSpot = null;
  }

  isSpotFree(spotId) {
    const owner = this.sim.occupiedSpots.get(spotId);
    return !owner || owner === this.id;
  }

  // True whenever this pet is outside, mid-cat-flap, actively demanding a door, carried by Maggie, Rani avoiding Lacy, or mid-catnip trip!
  isBusyOutsideOrDoor() {
    return !this.visible
      || this.state === 'cat_flap_trip'
      || this.state === 'rani_outside_trip'
      || this.state === 'rani_avoiding_lacy'
      || this.state === 'held_by_visitor'
      || this.state === 'catnip_dazed'
      || this.activeAction === 'catnip_roll'
      || this.activeAction === 'door_meow'
      || this.activeAction === 'door_bark_maggie'
      || this.targetSpot === 'cat_flap';
  }

  walkToFloor(tx, ty, speedMode = 'walk', onArrive = null) {
    if (this.underBlanket) this.setUnderBlanket(false);
    const clamped = ROOM.clampToWalkableFloor(tx, ty);
    this.waypoints = ROOM.buildFloorPath(this.x, this.y, clamped.x, clamped.y);
    this.onArrive = onArrive;
    this.speedMode = speedMode;
    this.moveSpeed = speedMode === 'run'
      ? (this.id === 'raja' ? 240 : (this.id === 'milo' ? 225 : 195))
      : (this.id === 'billie' ? 84 : (this.id === 'milo' ? 132 : 110));
    this.state = 'walking';
    this.posture = 'quadruped';
    this.speed = speedMode === 'run' ? 2.2 : 1.0;
    this.mood = speedMode === 'run' ? 'playful' : this.profile.defaultMood;
    this.setSpeech('');
    this._dirtyPose = true;
  }

  jumpTo(tx, ty, targetScale, duration = 0.56, onLand = null) {
    if (this.underBlanket) this.setUnderBlanket(false);
    this.state = 'jumping';
    this.posture = 'jump';
    this.speed = 2.0;
    this.currentVel = 0;
    this.facing = tx >= this.x ? 1 : -1;
    this.setSpeech('');
    this.pulseSquash(-0.14); // upward launch stretch!
    const dist = Math.hypot(tx - this.x, ty - this.y);
    const arcHeight = Math.max(46, Math.min(135, dist * 0.32 + Math.abs(ty - this.y) * 0.35));
    this.jumpData = {
      sx: this.x, sy: this.y, sScale: this.scale,
      tx, ty, tScale: targetScale,
      arcHeight,
      t: 0,
      dur: duration,
      onLand,
    };
    this._dirtyPose = true;
  }

  ensureOnFloor(thenCallback) {
    if (this.underBlanket) this.setUnderBlanket(false);
    if (this.currentSpot && ROOM.SPOTS[this.currentSpot]?.elevated) {
      const sp = ROOM.SPOTS[this.currentSpot];
      const jf = sp.jumpFrom || ROOM.clampToWalkableFloor(this.x, 665);
      this.releaseSpot();
      this.jumpTo(jf.x, jf.y, ROOM.depthScale(jf.y) * this.profile.scale, 0.50, () => {
        this.pulseSquash(0.15);
        this.sim.world.spawnParticles(this.x, this.y, 'dust', 3);
        thenCallback();
      });
    } else {
      this.releaseSpot();
      thenCallback();
    }
  }

  goToSpot(spotId, actionAfter, speedMode = 'walk') {
    const sp = ROOM.SPOTS[spotId];
    if (!sp) return;
    this.targetSpot = spotId;
    this.pendingAction = actionAfter;

    this.ensureOnFloor(() => {
      if (sp.elevated) {
        const jf = sp.jumpFrom;
        this.setStatus(`Heading to ${sp.label}`);
        this.walkToFloor(jf.x, jf.y, speedMode, () => {
          this.facing = sp.x >= this.x ? 1 : -1;
          this.claimSpot(spotId);
          this.jumpTo(sp.x, sp.y, (sp.scale || 0.9) * this.profile.scale, 0.58, () => {
            this.facing = sp.facing ?? this.facing;
            this.pulseSquash(0.15);
            this.sim.world.spawnParticles(this.x, this.y, 'dust', 3);
            this.startSpotAction(sp, actionAfter);
          });
        });
      } else {
        this.setStatus(`Heading to ${sp.label}`);
        this.walkToFloor(sp.x, sp.y, speedMode, () => {
          this.claimSpot(spotId);
          this.facing = sp.facing ?? this.facing;
          this.startSpotAction(sp, actionAfter);
        });
      }
    });
  }

  triggerSpook(fleeFromX = null) {
    if (this.isDog) {
      // Milo's scared reaction is bolting under the sofa!
      this.sim.triggerMiloScaredToSofa();
      return;
    }
    if (this.inSocialScript && (this.state === 'spooked' || this.state === 'being_petted')) return;
    if (!this.visible) return;
    this.spookCooldown = 5.5;
    this.releaseSpot();
    this.waypoints = [];
    this.jumpData = null;
    this.state = 'spooked';
    this.posture = 'quadruped';
    this.mood = 'spook';
    this.speed = 0;
    this.stateTimer = 0.95;
    this.pulseSquash(-0.18);
    this.setSpeech(Math.random() < 0.5 ? '!' : 'EEK!');
    this.setStatus('Spooked! EEK!');
    this.sim.soundFx.playSpook(this.id);
    this.sim.world.spawnParticles(this.x, this.y, 'dust', 6);
    this._fleeDir = fleeFromX !== null ? (this.x >= fleeFromX ? 1 : -1) : (Math.random() < 0.5 ? 1 : -1);
    this._dirtyPose = true;
  }

  startSpotAction(spot, action) {
    if (this._pendingCustomAfterSpot) {
      const act = this._pendingCustomAfterSpot;
      this._pendingCustomAfterSpot = null;
      const sc = global.BiddyBoo.studioConfig;
      this.state = 'action';
      this.activeAction = 'custom_' + act.id;
      this.posture = act.posture || 'sit';
      this.mood = act.mood || this.profile.defaultMood;
      this.speed = 0;
      this.stateTimer = Math.max(1.5, Number(act.duration) || 5.0);
      this._actionTick = 0;
      const lines = String(act.speech || '').split('|').map((s) => s.trim()).filter(Boolean);
      this.setSpeech(lines.length ? lines[Math.floor(Math.random() * lines.length)] : '');
      this.setStatus(act.status || act.name || 'Doing custom action!');
      if (act.sfx && sc) sc.playSfxById(act.sfx, this.sim.soundFx);
      if (act.particle && act.particle !== 'none') {
        this.sim.world.spawnParticles(this.x, this.y - 54, act.particle, 5);
      }
      if (act.burst) {
        this.sim.world.spawnBurst(this.x, this.y - 84, act.burst, '#ffe47a');
      }
      this._dirtyPose = true;
      return;
    }

    this.state = 'action';
    this.activeAction = action;
    this.subStep = 0;
    this._actionTick = 0;
    this.currentVel = 0;

    switch (action) {
      case 'eat':
        this.posture = 'quadruped';
        this.mood = 'eat';
        this.speed = 0;
        this.stateTimer = rand(4.5, 7.2);
        this.hunger = Math.max(0, this.hunger - 0.6);
        this.setSpeech(this.id === 'rani' ? 'MEOW!' : (this.isDog ? 'hehe NOM' : 'NOM'));
        this.setStatus(this.isDog ? 'Sneaking cat food!' : 'Eating from bowl');
        if (this.id === 'rani') this.sim.soundFx.playMeow('rani');
        break;

      case 'drink':
        this.posture = 'quadruped';
        this.mood = 'eat';
        this.speed = 0;
        this.stateTimer = rand(3.5, 5.2);
        this.hunger = Math.max(0, this.hunger - 0.25);
        this.setSpeech('slurp');
        this.setStatus('Drinking water');
        break;

      case 'litter':
        this.posture = 'quadruped';
        this.mood = 'dig';
        this.speed = 0;
        this.stateTimer = 5.8;
        this.setSpeech('');
        this.setStatus('Using the litter tray');
        break;

      case 'door_meow':
        this.posture = 'sit';
        this.mood = 'meow';
        this.speed = 0;
        this.stateTimer = this.id === 'rani' ? 14.0 : rand(4.8, 7.0);
        this.setSpeech('MEOW!');
        this.setStatus(`Demanding ${spot.label} opened!`);
        this.sim.soundFx.playMeow(this.id);
        if (this.id === 'rani') {
          this._doorSide = spot.id === 'back_door' ? 'back' : 'front';
          this.sim.requestDoorService(this._doorSide, 'out');
        }
        break;

      case 'yap':
        // Milo's energetic Chihuahua barking!
        this.posture = 'sit';
        this.mood = 'yap';
        this.speed = 0;
        this.stateTimer = rand(3.5, 5.5);
        this.pulseSquash(-0.08);
        this.setSpeech('ARF!');
        this.setStatus('Barking energetically!');
        this.sim.soundFx.playBark();
        break;

      case 'door_bark_maggie':
        // Milo barking faithfully at the closed KANDY Front Door for 10 seconds after Mum Maggie leaves!
        this.posture = 'sit';
        this.mood = 'yap';
        this.facing = 1;
        this.speed = 0;
        this.stateTimer = 10.0;
        this._actionTick = 0;
        this.pulseSquash(-0.10);
        this.setSpeech('MUM!! ARF!!');
        this.setStatus('Barking at door for Mum Maggie!');
        this.sim.soundFx.playBark({ forced: true });
        break;

      case 'party_trick':
        // Milo's signature party trick: rising up on 2 hind legs, waving front paws, pink tongue out!!
        this.posture = 'party_trick';
        this.mood = 'playful';
        this.speed = 0;
        this.stateTimer = rand(4.2, 6.2);
        this.pulseSquash(-0.12);
        this.setSpeech('TA-DA!');
        this.setStatus('Party trick! (2 legs + tongue!)');
        this.sim.soundFx.playHappyBark();
        break;

      case 'sofa_hide':
        // Milo terrified of Queen Rani — tucked low under the navy sofa peeking nervously out!
        this.posture = 'sofa_hide';
        this.mood = 'scared';
        this.speed = 0;
        this.stateTimer = rand(4.5, 6.5);
        this.setSpeech('is she gone?!');
        this.setStatus('Hiding under the sofa from Rani!');
        this.sim.soundFx.playWhimper();
        break;

      case 'pee_mat':
        this.posture = 'pee_mat';
        this.mood = 'relief';
        this.facing = -1;
        this.speed = 0;
        this.stateTimer = 4.2;
        this.peeCooldown = rand(36, 62);
        this.setSpeech(Math.random() < 0.5 ? 'ahhh~ relief! 🎀' : 'good boy on the mat! ✨');
        this.setStatus('Cocking his leg on the pee mat! 🎀');
        this.sim.world.showPeeMatSpot(18.0);
        if (this.sim.soundFx.playPeeTrickle) this.sim.soundFx.playPeeTrickle();
        break;

      case 'use_flap':
        this.posture = 'quadruped';
        this.mood = 'playful';
        this.speed = 1.0;
        this.state = 'cat_flap_trip';
        this.subStep = 0;
        this.stateTimer = 0.55;
        this.flapCooldown = rand(26, 48);
        this.setSpeech('');
        this.setStatus('Sneaking out the cat flap');
        this.sim.world.triggerCatFlap();
        break;

      case 'knock': {
        const candidateIds = [spot.propId, spot.altPropId].filter(Boolean);
        const standingId = candidateIds.find((pid) => this.sim.world.props.get(pid)?.state === 'standing');
        if (standingId) {
          this.posture = 'sit';
          this.mood = 'playful';
          this.speed = 0;
          this.state = 'knocking_prop';
          this.knockTargetId = standingId;
          this.subStep = 0;
          this.stateTimer = 1.2;
          this.knockCooldown = rand(9, 18);
          this.setSpeech('hehe...');
          this.setStatus(`Eyeing the ${this.sim.world.props.get(standingId).name}...`);
        } else {
          this.startSpotAction(spot, 'sit');
        }
        break;
      }

      case 'type_keyboard':
        this.posture = 'quadruped';
        this.mood = 'dig';
        this.speed = 0;
        this.stateTimer = rand(3.5, 5.2);
        this.setSpeech('tap tap');
        this.setStatus('Walking across the keyboard!');
        this.sim.world.triggerKeyboardTyping();
        break;

      case 'sleep': {
        this.posture = 'sleep';
        this.mood = 'happy';
        this.speed = 0;
        this.stateTimer = rand(7.5, 13.0);
        this.energy = Math.min(1, this.energy + 0.55);
        const onBlanket = this.id === 'milo' && spot.id === 'milo_blanket';
        this.setUnderBlanket(onBlanket);
        this.setSpeech('Zzz');
        this.setStatus(onBlanket ? 'Snuggled under his blanket' : `Napping on ${spot.label}`);
        break;
      }

      case 'stretch':
        this.posture = 'stretch';
        this.mood = 'happy';
        this.speed = 0;
        this.stateTimer = rand(2.6, 3.8);
        this.setSpeech('ahhh~');
        this.setStatus('Having a big stretch');
        break;

      case 'groom':
        this.posture = 'sit';
        this.mood = 'groom';
        this.speed = 0;
        this.stateTimer = rand(3.5, 5.6);
        this.setSpeech('');
        this.setStatus('Grooming fur');
        break;

      case 'eat_own_bowl':
        this.posture = 'quadruped';
        this.mood = 'eat';
        this.speed = 0;
        this.stateTimer = rand(4.5, 6.8);
        this.hunger = Math.max(0, this.hunger - 0.65);
        this.setSpeech(Math.random() < 0.5 ? 'NOM NOM! My bowl! 🦴' : 'Yummy kibble! 🦴');
        this.setStatus('Eating from his own turquoise bowl! 🦴');
        this.sim.soundFx.playHappyBark();
        break;

      case 'watch_tv':
      case 'watch_cat_tv':
        this.posture = 'sit';
        this.mood = this.id === 'raja' ? 'chatter' : 'playful';
        this.speed = 0;
        this.stateTimer = rand(5.2, 8.0);
        // Flip the wall TV onto Cat TV (birds & darting mouse!) when a cat watches from the armchair or floor!
        if (!this.isDog && !this.sim.visitorManager?.isVisitorInside()) {
          this.sim.world.setTvOn(true, 'cat_tv');
        }
        this.setSpeech(this.id === 'raja' ? 'ek-ek-ek! Cat TV! 📺🐦' : (this.id === 'rani' ? 'oooh birdies! 📺👑' : 'birdies on telly 📺'));
        this.setStatus(spot.id === 'armchair' ? 'Watching Cat TV in the armchair! 📺🐦' : 'Watching Cat TV! 📺🐦');
        if (this.id === 'raja') this.sim.soundFx.playChatter();
        break;

      case 'watch_window':
        this.posture = 'sit';
        this.mood = 'playful';
        this.speed = 0;
        this.stateTimer = rand(4.0, 6.5);
        this.setSpeech('ek-ek-ek');
        this.setStatus('Birdwatching out the window');
        this.sim.soundFx.playChatter();
        break;

      default:
        this.posture = 'sit';
        this.mood = this.profile.defaultMood;
        this.speed = 0;
        this.stateTimer = rand(3.5, 6.5);
        this.setSpeech('');
        this.setStatus(`Chilling at ${spot.label}`);
        break;
    }
    this._dirtyPose = true;
  }

  pickNextBehavior() {
    if (this.inSocialScript) return;

    // 1. User-tossed floor toys/treats/catnip (cats sprint straight for catnip; Milo never takes catnip!)
    const toys = this.sim.world.toys.filter((t) => !t.consumed && (!this.isDog || t.type !== 'catnip'));
    if (toys.length > 0) {
      const catnipToy = !this.isDog ? toys.find((t) => t.type === 'catnip') : null;
      if (catnipToy) {
        this.chaseToy(catnipToy);
        return;
      }
      if (this.id === 'raja' || this.id === 'milo' || Math.random() < 0.5) {
        this.chaseToy(toys[0]);
        return;
      }
    }

    // 2. Coordinated Multi-Pet Social Scripts!
    const hopeVisiting = this.sim.visitorManager?.isVisitorInside() && this.sim.visitorManager.activeId === 'hope';
    const gavinDisco = Boolean(this.sim.world.discoActive);
    if (this.socialCooldown <= 0 && !this.sim.activeSocialScript && !gavinDisco) {
      if (this.id === 'raja') {
        const roll = Math.random();
        if (!hopeVisiting && roll < 0.28 && this.sim.tryStartRajaBothersRani()) return;
        if (!hopeVisiting && roll >= 0.28 && roll < 0.56 && this.sim.tryStartMiloPlaysWithRaja()) return;
      }
      if (this.id === 'rani' && !hopeVisiting && this.sim.kitchenPlotCooldown <= 0 && Math.random() < 0.28) {
        if (this.sim.tryStartCatKitchenPlot()) return;
      }
      if (this.id === 'billie' && !hopeVisiting && Math.random() < 0.34) {
        if (this.sim.tryStartBillieGreetsRani()) return;
      }
      if (this.id === 'milo' && !hopeVisiting) {
        const roll = Math.random();
        if (roll < 0.26 && this.sim.tryStartMiloPlaysWithRaja()) return;
        if (roll >= 0.26 && roll < 0.50 && this.sim.tryStartMiloBowlBillieWards()) return;
        if (roll >= 0.50 && roll < 0.72 && this.sim.tryStartMiloScaredByRani()) return;
      }
    }

    // 3. Dedicated Behavior Menu for MILO THE CHIHUAHUA!
    if (this.id === 'milo') {
      this._pickMiloBehavior();
      return;
    }

    // 4. Cat Behavior Menu (Rani, Raja, Billie)
    const choices = [];
    const hopeInside = this.sim.visitorManager?.isVisitorInside() && this.sim.visitorManager.activeId === 'hope';
    const lacyInside = this.sim.visitorManager?.isVisitorInside() && this.sim.visitorManager.activeId === 'lacy';
    const maxInside = this.sim.visitorManager?.isVisitorInside() && this.sim.visitorManager.activeId === 'max';
    const hopeActor = hopeInside ? this.sim.visitorManager.activeVisitor : null;
    const adoreActor = (hopeInside || lacyInside) ? this.sim.visitorManager.activeVisitor : null;
    const maxActor = maxInside ? this.sim.visitorManager.activeVisitor : null;

    // While Max is visiting: Max loves the cats & ALL 3 cats (Rani, Raja & Billie) like having him around!
    if (maxActor && (this.id === 'rani' || this.id === 'raja' || this.id === 'billie')) {
      choices.push({
        w: 28,
        fn: () => {
          const offsetMap = { rani: 82, raja: -74, billie: 112 };
          const pt = ROOM.clampToWalkableFloor(maxActor.x + (offsetMap[this.id] || 75), Math.min(716, maxActor.y + 42));
          this.ensureOnFloor(() => {
            this.setStatus('Trotting over to say hi to Max! ♥');
            this.walkToFloor(pt.x, pt.y, 'walk', () => {
              this.facing = maxActor.x >= this.x ? 1 : -1;
              this.state = 'action';
              this.activeAction = 'sit';
              this.posture = 'sit';
              this.mood = this.id === 'billie' ? 'greet' : 'happy';
              this.speed = 0;
              this.stateTimer = rand(3.2, 4.8);
              this.setSpeech(this.id === 'rani' ? 'purr~ ♥' : (this.id === 'raja' ? 'prrr-ip ♥' : 'mrow ♥'));
              this.setStatus('Liking having Max around! ♥');
              this.sim.world.spawnParticles(this.x, this.y - 58, 'heart', 2);
              if (this.id === 'raja') this.sim.soundFx.playChirp('raja');
              else this.sim.soundFx.playPurr(this.id);
              this._dirtyPose = true;
            });
          });
        },
      });
    }

    // While Hope OR Lacy is visiting: Raja & Billie LOVE smothering them with cuddles & purrs!
    if (adoreActor && (this.id === 'raja' || this.id === 'billie')) {
      const targetName = lacyInside ? 'Lacy' : 'Hope';
      choices.push({
        w: 38,
        fn: () => {
          const offsetX = this.id === 'raja' ? -56 : 58;
          const pt = ROOM.clampToWalkableFloor(adoreActor.x + offsetX, adoreActor.y + 8);
          this.ensureOnFloor(() => {
            this.setStatus(`Trotting over to love ${targetName}! ♥`);
            this.walkToFloor(pt.x, pt.y, this.id === 'raja' ? 'run' : 'walk', () => {
              this.facing = adoreActor.x >= this.x ? 1 : -1;
              this.state = 'action';
              this.activeAction = 'sit';
              this.posture = 'sit';
              this.mood = this.id === 'billie' ? 'greet' : 'happy';
              this.speed = 0;
              this.stateTimer = rand(3.5, 5.2);
              this.setSpeech(this.id === 'raja' ? 'prrr-ip ♥' : 'mrow ♥♥');
              this.setStatus(lacyInside ? 'Adoring Lacy! ♥' : 'Smothering Hope with love! ♥');
              this.sim.world.spawnParticles(this.x, this.y - 58, 'heart', 3);
              if (this.id === 'raja') this.sim.soundFx.playChirp('raja');
              else this.sim.soundFx.playPurr('billie');
              this._dirtyPose = true;
            });
          });
        },
      });
    }

    // While Hope is visiting: Rani keeps away in quiet kitchen/high perches!
    if (hopeActor && this.id === 'rani') {
      if (this.isSpotFree('fridge_top')) choices.push({ w: 28, fn: () => this.goToSpot('fridge_top', 'sit') });
      if (this.isSpotFree('kitchen_counter')) choices.push({ w: 24, fn: () => this.goToSpot('kitchen_counter', 'sit') });
      if (this.isSpotFree('kitchen_floor')) choices.push({ w: 20, fn: () => this.goToSpot('kitchen_floor', 'groom') });
    }

    if (this.hunger > 0.42 || Math.random() < 0.25) {
      choices.push({ w: this.id === 'rani' ? 14 : 11, fn: () => this._pickBowl('eat') });
      choices.push({ w: 6, fn: () => this.goToSpot('bowl_water', 'drink') });
    }
    if (this.isSpotFree('litter_tray')) {
      choices.push({ w: 7, fn: () => this.goToSpot('litter_tray', 'litter') });
    }

    if (this.knockCooldown <= 0) {
      const knockSpots = ['coffee_table', 'kitchen_counter', 'sideboard_top', 'pc_desk'].filter((sid) => {
        if (!this.isSpotFree(sid)) return false;
        const sp = ROOM.SPOTS[sid];
        return [sp.propId, sp.altPropId].some((pid) => pid && this.sim.world.props.get(pid)?.state === 'standing');
      });
      if (knockSpots.length > 0) {
        const knockW = this.id === 'raja' ? 24 : (this.id === 'rani' ? 7 : 2);
        choices.push({
          w: knockW,
          fn: () => {
            const sid = knockSpots[Math.floor(Math.random() * knockSpots.length)];
            this.goToSpot(sid, 'knock', this.id === 'raja' ? 'run' : 'walk');
          },
        });
      }
    }

    const sc = global.BiddyBoo.studioConfig;
    const wOf = (id, defW) => (sc ? sc.getActionWeight(id, defW) : defW);

    if (this.id === 'rani') {
      const wDoor = wOf('rani_door_service', 20);
      if (wDoor > 0 && this.isSpotFree('front_door_mat') && !hopeActor) choices.push({ w: wDoor, fn: () => this.goToSpot('front_door_mat', 'door_meow') });
      if (wDoor > 0 && this.isSpotFree('back_door')) choices.push({ w: hopeActor ? Math.round(wDoor * 0.5) : Math.round(wDoor * 0.75), fn: () => this.goToSpot('back_door', 'door_meow') });
      const wPc = wOf('rani_pc_nap', 16);
      if (wPc > 0 && this.isSpotFree('pc_desk')) choices.push({ w: wPc, fn: () => this.goToSpot('pc_desk', Math.random() < 0.55 ? 'sleep' : 'type_keyboard') });
      const wGroom = wOf('rani_groom', 12);
      if (wGroom > 0 && this.isSpotFree('sofa_seat')) choices.push({ w: wGroom, fn: () => this.goToSpot('sofa_seat', Math.random() < 0.65 ? 'sleep' : 'groom') });
      if (this.isSpotFree('fridge_top')) choices.push({ w: 8, fn: () => this.goToSpot('fridge_top', 'sit') });
      if (this.isSpotFree('office_chair')) choices.push({ w: 8, fn: () => this.goToSpot('office_chair', 'sleep') });
    }

    if (this.id === 'raja') {
      choices.push({ w: 18, fn: () => this.startZoomies() });
      const wBlep = wOf('raja_blep_nap', 15);
      if (wBlep > 0 && this.isSpotFree('sofa_top')) choices.push({ w: wBlep, fn: () => this.goToSpot('sofa_top', 'sleep') });
      if (this.isSpotFree('fridge_top')) choices.push({ w: 9, fn: () => this.goToSpot('fridge_top', 'sit', 'run') });
      const wBirds = wOf('raja_birds', 9);
      if (wBirds > 0 && this.isSpotFree('kitchen_stool')) choices.push({ w: wBirds, fn: () => this.goToSpot('kitchen_stool', 'watch_window', 'run') });
      const wFlap = wOf('raja_flap', 9);
      if (wFlap > 0 && this.flapCooldown <= 0 && this.isSpotFree('cat_flap')) choices.push({ w: wFlap, fn: () => this.goToSpot('cat_flap', 'use_flap', 'run') });
    }

    if (this.id === 'billie') {
      if (this.isSpotFree('armchair')) choices.push({ w: 20, fn: () => this.goToSpot('armchair', Math.random() < 0.45 ? 'watch_cat_tv' : (Math.random() < 0.6 ? 'sleep' : 'sit')) });
      const wCounter = wOf('billie_counter_chill', 14);
      if (wCounter > 0 && this.isSpotFree('kitchen_counter')) choices.push({ w: wCounter, fn: () => this.goToSpot('kitchen_counter', Math.random() < 0.5 ? 'sit' : 'sleep') });
      if (this.isSpotFree('stairs_step')) choices.push({ w: 13, fn: () => this.goToSpot('stairs_step', 'sit') });
      if (this.isSpotFree('kitchen_floor')) choices.push({ w: 12, fn: () => this.goToSpot('kitchen_floor', Math.random() < 0.5 ? 'sit' : 'sleep') });
      const wBFlap = wOf('billie_flap', 10);
      if (wBFlap > 0 && this.flapCooldown <= 0 && this.isSpotFree('cat_flap')) choices.push({ w: wBFlap, fn: () => this.goToSpot('cat_flap', 'use_flap', 'walk') });
    }

    // Any cat can hop onto the Navy Armchair to watch Cat TV (fluttering birds & darting mouse!) (V1.22)
    if (this.isSpotFree('armchair') && !this.sim.visitorManager?.isVisitorInside()) {
      choices.push({ w: 11, fn: () => this.goToSpot('armchair', 'watch_cat_tv') });
    }

    // Inject any user-created Custom Actions from the BiddyBoo Cartoon Studio! (V1.21)
    if (sc) {
      for (const cact of sc.getCustomActions(this.id)) {
        choices.push({ w: cact.weight || 18, fn: () => this.executeCustomAction(cact) });
      }
    }

    choices.push({
      w: 11,
      fn: () => {
        const pt = ROOM.clampToWalkableFloor(rand(180, 1140), rand(600, 725));
        this.ensureOnFloor(() => {
          this.setStatus('Wandering around the house');
          this.walkToFloor(pt.x, pt.y, 'walk', () => {
            const act = ['sit', 'stretch', 'groom', 'sleep'][Math.floor(Math.random() * 4)];
            this.startSpotAction({ label: pt.x < 495 ? 'the Kitchen' : 'the Living Room' }, act);
          });
        });
      },
    });
    if (this.isSpotFree('tv_watch') && this.sim.world.tvOn) choices.push({ w: 8, fn: () => this.goToSpot('tv_watch', 'watch_tv') });
    if (this.isSpotFree('sunny_floor_center')) choices.push({ w: 7, fn: () => this.goToSpot('sunny_floor_center', Math.random() < 0.5 ? 'sleep' : 'stretch') });

    pickWeighted(choices).fn();
  }

  _pickMiloBehavior() {
    const choices = [];
    const hopeInside = this.sim.visitorManager?.isVisitorInside() && this.sim.visitorManager.activeId === 'hope';
    if (hopeInside) {
      // While Hope is visiting, Milo prefers keeping away in the kitchen or under the sofa!
      if (this.isSpotFree('under_sofa')) {
        choices.push({ w: 28, fn: () => this.goToSpot('under_sofa', 'sofa_hide', 'run') });
      }
      choices.push({
        w: 32,
        fn: () => {
          const pt = ROOM.clampToWalkableFloor(rand(200, 420), rand(605, 695));
          this.ensureOnFloor(() => {
            this.setStatus('Keeping away from Hope in the kitchen');
            this.walkToFloor(pt.x, pt.y, 'walk', () => {
              this.startSpotAction({ label: 'Kitchen corner' }, 'sit');
            });
          });
        },
      });
      pickWeighted(choices).fn();
      return;
    }

    const sc = global.BiddyBoo.studioConfig;
    const wOf = (id, defW) => (sc ? sc.getActionWeight(id, defW) : defW);

    // 1. Milo's signature 2-leg waving party trick!
    const wTrick = wOf('milo_party_trick', 19);
    if (wTrick > 0) choices.push({
      w: wTrick,
      fn: () => {
        const pt = ROOM.clampToWalkableFloor(rand(620, 1080), rand(668, 725));
        this.ensureOnFloor(() => {
          this.walkToFloor(pt.x, pt.y, 'run', () => {
            this.startSpotAction({ label: 'Living Room' }, 'party_trick');
          });
        });
      },
    });

    // 2. Play with & guard his own special lime-yellow ball!
    const wBall = wOf('milo_ball', 22);
    if (wBall > 0) choices.push({ w: wBall, fn: () => this.playWithMiloBall() });

    // 3. Snuggle UNDER his cosy sky-blue plaid blanket for a nap!
    const wBlanket = wOf('milo_blanket', this.energy < 0.55 ? 24 : 15);
    if (wBlanket > 0 && this.isSpotFree('milo_blanket')) {
      choices.push({ w: wBlanket, fn: () => this.goToSpot('milo_blanket', 'sleep', 'walk') });
    }

    // 4. Energetic yapping around the living room!
    choices.push({
      w: 18,
      fn: () => {
        const pt = ROOM.clampToWalkableFloor(rand(560, 1140), rand(650, 728));
        this.ensureOnFloor(() => {
          this.setStatus('Trotting around happily');
          this.walkToFloor(pt.x, pt.y, Math.random() < 0.5 ? 'run' : 'walk', () => {
            this.startSpotAction({ label: 'Living Room' }, 'yap');
          });
        });
      },
    });

    // 5. Hungry Milo: 50/50 chance of eating from his OWN turquoise bowl next to the pee mat OR sneaking a cat bowl (where Billie warns him off!) (V1.22)
    const wEat = wOf('milo_sneak_food', 16);
    if (wEat > 0 && (this.isSpotFree('milo_bowl') || this.isSpotFree('bowl_food_1'))) {
      choices.push({
        w: wEat,
        fn: () => {
          const useOwnBowl = this.isSpotFree('milo_bowl') && (!this.isSpotFree('bowl_food_1') || Math.random() < 0.5);
          if (useOwnBowl) {
            this.setStatus('Trotting to his own turquoise bowl! 🦴');
            this.goToSpot('milo_bowl', 'eat_own_bowl', 'walk');
          } else {
            if (!this.sim.activeSocialScript && Math.random() < 0.7 && this.sim.tryStartMiloBowlBillieWards()) return;
            this.goToSpot('bowl_food_1', 'eat', 'walk');
          }
        },
      });
    }

    // 5B. Carry his favourite scruffy brown teddy bear around OR hilariously hump it (until Kandy sprays him!) (V1.22)
    if (this.teddyCooldown <= 0 && this.sim.world.miloTeddy?.state === 'floor') {
      const wCarry = wOf('milo_carry_teddy', 12);
      if (wCarry > 0) {
        choices.push({ w: wCarry, fn: () => this.startCarryTeddy() });
      }
      const wHump = wOf('milo_hump_teddy', 10);
      if (
        wHump > 0 &&
        !this.sim.activeSocialScript &&
        !this.sim.visitorManager?.isVisitorInside() &&
        this.sim.kandy &&
        this.sim.kandy.state !== 'drunk_wander' &&
        !this.sim.kandy.poopCleanupTask &&
        !this.sim.kandy.sprayMiloTask
      ) {
        choices.push({
          w: wHump,
          fn: () => {
            if (!this.sim.tryStartMiloTeddyHump()) this.startCarryTeddy();
          },
        });
      }
    }

    // 6. Hop onto low navy sofa seat (only if Queen Rani isn't already there!)
    if (this.isSpotFree('sofa_seat') && this.sim.cats.rani.currentSpot !== 'sofa_seat') {
      choices.push({ w: 8, fn: () => this.goToSpot('sofa_seat', Math.random() < 0.5 ? 'yap' : 'sit', 'run') });
    }

    // 7. Cock leg & wee cleanly on Milo's kitchen pee mat beside the back door! (V1.20)
    const wPee = wOf('milo_pee_mat', 12);
    if (wPee > 0 && this.peeCooldown <= 0 && this.isSpotFree('milo_pee_mat')) {
      choices.push({
        w: wPee,
        fn: () => {
          this.setStatus('Trotting to his kitchen pee mat!');
          this.goToSpot('milo_pee_mat', 'pee_mat', 'walk');
        },
      });
    }

    // 8. Random house poop accident with steam -> run & yelp to Kandy -> lead Kandy back -> poo bag into bin! (V1.20)
    const wPoop = wOf('milo_poop_accident', 10);
    if (
      wPoop > 0 &&
      this.poopCooldown <= 0 &&
      !this.sim.activeSocialScript &&
      !this.sim.world.activePoop &&
      !this.sim.visitorManager?.isVisitorInside() &&
      this.sim.kandy &&
      this.sim.kandy.state !== 'drunk_wander' &&
      !this.sim.kandy.poopCleanupTask
    ) {
      choices.push({
        w: wPoop,
        fn: () => {
          if (!this.sim.tryStartMiloPoopAccident()) {
            this.startSpotAction({ label: 'Living Room' }, 'yap');
          }
        },
      });
    }

    // 9. Energetic little Chihuahua zoomies!
    choices.push({ w: 11, fn: () => this.startZoomies() });

    // 10. Inject user-created Custom Actions for Milo from the BiddyBoo Cartoon Studio! (V1.21)
    if (sc) {
      for (const cact of sc.getCustomActions('milo')) {
        choices.push({ w: cact.weight || 18, fn: () => this.executeCustomAction(cact) });
      }
    }

    pickWeighted(choices).fn();
  }

  playWithMiloBall() {
    const ball = this.sim.world.miloBall;
    if (!ball) {
      this.startSpotAction({ label: 'Living Room' }, 'yap');
      return;
    }
    this.ensureOnFloor(() => {
      this.setStatus('Chasing his special ball!');
      this.walkToFloor(ball.x - (this.x < ball.x ? 26 : -26), ball.floorY, 'run', () => {
        this.facing = ball.x >= this.x ? 1 : -1;
        this.posture = 'sit';
        this.mood = 'yap';
        this.speed = 0;
        this.state = 'action';
        this.activeAction = 'yap';
        this.stateTimer = 1.1;
        this.pulseSquash(-0.1);
        this.setSpeech(Math.random() < 0.5 ? 'MY BALL!' : 'YAP!');
        this.setStatus('Playing with his ball!');
        this.sim.world.bounceMiloBall(this.facing);
        this._dirtyPose = true;
      });
    });
  }

  dropTeddyIfCarrying() {
    if (!this.carryingTeddy) return;
    this.carryingTeddy = false;
    const dropX = Math.max(545, Math.min(1045, this.x + this.facing * 20));
    const dropY = Math.max(668, Math.min(728, this.y));
    this.sim.world.setMiloTeddyState?.('floor', dropX, dropY);
    this._dirtyPose = true;
  }

  startCarryTeddy() {
    const teddy = this.sim.world.miloTeddy;
    if (!teddy || teddy.state !== 'floor') {
      this.startSpotAction({ label: 'Living Room' }, 'yap');
      return;
    }
    this.ensureOnFloor(() => {
      this.setStatus('Trotting over to pick up his teddy bear! 🧸');
      const approachX = teddy.x + (this.x < teddy.x ? -24 : 24);
      this.walkToFloor(approachX, teddy.y, 'walk', () => {
        if (!this.sim.world.miloTeddy || this.sim.world.miloTeddy.state !== 'floor') {
          this.pickNextBehavior();
          return;
        }
        this.carryingTeddy = true;
        this.teddyCooldown = rand(20, 34);
        this.sim.world.setMiloTeddyState('carried');
        this.setStatus('Carrying his favourite brown teddy bear! 🧸');
        this.sim.soundFx.playHappyBark();
        this._dirtyPose = true;

        const pt1 = ROOM.clampToWalkableFloor(rand(560, 1020), rand(670, 725));
        const pt2 = ROOM.clampToWalkableFloor(rand(620, 960), rand(675, 726));
        this.walkToFloor(pt1.x, pt1.y, 'walk', () => {
          if (!this.carryingTeddy) return;
          this.walkToFloor(pt2.x, pt2.y, 'walk', () => {
            if (!this.carryingTeddy) return;
            this.dropTeddyIfCarrying();
            this.startSpotAction({ label: 'Living Room' }, 'sit');
            this.setSpeech('Good teddy! 🧸');
          });
          this.setSpeech('Where shall we go, Teddy? 🧸');
        });
        this.setSpeech('My teddy!! 🧸');
      });
    });
  }

  _pickBowl(mode) {
    const bowl = this.isSpotFree('bowl_food_1') ? 'bowl_food_1' : 'bowl_food_2';
    this.goToSpot(bowl, mode);
  }

  startZoomies() {
    this.ensureOnFloor(() => {
      const p1 = ROOM.clampToWalkableFloor(rand(this.isDog ? 540 : 190, this.isDog ? 760 : 440), rand(640, 720));
      const p2 = ROOM.clampToWalkableFloor(rand(760, 1130), rand(655, 728));
      const p3 = ROOM.clampToWalkableFloor(rand(560, 1020), rand(665, 725));
      const first = this.x < 720 ? p2 : p1;
      const second = this.x < 720 ? p1 : p2;
      this.setStatus(this.isDog ? 'Yappy Chihuahua Zoomies!!' : 'ZOOMIES!!');
      if (this.isDog) this.sim.soundFx.playHappyBark();
      else if (this.id === 'raja') this.sim.soundFx.playChirp('raja');
      this.walkToFloor(first.x, first.y, 'run', () => {
        this.sim.world.spawnParticles(this.x, this.y, 'dust', 5);
        this.walkToFloor(second.x, second.y, 'run', () => {
          this.sim.world.spawnParticles(this.x, this.y, 'dust', 5);
          this.walkToFloor(p3.x, p3.y, 'run', () => {
            this.startSpotAction({ label: 'the Floor' }, this.isDog ? 'party_trick' : 'stretch');
          });
        });
      });
    });
  }

  chaseToy(toy) {
    if (toy.type === 'catnip' && this.isDog) {
      this.pickNextBehavior();
      return;
    }
    this.ensureOnFloor(() => {
      this.setStatus(
        toy.type === 'catnip'
          ? 'Sprinting for the catnip!! 🌿'
          : (toy.type === 'yarn' ? 'Chasing yarn ball!' : 'Heading for a treat!')
      );
      const speedMode = toy.type === 'catnip' ? 'run' : (this.id === 'billie' ? 'walk' : 'run');
      this.walkToFloor(toy.x, toy.floorY, speedMode, () => {
        if (toy.consumed) {
          if (toy.type === 'catnip') {
            this.setSpeech('hey! all gone?! 🌿');
          }
          this.pickNextBehavior();
          return;
        }
        if (toy.type === 'catnip') {
          this.sim.world.consumeToy(toy);
          this.startCatnipTrip();
          return;
        }
        if (toy.type === 'treat') {
          this.posture = 'quadruped';
          this.mood = 'eat';
          this.speed = 0;
          this.state = 'action';
          this.activeAction = 'eat';
          this.stateTimer = 2.0;
          this.setSpeech('YUM!');
          this.sim.world.consumeToy(toy);
          if (this.isDog) this.sim.soundFx.playHappyBark();
          else this.sim.soundFx.playPurr(this.id);
        } else {
          this.posture = 'sit';
          this.mood = this.isDog ? 'yap' : 'swat';
          this.speed = 0;
          this.state = 'action';
          this.activeAction = 'sit';
          this.stateTimer = 0.7;
          this.setSpeech(this.isDog ? 'YAP!' : 'BAP!');
          this.sim.world.batToy(toy, this.facing);
        }
        this._dirtyPose = true;
      });
    });
  }

  // Phase 1 of Catnip: joyful rolling around on the floor in green catnip leaves! (V1.22)
  startCatnipTrip() {
    this.releaseSpot();
    this.waypoints = [];
    this.onArrive = null;
    this.jumpData = null;
    this.state = 'action';
    this.activeAction = 'catnip_roll';
    this.posture = 'catnip_roll';
    this.mood = 'dazed';
    this.speed = 0;
    this.stateTimer = 3.4;
    this._actionTick = 0;
    this.pulseSquash(0.14);
    const rollLine = this.id === 'rani'
      ? 'OH MY!! ROYAL CATNIP!! 🌿👑'
      : (this.id === 'raja' ? 'WHOA!! CATNIP ROLL!! 🌿✨' : 'oooh... groovy catnip... 🌿');
    this.setSpeech(rollLine);
    this.setStatus('Rolling wildly in catnip!! 🌿✨');
    this.sim.soundFx.playPurr(this.id, { forced: true });
    this.sim.world.spawnParticles(this.x, this.y - 26, 'heart', 5);
    this._dirtyPose = true;
  }

  // Phase 2 of Catnip: gets up dazed & confused for 10 full seconds until it wears off! (V1.22)
  startCatnipDazed(duration = 10.0) {
    this.releaseSpot();
    this.waypoints = [];
    this.onArrive = null;
    this.jumpData = null;
    this.state = 'catnip_dazed';
    this.activeAction = '';
    this.catnipDazedTimer = duration;
    this._dazedTick = 0;
    this._dazedPause = 0.45;
    this.posture = 'sit';
    this.mood = 'dazed';
    this.speed = 0;
    this.setSpeech('whoa... the walls are purring... 🌿😵‍💫');
    this.setStatus('Dazed & confused on catnip! 🌿😵‍💫');
    if (this.sim.soundFx.playCatnipDizzy) this.sim.soundFx.playCatnipDizzy({ forced: true });
    this.sim.world.spawnBurst(this.x, this.y - 96, 'WHOA!! 🌿😵‍💫', '#d7ffdb');
    this._dirtyPose = true;
  }

  _updateCatnipDazed(dt) {
    this.catnipDazedTimer -= dt;
    this._dazedTick += dt;

    if (this._dazedTick >= 2.55) {
      this._dazedTick = 0;
      const lines = [
        'whoa... purple mice!! 🌿😵‍💫',
        'why is the carpet floating?! 😵‍💫',
        'am I a helicopter...? 🌿✨',
        'everything tastes like tuna!! 😵‍💫',
        'the walls are purring... 🌿',
      ];
      this.setSpeech(lines[Math.floor(Math.random() * lines.length)]);
      if (this.sim.soundFx.playCatnipDizzy) this.sim.soundFx.playCatnipDizzy();
      if (Math.random() < 0.5) this.facing *= -1;
      this.pulseSquash(0.08);
      this._dirtyPose = true;
    }

    // Slow, wobbly confused wandering around the floor!
    if (this.waypoints.length === 0) {
      this.speed = 0;
      this.posture = 'sit';
      this.mood = 'dazed';
      this._dazedPause -= dt;
      if (this._dazedPause <= 0 && this.catnipDazedTimer > 0.9) {
        const dest = ROOM.clampToWalkableFloor(this.x + rand(-145, 145), this.y + rand(-34, 34));
        this.waypoints = [{ x: dest.x, y: dest.y }];
        this.moveSpeed = 58;
        this.posture = 'quadruped';
        this.mood = 'dazed';
        this.speed = 0.72;
        this._dazedPause = rand(0.65, 1.35);
        this._dirtyPose = true;
      }
    } else {
      const wp = this.waypoints[0];
      const dx = wp.x - this.x;
      const dy = wp.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > 4) this.facing = dx >= 0 ? 1 : -1;
      const step = 58 * dt;
      if (dist <= step + 2) {
        this.x = wp.x;
        this.y = wp.y;
        this.waypoints.shift();
        this.speed = 0;
        this.posture = 'sit';
        this._dirtyPose = true;
      } else {
        this.x += (dx / dist) * step;
        this.y += (dy / dist) * step + Math.sin(this.phase * 2.2) * 0.45;
        this.posture = 'quadruped';
        this.mood = 'dazed';
        this.speed = 0.72;
      }
      this.scale = ROOM.depthScale(this.y) * this.profile.scale;
    }

    if (this.catnipDazedTimer <= 0) {
      this.catnipDazedTimer = 0;
      this.waypoints = [];
      this.speed = 0;
      this.posture = 'sit';
      this.mood = this.profile.defaultMood;
      this.state = 'action';
      this.activeAction = 'sit';
      this.stateTimer = 2.0;
      this.setSpeech('Whoa... what just happened?! 😸');
      this.setStatus('Catnip wore off — back to normal!');
      this._dirtyPose = true;
    }
  }

  update(dt) {
    this.hunger = Math.min(1, this.hunger + dt * 0.012);
    this.energy = Math.max(0, this.energy - dt * 0.008);
    if (this.socialCooldown > 0) this.socialCooldown -= dt;
    if (this.spookCooldown > 0) this.spookCooldown -= dt;
    if (this.knockCooldown > 0) this.knockCooldown -= dt;
    if (this.flapCooldown > 0) this.flapCooldown -= dt;
    if (this.scareCooldown > 0) this.scareCooldown -= dt;
    if (this.peeCooldown > 0) this.peeCooldown -= dt;
    if (this.poopCooldown > 0) this.poopCooldown -= dt;
    if (this.teddyCooldown > 0) this.teddyCooldown -= dt;

    // Damped spring decay for smooth elastic squash-and-stretch!
    if (Math.abs(this.squash) > 0.001 || Math.abs(this.squashVel) > 0.001) {
      const k = 150, damp = 14;
      const acc = -k * this.squash - damp * this.squashVel;
      this.squashVel += acc * dt;
      this.squash += this.squashVel * dt;
      if (Math.abs(this.squash) < 0.003 && Math.abs(this.squashVel) < 0.02) {
        this.squash = 0;
        this.squashVel = 0;
      }
    }

    // Natural blinking
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blink = 1;
      if (this.blinkTimer <= -0.14) {
        this.blink = 0;
        this.blinkTimer = rand(2.4, 6.2);
        this._dirtyPose = true;
      } else {
        this._dirtyPose = true;
      }
    }

    const clockSpeed = this.posture === 'dance' ? 3.2 : (this.speed > 1.5 ? 9.6 : (this.speed > 0.1 ? 6.0 : 2.2));
    this.phase += dt * clockSpeed;

    // Bulletproof Outdoor Watchdog & Zero-Ghost Guarantee:
    // 1. Exempt 'held_by_visitor' (Milo snuggled in Mum Maggie's arms)
    // 2. Exempt 'rani_avoiding_lacy' ONLY while Lacy is actively visiting — auto-returns Rani saying "Has she gone!" the instant Lacy leaves!
    // 3. If a cat somehow lost its outdoor state while invisible, restore visibility immediately!
    // 4. Hard 1-minute max outdoor cap (MAX_OUTSIDE_SECONDS = 60s) for normal Rani, Raja & Billie trips!
    const lacyVisitingNow = this.sim.visitorManager?.activeId === 'lacy' && this.sim.visitorManager?.phase !== 'idle';
    if (this.state === 'rani_avoiding_lacy' && !lacyVisitingNow) {
      this.outsideElapsed = 0;
      this.sim.returnRaniFromLacyCleanly();
    } else if (!this.visible && this.state !== 'held_by_visitor' && this.state !== 'rani_avoiding_lacy') {
      this.outsideElapsed += dt;
      if (this.state !== 'cat_flap_trip' && this.state !== 'rani_outside_trip') {
        this.visible = true;
        this.el.style.opacity = '1';
        this.outsideElapsed = 0;
      } else if (this.outsideElapsed >= MAX_OUTSIDE_SECONDS) {
        this.outsideElapsed = 0;
        if (this.id === 'rani') {
          this.sim.onKandyOpenedDoorForRani(this._returnDoor || this._outsideDoor || 'front', 'in');
        } else {
          // Force immediate clean return through the kitchen cat flap!
          this.inSocialScript = false;
          this.state = 'cat_flap_trip';
          this.subStep = 1;
          this.stateTimer = 0;
        }
      }
    } else {
      this.outsideElapsed = 0;
    }

    if (this.state === 'being_petted' || this.state === 'held_by_visitor' || this.state === 'rani_avoiding_lacy') {
      // Held completely stationary while petted, carried by Maggie, or waiting outside until pretty Lacy leaves!
      this.speed = 0;
      this.currentVel = 0;
    } else if (this.state === 'walking') {
      this._updateWalking(dt);
    } else if (this.state === 'jumping') {
      this._updateJumping(dt);
    } else if (this.state === 'spooked') {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        const fleeX = this.x + (this._fleeDir || 1) * rand(180, 320);
        const pt = ROOM.clampToWalkableFloor(fleeX, rand(650, 725));
        this.setStatus('Scampering to safety!');
        this.walkToFloor(pt.x, pt.y, 'run', () => {
          this.startSpotAction({ label: 'safe corner' }, 'sit');
        });
      }
    } else if (this.state === 'knocking_prop') {
      this._updateKnockingProp(dt);
    } else if (this.state === 'cat_flap_trip') {
      this._updateCatFlapTrip(dt);
    } else if (this.state === 'rani_outside_trip') {
      this._updateRaniOutsideTrip(dt);
    } else if (this.state === 'catnip_dazed') {
      this._updateCatnipDazed(dt);
    } else if (this.state === 'action') {
      this._updateAction(dt);
    } else if (this.state === 'idle') {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) this.pickNextBehavior();
    }

    this._applyTransform();

    this._renderAccum += dt;
    if (this._dirtyPose || this._renderAccum >= 0.044) {
      this._renderAccum = 0;
      this._dirtyPose = false;
      this._renderSvgNow();
    }
  }

  _updateWalking(dt) {
    if (this.waypoints.length === 0) {
      this.speed = 0;
      this.currentVel = 0;
      const cb = this.onArrive;
      this.onArrive = null;
      if (cb) cb();
      else {
        this.state = 'idle';
        this.stateTimer = 0.5;
      }
      return;
    }
    const wp = this.waypoints[0];
    const dx = wp.x - this.x;
    const dy = wp.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (Math.abs(dx) > 4) this.facing = dx >= 0 ? 1 : -1;

    // Smooth ease-in / ease-out velocity ramping so movement looks buttery smooth!
    const targetVel = (this.waypoints.length === 1 && dist < 42)
      ? Math.max(45, this.moveSpeed * (dist / 42))
      : this.moveSpeed;
    this.currentVel += (targetVel - this.currentVel) * Math.min(1, dt * 11);

    const step = this.currentVel * dt;
    if (dist <= step + 2) {
      this.x = wp.x;
      this.y = wp.y;
      this.waypoints.shift();
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }
    this.scale = ROOM.depthScale(this.y) * this.profile.scale;

    if (this.speedMode === 'run' && Math.random() < dt * 7.5) {
      this.sim.world.spawnParticles(this.x, this.y, 'dust', 1);
    }
  }

  _updateJumping(dt) {
    const j = this.jumpData;
    if (!j) return;
    j.t += dt / j.dur;
    const u = Math.min(1, j.t);
    // Smooth ease-in-out horizontal interpolation
    const easeU = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    const linearX = j.sx + (j.tx - j.sx) * easeU;
    const linearY = j.sy + (j.ty - j.sy) * u;
    const arcOffset = 4 * j.arcHeight * u * (1 - u);
    this.x = linearX;
    this.y = linearY - arcOffset;
    this.scale = j.sScale + (j.tScale - j.sScale) * u;
    this.jumpTilt = -22 + u * 42;

    if (u >= 1) {
      this.x = j.tx;
      this.y = j.ty;
      this.scale = j.tScale;
      this.jumpTilt = 0;
      const cb = j.onLand;
      this.jumpData = null;
      if (cb) cb();
    }
  }

  _updateKnockingProp(dt) {
    this.stateTimer -= dt;
    if (this.subStep === 0 && this.stateTimer <= 0) {
      this.subStep = 1;
      this.posture = 'sit';
      this.mood = 'swat';
      this.pulseSquash(0.1);
      this.setSpeech('BAP!');
      this.setStatus('Knocked it right off!!');
      this.sim.world.knockProp(this.knockTargetId, this.facing);
      this.stateTimer = 1.0;
      this._dirtyPose = true;
    } else if (this.subStep === 1 && this.stateTimer <= 0) {
      this.subStep = 2;
      this.posture = 'sit';
      this.mood = this.profile.defaultMood;
      this.setSpeech('oops');
      this.stateTimer = 1.8;
      this._dirtyPose = true;
    } else if (this.subStep === 2 && this.stateTimer <= 0) {
      this.setSpeech('');
      this.pickNextBehavior();
    }
  }

  _updateCatFlapTrip(dt) {
    this.stateTimer -= dt;
    if (this.subStep === 0 && this.stateTimer <= 0) {
      this.subStep = 1;
      this.visible = false;
      this.el.style.opacity = '0';
      this.outsideElapsed = 0;
      this.stateTimer = rand(10.0, 22.0); // Always well under 60s max outdoor cap!
      this.setStatus('Exploring the back garden');
    } else if (this.subStep === 1 && this.stateTimer <= 0) {
      this.subStep = 2;
      this.visible = true;
      this.el.style.opacity = '1';
      this.outsideElapsed = 0;
      this.x = 122;
      this.y = 650;
      this.facing = 1;
      this.posture = 'quadruped';
      this.mood = this.profile.defaultMood;
      this.setSpeech(this.id === 'raja' ? 'im back!' : '');
      this.sim.world.triggerCatFlap();
      this.sim.world.spawnParticles(112, 632, 'dust', 4);
      this.setStatus('Back inside from the garden!');
      this.stateTimer = 1.1;
      this._dirtyPose = true;
    } else if (this.subStep === 2 && this.stateTimer <= 0) {
      this.setSpeech('');
      this.walkToFloor(rand(220, 420), rand(610, 690), 'walk', () => {
        this.pickNextBehavior();
      });
    }
  }

  // Rani's Royal Outside Trip (goes OUT when Kandy opens the door, explores, then meows from OUTSIDE until Kandy lets her IN!)
  _updateRaniOutsideTrip(dt) {
    this.stateTimer -= dt;
    if (this.subStep === 0) {
      // Strutting out through the open doorway!
      const exitX = this._outsideDoor === 'back' ? 76 : 1164;
      const exitY = this._outsideDoor === 'back' ? 634 : 566;
      const dx = exitX - this.x;
      const dy = exitY - this.y;
      const d = Math.hypot(dx, dy);
      if (d > 4) {
        this.x += (dx / d) * 110 * dt;
        this.y += (dy / d) * 110 * dt;
        this.facing = dx >= 0 ? 1 : -1;
        this.scale = ROOM.depthScale(this.y) * this.profile.scale;
      }
      if (this.stateTimer <= 0) {
        this.subStep = 1;
        this.visible = false;
        this.el.style.opacity = '0';
        this.outsideElapsed = 0;
        this.setSpeech('');
        this.stateTimer = rand(10.0, 22.0); // Returns well within the 60s max cap!
        this.setStatus(this._outsideDoor === 'back' ? 'Exploring the back garden 👑' : 'Patrolling the front street 👑');
      }
    } else if (this.subStep === 1) {
      // If British rain or snow starts while Queen Rani is outside, she immediately cuts her trip short!
      if (global.BiddyBoo.atmosphere?.isWetOrCold() && this.stateTimer > 0.85) {
        this.stateTimer = 0.85;
      }
      if (this.stateTimer <= 0) {
        // Rani returns outside the door and loudly meows for Kandy to open up!
        this.subStep = 2;
        this._returnDoor = Math.random() < 0.78 ? this._outsideDoor : (this._outsideDoor === 'back' ? 'front' : 'back');
        this._actionTick = 0;
        this.stateTimer = 18.0;
        this.sim.world.setRaniWaitingOutside(this._returnDoor, true);
        this.sim.soundFx.playMeow('rani');
        const wet = global.BiddyBoo.atmosphere?.isWetOrCold();
        this.setStatus(wet ? 'Meowing to escape the weather! 👑' : (this._returnDoor === 'back' ? 'Meowing outside Back Door!' : 'Meowing outside Front Door!'));
        this.sim.requestDoorService(this._returnDoor, 'in');
      }
    } else if (this.subStep === 3) {
      // Quirky Queen Rani Weather Turn-Back! Peeks outside, sees rain/snow, dramatically turns straight back inside!
      if (this.stateTimer <= 0) {
        this.inSocialScript = false;
        const door = this._outsideDoor || 'front';
        const insidePt = door === 'back' ? { x: 256, y: 656 } : { x: 960, y: 668 };
        this.facing = door === 'back' ? 1 : -1;
        this.mood = 'regal';
        this.setSpeech('hmph! staying dry! 👑');
        this.setStatus('Strutting back indoors out of the weather! 👑');
        this.walkToFloor(insidePt.x, insidePt.y, 'walk', () => {
          this.startSpotAction({ label: door === 'back' ? 'the warm Kitchen' : 'the cosy Living Room' }, 'groom');
        });
      }
    } else if (this.subStep === 2) {
      // Keep meowing impatiently outside until Kandy opens the door!
      this._actionTick += dt;
      if (this._actionTick >= 2.2) {
        this._actionTick = 0;
        this.sim.soundFx.playMeow('rani');
        this.sim.requestDoorService(this._returnDoor, 'in');
      }
      // Safety fallback in case anything delayed Kandy
      if (this.stateTimer <= 0) {
        this.sim.onKandyOpenedDoorForRani(this._returnDoor, 'in');
      }
    }
  }

  _updateAction(dt) {
    this.stateTimer -= dt;
    this._actionTick += dt;

    if (this.activeAction === 'door_meow' && this._actionTick >= 2.0) {
      this._actionTick = 0;
      const lines = ['MEOW!', 'OPEN!', 'Hooman?!', 'MEOW!!'];
      this.setSpeech(lines[Math.floor(Math.random() * lines.length)]);
      this.sim.soundFx.playMeow(this.id);
    } else if (this.activeAction === 'yap' && this._actionTick >= 1.65) {
      this._actionTick = 0;
      const barks = ['ARF!', 'YAP!', 'YIP YIP!', 'RUFF!'];
      this.setSpeech(barks[Math.floor(Math.random() * barks.length)]);
      this.pulseSquash(-0.07);
      this.sim.soundFx.playBark();
    } else if (this.activeAction === 'door_bark_maggie' && this._actionTick >= 1.45) {
      this._actionTick = 0;
      const barks = ['MUM!! ARF!!', 'COME BACK!! YAP!!', 'RUFF RUFF!!', 'MAGGIE!! ARF!!'];
      this.setSpeech(barks[Math.floor(Math.random() * barks.length)]);
      this.pulseSquash(-0.09);
      if (Math.random() < 0.5) this.sim.soundFx.playBark();
      else this.sim.soundFx.playHappyBark();
    } else if (this.activeAction === 'party_trick' && this._actionTick >= 1.95) {
      this._actionTick = 0;
      const lines = ['TA-DA!', 'YIP-ARF!', 'LOOK AT ME!'];
      this.setSpeech(lines[Math.floor(Math.random() * lines.length)]);
      this.sim.soundFx.playHappyBark();
    } else if (this.activeAction === 'sofa_hide' && this._actionTick >= 2.2) {
      this._actionTick = 0;
      this.setSpeech(Math.random() < 0.5 ? 'is she gone?!' : 'gulp...');
      this.sim.soundFx.playWhimper();
    } else if (this.activeAction === 'watch_window' && this._actionTick >= 2.1) {
      this._actionTick = 0;
      this.setSpeech('ek-ek-ek');
      this.sim.soundFx.playChatter();
    } else if (this.activeAction === 'drink' && this._actionTick >= 0.7) {
      this._actionTick = 0;
      this.sim.world.spawnParticles(this.x + this.facing * 26, this.y - 6, 'drop', 2);
    } else if (this.activeAction === 'litter') {
      if (this.stateTimer > 4.0 && this._actionTick >= 0.35) {
        this._actionTick = 0;
        this.sim.world.spawnParticles(this.x, this.y - 4, 'sand', 3);
      } else if (this.stateTimer <= 4.0 && this.stateTimer > 1.8 && this.subStep === 0) {
        this.subStep = 1;
        this.posture = 'sit';
        this.mood = 'stoic';
        this.setSpeech('...');
        this._dirtyPose = true;
      } else if (this.stateTimer <= 1.8 && this.subStep === 1) {
        this.subStep = 2;
        this.posture = 'quadruped';
        this.mood = 'dig';
        this.setSpeech('');
        this.sim.world.spawnParticles(this.x, this.y - 4, 'sand', 5);
        this._dirtyPose = true;
      }
    } else if (this.activeAction === 'catnip_roll' && this._actionTick >= 1.1) {
      this._actionTick = 0;
      this.pulseSquash(0.1);
      this.sim.world.spawnParticles(this.x, this.y - 24, 'heart', 3);
      this.sim.soundFx.playPurr(this.id);
    } else if (this.activeAction === 'eat' && this.id === 'rani' && this.stateTimer < 4.5 && this.speech === 'MEOW!') {
      this.setSpeech('nom');
    }

    if (this.stateTimer <= 0) {
      const wasLitter = this.activeAction === 'litter';
      const wasSofaHide = this.activeAction === 'sofa_hide';
      const wasCatnipRoll = this.activeAction === 'catnip_roll';
      const wasWatchCatTv = this.activeAction === 'watch_cat_tv' || this.activeAction === 'watch_tv';
      if (this.underBlanket) this.setUnderBlanket(false);
      this.setSpeech('');
      if (wasWatchCatTv && this.sim.world.tvChannel === 'cat_tv' && !this.sim.visitorManager?.isVisitorInside() && this.sim.kandy?.activeAction !== 'watch_tv') {
        const anotherCatWatching = ['rani', 'raja', 'billie'].some(
          (cid) => cid !== this.id && this.sim.cats[cid]?.activeAction === 'watch_cat_tv'
        );
        if (!anotherCatWatching) this.sim.world.setTvOn(false);
      }
      if (wasCatnipRoll) {
        this.startCatnipDazed(10.0);
      } else if (wasSofaHide) {
        // Cautiously creep out from under the sofa!
        this.releaseSpot();
        this.walkToFloor(rand(760, 960), 705, 'walk', () => this.pickNextBehavior());
      } else if (wasLitter && (this.id === 'raja' || Math.random() < 0.45)) {
        this.startZoomies();
      } else {
        this.pickNextBehavior();
      }
    }
  }

  _applyTransform() {
    const w = 152 * this.scale;
    const h = w * (190 / 220);
    const left = this.x - w * 0.5;
    const top = this.y - h * (166 / 190);
    const sx = 1 + this.squash;
    const sy = 1 - this.squash * 0.85;
    this.el.style.width = `${w.toFixed(1)}px`;
    this.el.style.height = `${h.toFixed(1)}px`;
    this.el.style.transformOrigin = '50% 87%';
    this.el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    // When Milo hides under the sofa, keep him cleanly at floor-skirt depth!
    this.el.style.zIndex = Math.round(this.jumpData ? 900 : (this.currentSpot === 'fridge_top' ? 350 : this.y + 10));
  }

  _renderSvgNow() {
    this.svgWrap.innerHTML = renderCatSVG(this.id, {
      uid: `live_${this.id}`,
      posture: this.posture,
      mood: this.mood,
      speed: this.speed,
      phase: this.phase,
      facing: this.facing,
      blink: this.blink,
      speech: this.sim.speechOverlay ? '' : this.speech,
      jumpTilt: this.jumpTilt,
      underBlanket: this.underBlanket,
      carryingTeddy: this.carryingTeddy,
      width: '100%',
      height: '100%',
    });
  }
}

class CatHouseSimulation {
  constructor(stageEl, world, soundFx, onHudUpdate) {
    this.stageEl = stageEl;
    this.world = world;
    this.soundFx = soundFx;
    this.onHudUpdate = onHudUpdate;

    this.catsLayer = document.createElement('div');
    this.catsLayer.className = 'layer-cats';
    this.stageEl.appendChild(this.catsLayer);

    const SpeechOverlayManager = global.BiddyBoo.SpeechOverlayManager;
    this.speechOverlay = SpeechOverlayManager ? new SpeechOverlayManager(this.stageEl) : null;

    this.occupiedSpots = new Map();
    this.activeSocialScript = null;
    this.cats = {};

    // Spawn all 4 protagonists in lively, signature starting positions!
    this.cats.rani = new PetActor('rani', this, 1118, 592);
    this.cats.raja = new PetActor('raja', this, 780, 686);
    this.cats.billie = new PetActor('billie', this, 280, 622);
    this.cats.milo = new PetActor('milo', this, 945, 708);

    this.cats.rani.claimSpot('front_door_mat');
    this.cats.rani.facing = 1;
    this.cats.rani.startSpotAction(ROOM.SPOTS.front_door_mat, 'door_meow');

    this.cats.raja.stateTimer = 1.4;
    this.cats.raja.setStatus('Looking for mischief!');

    this.cats.billie.facing = 1;
    this.cats.billie.startSpotAction(ROOM.SPOTS.kitchen_floor, 'sit');
    this.cats.billie.stateTimer = 3.2;

    this.cats.milo.facing = -1;
    this.cats.milo.startSpotAction({ label: 'Living Room' }, 'yap');
    this.cats.milo.stateTimer = 2.6;

    // Spawn Kandy in the kitchen enjoying his coffee — ready to drop everything for Queen Rani!
    const KandyActor = global.BiddyBoo.KandyActor;
    this.kandy = KandyActor ? new KandyActor(this, 344, 584) : null;
    if (this.kandy) {
      this.kandy.facing = -1;
      this.kandy.posture = 'coffee';
      this.kandy.activeAction = 'coffee';
      this.kandy.state = 'action';
      this.kandy.stateTimer = 2.8;
      this.kandy.setSpeech('Morning coffee! ☕');
      this.kandy.setStatus('Making coffee in kitchen');
    }

    this.actors = { ...this.cats };
    if (this.kandy) this.actors.kandy = this.kandy;

    // Reusable One-at-a-Time Visitor Manager (Hope & future visiting friends/family!)
    const VisitorManager = global.BiddyBoo.VisitorManager;
    this.visitorManager = VisitorManager ? new VisitorManager(this) : null;

    // Shortly after load, Rani triggers Kandy's royal door service so visitors see it right away!
    this._introDoorTimer = 2.2;
    this.kitchenPlotCooldown = 28;

    this._hudTimer = 0;
    this._proximityTimer = 0;
    this._lastMouse = { x: 0, y: 0, t: 0 };
    if (this.onHudUpdate) this.onHudUpdate(this.actors, this.world.getKnockedCount(), null);
  }

  // Called by Rani whenever she meows at Front or Back Door (to go OUT or come BACK IN!)
  requestDoorService(door, dir) {
    if (!this.kandy) return;
    this.kandy.requestDoorService(door, dir);
  }

  // Called by Kandy the instant he swings the Front or Back Door open for Queen Rani!
  onKandyOpenedDoorForRani(door, dir) {
    const rani = this.cats.rani;
    if (!rani) return;
    if (dir === 'out') {
      if (!rani.visible || rani.state === 'rani_outside_trip') return 'busy';

      // QUIRKY QUEEN RANI BRITISH WEATHER TURN-BACK (V1.19)!
      // If it's raining or snowing outside when Kandy opens the door, Rani peers out, freezes,
      // and dramatically refuses to get her royal paws wet or cold!
      const atm = global.BiddyBoo.atmosphere ? global.BiddyBoo.atmosphere.getState() : null;
      if (atm && atm.isWetOrCold) {
        const isSnow = atm.weather === 'snow';
        rani.releaseSpot();
        rani.waypoints = [];
        rani.activeAction = null;
        rani.inSocialScript = true;
        rani.state = 'rani_outside_trip';
        rani.subStep = 3;
        rani._outsideDoor = door;
        rani.facing = door === 'back' ? -1 : 1;
        rani.posture = 'sit';
        rani.mood = 'spook';
        rani.speed = 0;
        rani.stateTimer = 1.45;
        rani.pulseSquash(0.14);
        const rainLines = ['Rain?! No chance, Kandy! 👑🌧️', 'Wet paws?! ABSOLUTELY NOT! 🌧️', 'Ew! British drizzle! Close it! 👑'];
        const snowLines = ['Snow?! Freeze my tiara?! NO! ❄️👑', 'Way too cold for a Queen! ❄️', 'Brrr!! Back to the sofa! ❄️👑'];
        const pick = isSnow ? snowLines : rainLines;
        rani.setSpeech(pick[Math.floor(Math.random() * pick.length)]);
        rani.setStatus(isSnow ? 'Refused snowy weather! Turning back! ❄️' : 'Refused British rain! Turning back! 🌧️');
        rani._dirtyPose = true;
        if (this.soundFx.playRainPatter) this.soundFx.playRainPatter({ forced: true });
        this.soundFx.playMeow('rani', { forced: true });
        const burstX = door === 'back' ? rani.x - 36 : rani.x + 38;
        this.world.spawnBurst(burstX, rani.y - 36, isSnow ? 'BRRR! ❄️' : 'NOPE! 🌧️', isSnow ? '#d8f3ff' : '#cfe9ff');
        return 'weather_turnback';
      }

      rani.releaseSpot();
      rani.waypoints = [];
      rani.inSocialScript = true;
      rani.state = 'rani_outside_trip';
      rani.subStep = 0;
      rani._outsideDoor = door;
      rani.posture = 'quadruped';
      rani.mood = 'regal';
      rani.speed = 1.0;
      rani.stateTimer = 0.85;
      rani.setSpeech('finally! 👑');
      rani.setStatus(door === 'back' ? 'Strutting out to the garden!' : 'Strutting out the front door!');
      rani._dirtyPose = true;
      return 'exiting';
    } else {
      // Letting Rani back INSIDE!
      this.world.setRaniWaitingOutside(door, false);
      rani.visible = true;
      rani.el.style.opacity = '1';
      rani.inSocialScript = false;
      rani.x = door === 'back' ? 84 : 1156;
      rani.y = door === 'back' ? 642 : 574;
      rani.scale = ROOM.depthScale(rani.y) * rani.profile.scale;
      rani.facing = door === 'back' ? 1 : -1;
      rani.setSpeech('purr~ ♥');
      rani.setStatus('Back inside like a Queen!');
      this.soundFx.playPurr('rani');
      const insidePt = door === 'back' ? { x: 242, y: 656 } : { x: 1018, y: 626 };
      rani.walkToFloor(insidePt.x, insidePt.y, 'walk', () => {
        rani.startSpotAction({ label: door === 'back' ? 'the Kitchen' : 'the Living Room' }, 'groom');
      });
    }
  }

  handlePetClick(pet) {
    if (pet.inSocialScript || pet.state === 'held_by_visitor') return;
    if (pet.id === 'milo') {
      // Clicking Milo makes him show off his 2-leg party trick or bark excitedly (or whimper if under sofa!)
      if (pet.posture === 'sofa_hide') {
        pet.setSpeech('is she gone?!');
        this.soundFx.playWhimper({ forced: true });
        return;
      }
      pet.ensureOnFloor(() => {
        if (Math.random() < 0.65) {
          this.soundFx.playHappyBark({ forced: true });
          pet.startSpotAction({ label: 'Living Room' }, 'party_trick');
        } else {
          this.soundFx.playBark({ forced: true });
          pet.startSpotAction({ label: 'Living Room' }, 'yap');
        }
        this.world.spawnBurst(pet.x, pet.y - 88, '🎀', '#d7f7ff');
      });
    } else if (pet.id === 'raja') {
      if (pet.spookCooldown <= 0 && Math.random() < 0.45) {
        pet.triggerSpook(pet.x - 20);
      } else {
        pet.setSpeech('prrr-ip!');
        pet.setStatus('Happy chirrups!');
        if (Math.random() < 0.72) this.soundFx.playChirp('raja', { forced: true });
        else this.soundFx.playMeow('raja', { forced: true });
        this.world.spawnBurst(pet.x, pet.y - 95, '♥', '#ffd6e5');
      }
    } else if (pet.id === 'rani') {
      const doPurr = Math.random() < 0.4;
      pet.setSpeech(doPurr ? 'purr~' : 'MEOW!');
      pet.setStatus('Accepting royal pets');
      if (doPurr) this.soundFx.playPurr('rani', { forced: true });
      else this.soundFx.playMeow('rani', { forced: true });
      this.world.spawnBurst(pet.x, pet.y - 98, '👑', '#ffe57f');
    } else {
      pet.mood = 'greet';
      pet.setSpeech('mrow ♥');
      pet.setStatus('Deeply purring');
      pet._dirtyPose = true;
      if (Math.random() < 0.55) this.soundFx.playPurr('billie', { forced: true });
      else this.soundFx.playMeow('billie', { forced: true });
    }
  }

  // Backward compatibility alias
  handleCatClick(pet) {
    this.handlePetClick(pet);
  }

  callMiloToBall() {
    const milo = this.cats.milo;
    if (!milo || !milo.visible || milo.inSocialScript || milo.state === 'held_by_visitor' || milo.activeAction === 'door_bark_maggie' || milo.posture === 'sofa_hide') return;
    milo.playWithMiloBall();
  }

  // Trigger Milo to trot to his kitchen pee mat, cock his hind leg, and wee! (V1.20)
  triggerMiloPeeMat() {
    const milo = this.cats.milo;
    if (!milo || !milo.visible || milo.inSocialScript || milo.state === 'held_by_visitor' || milo.state === 'following_max' || milo.activeAction === 'door_bark_maggie' || milo.posture === 'sofa_hide') return false;
    milo.dropTeddyIfCarrying();
    milo.peeCooldown = rand(24, 44);
    milo.setStatus('Trotting to his kitchen pee mat! 💦');
    milo.goToSpot('milo_pee_mat', 'pee_mat', 'walk');
    return true;
  }

  // Trigger Milo to eat happily from his OWN turquoise food bowl next to the pee mat! (V1.22)
  triggerMiloOwnBowl() {
    const milo = this.cats.milo;
    if (!milo || !milo.visible || milo.inSocialScript || milo.state === 'held_by_visitor' || milo.state === 'following_max' || milo.activeAction === 'door_bark_maggie' || milo.posture === 'sofa_hide') return false;
    milo.dropTeddyIfCarrying();
    milo.setStatus('Trotting to his own turquoise bowl! 🦴');
    milo.goToSpot('milo_bowl', 'eat_own_bowl', 'walk');
    return true;
  }

  // Clicking Milo's brown teddy bear triggers either humping (if Kandy can spray him!) or carrying it! (V1.22)
  triggerMiloTeddyAction() {
    const milo = this.cats.milo;
    if (!milo || !milo.visible || milo.inSocialScript || milo.state === 'held_by_visitor' || milo.state === 'following_max' || milo.activeAction === 'door_bark_maggie' || milo.posture === 'sofa_hide') return false;
    if (
      !this.activeSocialScript &&
      !this.visitorManager?.isVisitorInside() &&
      this.kandy &&
      this.kandy.state !== 'drunk_wander' &&
      !this.kandy.poopCleanupTask &&
      !this.kandy.sprayMiloTask &&
      Math.random() < 0.6
    ) {
      if (this.tryStartMiloTeddyHump()) return true;
    }
    milo.startCarryTeddy();
    return true;
  }

  // Trigger Milo humping his poor brown teddy bear -> Kandy rushes over with water spray bottle -> Milo stops & whimpers away! (V1.22)
  tryStartMiloTeddyHump(force = false) {
    const milo = this.cats.milo;
    const kandy = this.kandy;
    const teddy = this.world.miloTeddy;
    if (!milo || !kandy || !teddy) return false;
    if (!force) {
      if (this.activeSocialScript) return false;
      if (!milo.visible || milo.inSocialScript || milo.state === 'held_by_visitor' || milo.state === 'following_max' || milo.posture === 'sofa_hide') return false;
      if (this.visitorManager?.isVisitorInside() || this.visitorManager?.phase !== 'idle') return false;
      if (kandy.state === 'hosting_visitor' || kandy.state === 'drunk_wander' || kandy.poopCleanupTask || kandy.sprayMiloTask) return false;
      if (teddy.state !== 'floor') return false;
    } else {
      this.abortPoopCleanupCleanly();
      this.abortTeddyHumpCleanly();
    }

    milo.dropTeddyIfCarrying();
    milo.releaseSpot();
    milo.waypoints = [];
    milo.onArrive = null;
    milo.jumpData = null;
    milo.inSocialScript = true;
    milo.teddyCooldown = rand(42, 68);

    const tx = Math.max(545, Math.min(1040, teddy.x || 768));
    const ty = Math.max(668, Math.min(726, teddy.y || 720));
    const sc = {
      name: 'milo_hump_teddy',
      stage: 'walking_to_teddy',
      teddyX: tx,
      teddyY: ty,
      timer: 14.0,
    };
    this.activeSocialScript = sc;

    milo.setStatus('Eyeing his brown teddy bear mischievously... 🧸');
    milo.ensureOnFloor(() => {
      if (this.activeSocialScript !== sc) return;
      milo.walkToFloor(tx, ty, 'run', () => {
        if (this.activeSocialScript !== sc) return;
        sc.stage = 'humping';
        sc.timer = 15.0;
        this.world.setMiloTeddyState('humped', tx, ty);
        milo.facing = tx > 780 ? -1 : 1;
        milo.posture = 'hump_teddy';
        milo.mood = 'playful';
        milo.speed = 0;
        milo.state = 'action';
        milo.activeAction = 'hump_teddy';
        milo.stateTimer = 99;
        milo.setSpeech('OH TEDDY!! ♥🧸');
        milo.setStatus('Humping his poor brown teddy bear!! 🧸😳');
        milo._dirtyPose = true;
        this.soundFx.playHappyBark({ forced: true });
        this.world.spawnParticles(milo.x, milo.y - 54, 'heart', 4);

        // Kandy spots Milo immediately and marches over with his water spray bottle!
        kandy.startSprayMilo(
          milo.x,
          milo.y,
          () => {
            // Instant Kandy sprays Milo with water!
            if (this.activeSocialScript !== sc) return;
            sc.stage = 'milo_whimper_away';
            sc.timer = 6.0;
            this.world.setMiloTeddyState('floor', sc.teddyX, sc.teddyY);
            milo.posture = 'quadruped';
            milo.mood = 'scared';
            milo.activeAction = '';
            milo.pulseSquash(-0.16);
            milo.setSpeech('YIPE!! Sorry Kandy!! 🥺💦');
            milo.setStatus('Sprayed with water — whimpering away! 🥺💦');
            milo._dirtyPose = true;
            this.soundFx.playWhimper({ forced: true });
            this.world.spawnParticles(milo.x, milo.y - 44, 'drop', 7);

            const fleeX = sc.teddyX > 780 ? rand(560, 645) : rand(895, 1020);
            const fleePt = ROOM.clampToWalkableFloor(fleeX, rand(674, 725));
            milo.walkToFloor(fleePt.x, fleePt.y, 'run', () => {
              milo.inSocialScript = false;
              milo.facing = sc.teddyX >= milo.x ? 1 : -1;
              milo.posture = 'sit';
              milo.mood = 'wary';
              milo.state = 'action';
              milo.activeAction = 'sit';
              milo.stateTimer = 3.2;
              milo.setSpeech('poor teddy... 🥺');
              milo.setStatus('Sulking after getting sprayed! 🥺💦');
              milo._dirtyPose = true;
              if (this.activeSocialScript === sc) {
                this.activeSocialScript = null;
              }
            });
            milo.mood = 'scared';
            milo.setSpeech('YIPE!! Sorry Kandy!! 🥺💦');
          },
          () => {
            if (this.activeSocialScript === sc && sc.stage !== 'milo_whimper_away') {
              this.abortTeddyHumpCleanly();
            }
          }
        );
      });
    });
    return true;
  }

  // Safely aborts an in-progress teddy hump (e.g. when a guest rings the doorbell!) (V1.22)
  abortTeddyHumpCleanly() {
    const milo = this.cats.milo;
    if (this.activeSocialScript?.name === 'milo_hump_teddy') {
      const tx = this.activeSocialScript.teddyX || 768;
      const ty = this.activeSocialScript.teddyY || 720;
      this.activeSocialScript = null;
      this.world.setMiloTeddyState?.('floor', tx, ty);
      if (milo) {
        milo.inSocialScript = false;
        if (milo.posture === 'hump_teddy' || milo.activeAction === 'hump_teddy') {
          milo.posture = 'sit';
          milo.mood = milo.profile.defaultMood;
          milo.state = 'idle';
          milo.activeAction = '';
          milo.stateTimer = 0.8;
          milo.setSpeech('');
          milo._dirtyPose = true;
        }
      }
    }
    if (milo?.carryingTeddy) {
      milo.dropTeddyIfCarrying();
    }
    if (this.world.miloTeddy && this.world.miloTeddy.state !== 'floor') {
      this.world.setMiloTeddyState('floor', this.world.miloTeddy.x || 768, this.world.miloTeddy.y || 720);
    }
    this.kandy?.cancelSprayMilo?.();
  }

  // Summon all available indoor cats to sprint for freshly dropped catnip — FIRST cat to reach it rolls & gets dazed for 10s! (V1.22)
  callCatsToCatnip(toy) {
    if (!toy || toy.consumed) return false;
    let called = 0;
    for (const cid of ['raja', 'rani', 'billie']) {
      const cat = this.cats[cid];
      if (!cat || !cat.visible || cat.inSocialScript || cat.isBusyOutsideOrDoor()) continue;
      if (cat.state === 'catnip_dazed' || cat.activeAction === 'catnip_roll') continue;
      cat.chaseToy(toy);
      called++;
    }
    return called > 0;
  }

  // Recall outdoor cats cleanly indoors whenever a visitor arrives so the full cast is present!
  // EXCEPTION: Rani stays OUTSIDE when pretty Lacy arrives (handled by _triggerRaniJealousExitForLacy)! (V1.22)
  recallOutdoorPetsForVisitor(visitorId) {
    for (const cid of ['raja', 'billie']) {
      const cat = this.cats[cid];
      if (!cat) continue;
      if (!cat.visible || cat.state === 'cat_flap_trip') {
        cat.inSocialScript = false;
        cat.releaseSpot();
        cat.waypoints = [];
        cat.onArrive = null;
        cat.jumpData = null;
        cat.visible = true;
        cat.el.style.opacity = '1';
        cat.outsideElapsed = 0;
        cat.x = cid === 'raja' ? 182 : 216;
        cat.y = cid === 'raja' ? 654 : 636;
        cat.scale = ROOM.depthScale(cat.y) * cat.profile.scale;
        cat.facing = 1;
        cat.posture = 'quadruped';
        cat.mood = cat.profile.defaultMood;
        cat.setStatus('Popped back indoors for the visitor!');
        cat._dirtyPose = true;
        this.world.triggerCatFlap?.();
        const dest = cid === 'raja' ? { x: 645, y: 690 } : { x: 355, y: 642 };
        cat.walkToFloor(dest.x, dest.y, 'walk', () => {
          cat.startSpotAction({ label: dest.x < 495 ? 'the Kitchen' : 'the Living Room' }, 'sit');
        });
        cat.setSpeech(cid === 'raja' ? "Oooh visitor!! 🐾" : "Company's here 🐾");
      }
    }

    const rani = this.cats.rani;
    if (!rani) return;
    if (visitorId === 'lacy') {
      // For pretty Lacy: if Rani is ALREADY outside, leave her outside cleanly & clear any pending door requests!
      if (!rani.visible || rani.state === 'rani_outside_trip') {
        this.world.setRaniWaitingOutside('front', false);
        this.world.setRaniWaitingOutside('back', false);
        if (this.kandy) {
          this.kandy.doorRequest = null;
          this.kandy.queuedDoorRequest = null;
        }
      }
      return;
    }

    // For EVERY other visitor (Hope, Maggie, Gavin, Suky, Max): bring Rani cleanly indoors too!
    if (!rani.visible || rani.state === 'rani_outside_trip' || rani.state === 'rani_avoiding_lacy' || rani.activeAction === 'door_meow') {
      this.world.setRaniWaitingOutside('front', false);
      this.world.setRaniWaitingOutside('back', false);
      if (this.kandy) {
        this.kandy.doorRequest = null;
        this.kandy.queuedDoorRequest = null;
      }
      const fromBack = rani._outsideDoor === 'back' || rani._returnDoor === 'back';
      rani.inSocialScript = false;
      rani.releaseSpot();
      rani.waypoints = [];
      rani.onArrive = null;
      rani.jumpData = null;
      rani.visible = true;
      rani.el.style.opacity = '1';
      rani.outsideElapsed = 0;
      rani.x = fromBack ? 148 : 1038;
      rani.y = fromBack ? 648 : 636;
      rani.scale = ROOM.depthScale(rani.y) * rani.profile.scale;
      rani.facing = fromBack ? 1 : -1;
      rani.posture = 'quadruped';
      rani.mood = 'regal';
      rani.setStatus('Came back indoors for the visitor! 👑');
      rani._dirtyPose = true;
      const dest = fromBack ? { x: 310, y: 656 } : { x: 890, y: 668 };
      rani.walkToFloor(dest.x, dest.y, 'walk', () => {
        rani.startSpotAction({ label: dest.x < 495 ? 'the Kitchen' : 'the Living Room' }, 'sit');
      });
      rani.setSpeech('Oh, company! 👑');
    }
  }

  // Called ONLY after pretty Lacy has left! Rani slips right back indoors without interrupting Kandy and remarks "Has she gone!" (V1.22)
  returnRaniFromLacyCleanly() {
    const rani = this.cats.rani;
    if (!rani) return;
    this.world.setRaniWaitingOutside('front', false);
    this.world.setRaniWaitingOutside('back', false);

    if (rani.visible && rani.state !== 'rani_avoiding_lacy') {
      rani.inSocialScript = false;
      return;
    }

    rani.inSocialScript = false;
    rani.releaseSpot();
    rani.waypoints = [];
    rani.onArrive = null;
    rani.jumpData = null;
    rani.visible = true;
    rani.el.style.opacity = '1';
    rani.outsideElapsed = 0;
    rani.x = 1146;
    rani.y = 582;
    rani.scale = ROOM.depthScale(rani.y) * rani.profile.scale;
    rani.facing = -1;
    rani.posture = 'quadruped';
    rani.mood = 'regal';
    rani.setStatus('Returned after Lacy left — checking coast is clear! 👑');
    rani._dirtyPose = true;
    this.soundFx.playMeow('rani', { forced: true });
    this.world.spawnBurst(1110, 515, 'Has she gone! 👑', '#ffe57f');

    // Briefly swing the front door as Rani slips right back in (without interrupting Kandy!)
    this.world.setDoorOpen('front', true);
    setTimeout(() => {
      if (!this.visitorManager?.isUsingFrontDoor()) {
        this.world.setDoorOpen('front', false);
      }
    }, 1050);

    rani.walkToFloor(965, 658, 'walk', () => {
      rani.facing = 1;
      rani.posture = 'sit';
      rani.mood = 'regal';
      rani.state = 'action';
      rani.activeAction = 'sit';
      rani.stateTimer = 2.8;
      rani.setSpeech('Has she gone!');
      rani.setStatus('Relieved pretty Lacy is gone — back to ruling the house! 👑');
      rani._dirtyPose = true;
    });
    // Keep Rani's signature remark visible throughout her walk back indoors!
    rani.setSpeech('Has she gone!');
  }

  // Trigger Milo's hilarious steaming house poop -> yelp to Kandy -> lead back -> bag -> bin script! (V1.20)
  tryStartMiloPoopAccident(forcedSpot = null) {
    const milo = this.cats.milo;
    const kandy = this.kandy;
    if (!milo || !kandy) return false;
    if (!forcedSpot) {
      if (this.activeSocialScript) return false;
      if (!milo.visible || milo.inSocialScript || milo.state === 'held_by_visitor' || milo.state === 'following_max' || milo.posture === 'sofa_hide') return false;
      if (this.visitorManager?.isVisitorInside() || this.visitorManager?.phase !== 'idle') return false;
      if (kandy.state === 'hosting_visitor' || kandy.state === 'drunk_wander' || kandy.poopCleanupTask) return false;
      if (this.world.hasActivePoop?.()) return false;
    } else {
      // Clean out any prior script/poop when explicitly triggered (e.g., demo/test)
      this.abortPoopCleanupCleanly();
    }

    const spots = [
      { x: 562, y: 706, facing: 1 },   // Wide-open living-room floorboards left of sofa (never near cat bowls!)
      { x: 664, y: 716, facing: 1 },   // Wide-open living-room foreground left-center
      { x: 868, y: 716, facing: -1 },  // Wide-open living-room foreground right-center
      { x: 1094, y: 688, facing: -1 }, // Wide-open living-room floor near right hallway
    ];
    const teddy = this.world.miloTeddy;
    const clearSpots = spots.filter((s) => {
      if (teddy && teddy.state === 'floor' && Math.hypot(s.x - teddy.x, s.y - teddy.y) < 80) return false;
      return true;
    });
    const pool = clearSpots.length > 0 ? clearSpots : spots;
    const spot = forcedSpot || pool[Math.floor(Math.random() * pool.length)];

    milo.releaseSpot();
    milo.waypoints = [];
    milo.inSocialScript = true;
    milo.poopCooldown = rand(52, 84);

    const sc = {
      name: 'milo_poop_cleanup',
      stage: 'walking_to_poop',
      poopX: spot.x,
      poopY: spot.y,
      timer: 0,
    };
    this.activeSocialScript = sc;

    milo.setStatus('Looking for an open floor spot... 💩');
    milo.walkToFloor(spot.x, spot.y, 'walk', () => {
      if (this.activeSocialScript !== sc) return;
      sc.stage = 'squatting';
      sc.timer = 2.1;
      milo.facing = spot.facing || 1;
      milo.posture = 'poop_squat';
      milo.mood = 'strain';
      milo.speed = 0;
      milo.state = 'action';
      milo.activeAction = 'poop_squat';
      milo.stateTimer = 99;
      milo.setSpeech('uhhh... hnnngh!! 💩');
      milo.setStatus('Doing a sneaky poop on the floor!! 💩');
      milo._dirtyPose = true;
    });
    return true;
  }

  // Safely pauses/aborts an in-progress poop script (e.g. when a guest rings the doorbell!)
  // V1.23: keepPoop=true preserves any already-dropped steaming poop on the floor until Kandy actually bags & bins it!
  abortPoopCleanupCleanly({ keepPoop = false } = {}) {
    const milo = this.cats.milo;
    if (this.activeSocialScript?.name === 'milo_poop_cleanup') {
      this.activeSocialScript = null;
      if (milo) {
        milo.inSocialScript = false;
        if (milo.activeAction === 'poop_squat' || milo.posture === 'poop_squat') {
          milo.posture = 'sit';
          milo.mood = milo.profile.defaultMood;
          milo.state = 'idle';
          milo.activeAction = '';
          milo.stateTimer = 0.8;
          milo.setSpeech('');
          milo._dirtyPose = true;
        }
      }
    }
    if (!keepPoop) {
      this.world.clearMiloPoop?.();
    }
    this.world.setBinOpen?.(false);
    this.kandy?.cancelPoopCleanup?.();
  }

  // Gently moves any cats off the sofa, armchair, or coffee table when Maggie & Kandy sit down for tea!
  clearFurnitureForHumans(spotIds) {
    for (const sid of spotIds) {
      this.occupiedSpots.set(sid, 'human_visitor');
    }
    for (const id of ['rani', 'raja', 'billie']) {
      const cat = this.cats[id];
      if (!cat || !cat.visible || cat.inSocialScript || cat.isBusyOutsideOrDoor()) continue;
      const onSpot = cat.currentSpot && spotIds.includes(cat.currentSpot);
      const headingSpot = cat.targetSpot && spotIds.includes(cat.targetSpot);
      if (!onSpot && !headingSpot) continue;

      const curSpot = cat.currentSpot;
      cat.targetSpot = null;
      cat.pendingAction = null;
      cat.waypoints = [];
      cat.onArrive = null;
      cat.jumpData = null;

      // Clear spot ownership safely (keeping 'human_visitor' reserved!)
      cat.currentSpot = null;

      const moveSpeech = id === 'rani' ? 'hmph! moving!' : (id === 'raja' ? 'excuse me!' : 'mrow.');
      cat.setSpeech(moveSpeech);
      cat.setStatus('Moving off furniture for Maggie & Kandy');

      const safePts = [
        { x: 560, y: 695 },
        { x: 985, y: 695 },
        { x: 325, y: 625 },
      ];
      const dest = safePts[id === 'rani' ? 2 : (id === 'raja' ? 1 : 0)];
      const spObj = curSpot ? ROOM.SPOTS[curSpot] : null;
      if (spObj && spObj.elevated) {
        const jf = spObj.jumpFrom || ROOM.clampToWalkableFloor(cat.x, 678);
        cat.jumpTo(jf.x, jf.y, ROOM.depthScale(jf.y) * cat.profile.scale, 0.45, () => {
          cat.pulseSquash(0.14);
          cat.walkToFloor(dest.x, dest.y, 'walk', () => {
            cat.startSpotAction({ label: dest.x < 495 ? 'the Kitchen' : 'the Living Room' }, 'sit');
          });
        });
      } else {
        cat.walkToFloor(dest.x, dest.y, 'walk', () => {
          cat.startSpotAction({ label: dest.x < 495 ? 'the Kitchen' : 'the Living Room' }, 'sit');
        });
      }
    }
  }

  releaseFurnitureForHumans(spotIds) {
    for (const sid of spotIds) {
      if (this.occupiedSpots.get(sid) === 'human_visitor') {
        this.occupiedSpots.delete(sid);
      }
    }
  }

  handleMouseMove(stageX, stageY) {
    const now = performance.now();
    const dt = (now - this._lastMouse.t) / 1000;
    if (dt > 0.02 && dt < 0.25) {
      const speed = Math.hypot(stageX - this._lastMouse.x, stageY - this._lastMouse.y) / dt;
      const raja = this.cats.raja;
      if (speed > 1350 && raja.visible && !raja.inSocialScript && raja.spookCooldown <= 0 && raja.posture !== 'sleep') {
        const dist = Math.hypot(stageX - raja.x, stageY - (raja.y - 45));
        if (dist < 78) raja.triggerSpook(stageX);
      }
    }
    this._lastMouse = { x: stageX, y: stageY, t: now };
  }

  // =========================================================================
  // SOCIAL SCRIPT 1: Raja tries to play with Rani -> ignored -> SWATTED away!
  // =========================================================================
  tryStartRajaBothersRani() {
    const rani = this.cats.rani, raja = this.cats.raja;
    if (!rani.visible || rani.inSocialScript || raja.inSocialScript || rani.isBusyOutsideOrDoor() || raja.isBusyOutsideOrDoor()) return false;
    if (rani.state === 'jumping' || rani.state === 'walking') return false;
    if (rani.currentSpot && ['fridge_top', 'kitchen_counter', 'sideboard_top', 'pc_desk', 'litter_tray'].includes(rani.currentSpot)) return false;

    const meetPt = ROOM.clampToWalkableFloor(rani.x + (rani.x > 650 ? -96 : 96), Math.max(615, Math.min(725, rani.y + 8)));
    rani.inSocialScript = true; raja.inSocialScript = true;
    rani.socialCooldown = 26; raja.socialCooldown = 22;

    const script = { name: 'raja_bothers_rani', stage: 'approaching', timer: 0 };
    this.activeSocialScript = script;

    raja.ensureOnFloor(() => {
      raja.setStatus('Trotting over to bug Rani!');
      raja.walkToFloor(meetPt.x, meetPt.y, 'run', () => {
        script.stage = 'ignoring';
        script.timer = 2.4;
        raja.facing = rani.x >= raja.x ? 1 : -1;
        raja.posture = 'quadruped'; raja.mood = 'playful'; raja.speed = 0;
        raja.setSpeech('PLAY?'); raja.setStatus('Trying to play with Rani!');
        this.soundFx.playChirp('raja');
        rani.mood = 'regal'; rani.setSpeech('...'); rani.setStatus('Ignoring Raja...');
        rani._dirtyPose = true;
      });
    });
    return true;
  }

  // =========================================================================
  // SOCIAL SCRIPT 2: Billie calmly strolls over to give Rani a quiet hello!
  // =========================================================================
  tryStartBillieGreetsRani() {
    const rani = this.cats.rani, billie = this.cats.billie;
    if (!rani.visible || rani.inSocialScript || billie.inSocialScript || rani.isBusyOutsideOrDoor() || billie.isBusyOutsideOrDoor()) return false;
    if (rani.state === 'jumping' || rani.state === 'walking') return false;
    if (rani.currentSpot && ['fridge_top', 'kitchen_counter', 'sideboard_top', 'pc_desk', 'litter_tray'].includes(rani.currentSpot)) return false;

    const meetPt = ROOM.clampToWalkableFloor(rani.x + (rani.x > 650 ? -92 : 92), Math.max(615, Math.min(725, rani.y + 6)));
    rani.inSocialScript = true; billie.inSocialScript = true;
    rani.socialCooldown = 24; billie.socialCooldown = 28;

    const script = { name: 'billie_greets_rani', stage: 'approaching', timer: 0 };
    this.activeSocialScript = script;

    billie.ensureOnFloor(() => {
      billie.setStatus('Strolling over to say hi to Rani');
      billie.walkToFloor(meetPt.x, meetPt.y, 'walk', () => {
        script.stage = 'greeting';
        script.timer = 2.8;
        billie.facing = rani.x >= billie.x ? 1 : -1;
        billie.posture = 'sit'; billie.mood = 'greet'; billie.speed = 0;
        billie.setSpeech('♥'); billie.setStatus('Giving Rani a quiet hello');
        rani.facing = billie.x >= rani.x ? 1 : -1;
        rani.mood = 'happy'; rani.setSpeech('♥'); rani.setStatus("Accepting Billie's hello");
        this.soundFx.playMeow('billie');
        setTimeout(() => this.soundFx.playPurr('rani'), 320);
        rani._dirtyPose = true;
      });
    });
    return true;
  }

  // =========================================================================
  // SOCIAL SCRIPT 3: Milo & Raja are best buds and play/chase together!
  // =========================================================================
  tryStartMiloPlaysWithRaja() {
    const milo = this.cats.milo, raja = this.cats.raja;
    if (!milo.visible || !raja.visible || milo.inSocialScript || raja.inSocialScript || raja.isBusyOutsideOrDoor()) return false;
    if (milo.posture === 'sleep' || milo.posture === 'sofa_hide') return false;

    const meetX = rand(650, 940), meetY = rand(675, 720);
    milo.inSocialScript = true; raja.inSocialScript = true;
    milo.socialCooldown = 24; raja.socialCooldown = 22;

    const script = { name: 'milo_plays_with_raja', stage: 'meeting', timer: 0, arrived: 0 };
    this.activeSocialScript = script;

    const onBothMet = () => {
      script.arrived++;
      if (script.arrived < 2) return;
      script.stage = 'play_hop';
      script.timer = 2.2;
      milo.facing = 1; raja.facing = -1;
      milo.posture = 'party_trick'; milo.mood = 'playful'; milo.setSpeech('YAP! PLAY!');
      milo.setStatus('Playing with buddy Raja!');
      raja.posture = 'quadruped'; raja.mood = 'playful'; raja.speed = 0; raja.setSpeech('ZOOM!');
      raja.setStatus('Playing with buddy Milo!');
      this.soundFx.playHappyBark();
      setTimeout(() => this.soundFx.playChirp('raja'), 260);
      milo._dirtyPose = true; raja._dirtyPose = true;
    };

    milo.ensureOnFloor(() => {
      milo.setStatus('Running to play with Raja!');
      milo.walkToFloor(meetX - 48, meetY, 'run', onBothMet);
    });
    raja.ensureOnFloor(() => {
      raja.setStatus('Running to play with Milo!');
      raja.walkToFloor(meetX + 48, meetY, 'run', onBothMet);
    });
    return true;
  }

  // =========================================================================
  // SOCIAL SCRIPT 4: Milo sneaks cat food -> Billie calmly wards him off!
  // =========================================================================
  tryStartMiloBowlBillieWards() {
    const milo = this.cats.milo, billie = this.cats.billie;
    if (!milo.visible || !billie.visible || milo.inSocialScript || billie.inSocialScript || billie.isBusyOutsideOrDoor()) return false;
    if (milo.posture === 'sofa_hide') return false;

    milo.inSocialScript = true; billie.inSocialScript = true;
    // Pause Billie cleanly in place right away so he cannot wander out the cat flap while Milo sneaks to the bowl!
    billie.waypoints = [];
    billie.onArrive = null;
    billie.targetSpot = null;
    if (billie.state === 'walking') {
      billie.state = 'action';
      billie.activeAction = 'sit';
      billie.posture = 'sit';
      billie.speed = 0;
      billie.stateTimer = 8.0;
    }
    milo.socialCooldown = 28; billie.socialCooldown = 26;

    const script = { name: 'milo_bowl_billie_wards', stage: 'milo_sneaking', timer: 0 };
    this.activeSocialScript = script;

    milo.ensureOnFloor(() => {
      milo.setStatus('Sneaking over to the cat bowl...');
      milo.walkToFloor(244, 676, 'walk', () => {
        script.stage = 'milo_eating';
        script.timer = 1.6;
        milo.claimSpot('bowl_food_1');
        milo.facing = 1;
        milo.posture = 'quadruped'; milo.mood = 'eat'; milo.speed = 0;
        milo.setSpeech('hehe NOM');
        milo.setStatus('Eating from the cat bowl!');
        milo._dirtyPose = true;

        // Billie spots Milo sneaking cat food and marches over stoically!
        billie.ensureOnFloor(() => {
          billie.setStatus('Spotted Milo at the cat bowl!');
          billie.walkToFloor(332, 668, 'walk', () => {
            script.stage = 'billie_glare';
            script.timer = 1.9;
            billie.facing = -1;
            billie.posture = 'sit'; billie.mood = 'stoic'; billie.speed = 0;
            billie.setSpeech('HMPH.');
            billie.setStatus('Warding Milo off the cat bowl');
            this.soundFx.playGrumble('billie', { forced: true });
            billie._dirtyPose = true;

            // Wary Milo freezes & backs off nervously!
            milo.facing = 1;
            milo.posture = 'quadruped'; milo.mood = 'wary'; milo.speed = 0;
            milo.setSpeech('ulp! sorry!');
            milo.setStatus('Wary of Billie — backing off!');
            setTimeout(() => this.soundFx.playWhimper({ forced: true }), 260);
            milo._dirtyPose = true;
          });
        });
      });
    });
    return true;
  }

  // =========================================================================
  // SOCIAL SCRIPT 5: Milo gets near Rani -> Loud MEOW! -> Milo hides under sofa!
  // =========================================================================
  tryStartMiloScaredByRani() {
    const rani = this.cats.rani, milo = this.cats.milo;
    if (!rani.visible || !milo.visible || rani.inSocialScript || milo.inSocialScript || rani.isBusyOutsideOrDoor()) return false;
    if (milo.scareCooldown > 0 || milo.posture === 'sofa_hide') return false;
    if (rani.state === 'jumping' || rani.posture === 'sleep') return false;
    if (rani.currentSpot && ['fridge_top', 'kitchen_counter', 'sideboard_top', 'pc_desk', 'litter_tray'].includes(rani.currentSpot)) return false;

    const nearX = rani.x + (rani.x > 650 ? -98 : 98);
    const meetPt = ROOM.clampToWalkableFloor(nearX, Math.max(615, Math.min(725, rani.y + 8)));

    rani.inSocialScript = true; milo.inSocialScript = true;
    rani.socialCooldown = 24; milo.socialCooldown = 24; milo.scareCooldown = 22;

    const script = { name: 'milo_scared_by_rani', stage: 'approaching', timer: 0 };
    this.activeSocialScript = script;

    milo.ensureOnFloor(() => {
      milo.setStatus('Oops — wandered too close to Rani!');
      milo.walkToFloor(meetPt.x, meetPt.y, 'walk', () => {
        this._triggerRaniLoudMeowScare(script);
      });
    });
    return true;
  }

  // Immediate scare trigger (used both by Social Script 5 AND real-time proximity when Milo wanders too close to Rani!)
  _triggerRaniLoudMeowScare(script) {
    const rani = this.cats.rani, milo = this.cats.milo;
    script.stage = 'rani_roar';
    script.timer = 1.35;
    rani.facing = milo.x >= rani.x ? 1 : -1;
    rani.posture = 'sit'; rani.mood = 'meow'; rani.speed = 0;
    rani.setSpeech('MEOW!!!');
    rani.setStatus('Loudly telling Milo off!!');
    this.soundFx.playLoudMeow('rani', { forced: true });
    this.world.spawnBurst(rani.x, rani.y - 95, 'MEOW!!!', '#ffdf4d');
    rani._dirtyPose = true;

    milo.facing = rani.x >= milo.x ? 1 : -1;
    milo.posture = 'quadruped'; milo.mood = 'scared'; milo.speed = 0;
    milo.pulseSquash(-0.18);
    milo.setSpeech('YIPE!!');
    milo.setStatus('Terrified of Rani!!');
    setTimeout(() => this.soundFx.playYelp({ forced: true }), 190);
    milo._dirtyPose = true;
  }

  triggerMiloScaredToSofa() {
    const milo = this.cats.milo;
    if (!milo || !milo.visible || milo.posture === 'sofa_hide') return;
    milo.dropTeddyIfCarrying();
    milo.scareCooldown = 14;
    milo.releaseSpot();
    milo.waypoints = [];
    milo.jumpData = null;
    milo.ensureOnFloor(() => {
      milo.setStatus('Bolting under the sofa!!');
      milo.walkToFloor(ROOM.SPOTS.under_sofa.x, ROOM.SPOTS.under_sofa.y, 'run', () => {
        milo.claimSpot('under_sofa');
        milo.startSpotAction(ROOM.SPOTS.under_sofa, 'sofa_hide');
      });
      milo.mood = 'scared';
      milo.setSpeech('YIPE!!');
    });
  }

  // =========================================================================
  // SOCIAL SCRIPT 6 (V1.24): ALL 3 CATS PLOT IN THE KITCHEN TO GET RID OF KANDY!
  // Rani, Raja & Billie huddle in the kitchen whispering evil plans; Kandy stands
  // by the coffee table wondering what they're plotting; Milo rushes to Kandy's side
  // promising to protect him!
  // =========================================================================
  tryStartCatKitchenPlot(force = false) {
    const rani = this.cats.rani;
    const raja = this.cats.raja;
    const billie = this.cats.billie;
    const milo = this.cats.milo;
    const kandy = this.kandy;
    if (!rani || !raja || !billie || !milo || !kandy) return false;

    const allPets = [rani, raja, billie, milo];
    if (!force) {
      if (this.activeSocialScript) return false;
      if (this.world.discoActive) return false;
      if (this.visitorManager?.isVisitorInside() || this.visitorManager?.phase !== 'idle') return false;
      for (const p of allPets) {
        if (!p.visible || p.inSocialScript || p.isBusyOutsideOrDoor()) return false;
        if (p.state === 'held_by_visitor' || p.state === 'following_max' || p.state === 'catnip_dazed' || p.activeAction === 'catnip_roll') return false;
      }
      if (milo.posture === 'sofa_hide') return false;
      if (
        !kandy.visible ||
        kandy.state === 'hosting_visitor' ||
        kandy.state === 'drunk_wander' ||
        kandy.state === 'door_service' ||
        kandy.state === 'upstairs' ||
        kandy.state === 'stairs_up' ||
        kandy.state === 'stairs_down' ||
        kandy.poopCleanupTask ||
        kandy.sprayMiloTask
      ) return false;
    } else {
      this.abortPoopCleanupCleanly();
      this.abortTeddyHumpCleanly();
      this.abortCatKitchenPlotCleanly();
      for (const p of allPets) {
        p.releaseSpot();
        p.waypoints = [];
        p.onArrive = null;
        p.jumpData = null;
        p.visible = true;
        p.el.style.opacity = '1';
        if (p.posture === 'sofa_hide') p.posture = 'sit';
      }
      kandy.visible = true;
      kandy.el.style.opacity = '1';
    }

    milo.dropTeddyIfCarrying();
    this.kitchenPlotCooldown = rand(68, 102);

    const targets = {
      rani: { x: 332, y: 612, facing: 1, mood: 'regal' },
      billie: { x: 256, y: 636, facing: 1, mood: 'stoic' },
      raja: { x: 404, y: 634, facing: -1, mood: 'playful' },
    };

    for (const p of allPets) {
      p.releaseSpot();
      p.waypoints = [];
      p.onArrive = null;
      p.jumpData = null;
      p.inSocialScript = true;
      p.socialCooldown = 30;
    }

    const sc = {
      name: 'cat_kitchen_plot',
      stage: 'gathering',
      timer: 4.4,
      elapsed: 0,
      targets,
      arrived: { rani: false, raja: false, billie: false },
      miloAtSide: false,
    };
    this.activeSocialScript = sc;

    // 1. All 3 cats sneak into a secret huddle in the kitchen!
    for (const cid of ['rani', 'billie', 'raja']) {
      const cat = this.cats[cid];
      const t = targets[cid];
      cat.setStatus('Sneaking into the kitchen for a secret cat meeting! 😈');
      cat.ensureOnFloor(() => {
        if (this.activeSocialScript !== sc) return;
        cat.walkToFloor(t.x, t.y, 'walk', () => {
          if (this.activeSocialScript !== sc) return;
          cat.facing = t.facing;
          cat.posture = 'sit';
          cat.mood = t.mood;
          cat.speed = 0;
          cat.state = 'action';
          cat.activeAction = 'sit';
          cat.stateTimer = 99;
          cat.setStatus('Huddled in the kitchen plotting against Kandy! 😈');
          cat._dirtyPose = true;
          sc.arrived[cid] = true;
        });
        cat.setSpeech(cid === 'rani' ? 'Kitchen meeting! 👑😈' : 'Psst... coming! 🐾');
      });
    }

    // 2. Kandy walks over to stand by the coffee table, watching the kitchen suspiciously!
    kandy.startKitchenPlotWatch();

    // 3. Milo perks his ears up in the living room, ready to rush to Kandy's defence!
    milo.setStatus('Watching the cats sneak into the kitchen... 👀');
    milo.ensureOnFloor(() => {
      if (this.activeSocialScript !== sc) return;
      milo.facing = -1;
      milo.posture = 'sit';
      milo.mood = 'wary';
      milo.speed = 0;
      milo.state = 'action';
      milo.activeAction = 'sit';
      milo.stateTimer = 99;
      milo.setSpeech('Huh? What are they up to? 🎀');
      milo._dirtyPose = true;
    });

    return true;
  }

  abortCatKitchenPlotCleanly() {
    if (this.activeSocialScript?.name === 'cat_kitchen_plot') {
      this.activeSocialScript = null;
      for (const id of CAT_ORDER) {
        const c = this.cats[id];
        if (!c) continue;
        if (c.inSocialScript && c.state !== 'rani_outside_trip' && c.state !== 'rani_avoiding_lacy' && c.state !== 'being_petted') {
          c.inSocialScript = false;
          c.waypoints = [];
          c.onArrive = null;
          c.setSpeech('');
          c.posture = 'sit';
          c.mood = c.profile.defaultMood;
          c.state = 'idle';
          c.activeAction = '';
          c.stateTimer = rand(1.0, 2.2);
          c.setStatus('Back to normal business');
          c._dirtyPose = true;
        }
      }
    }
    this.kandy?.endKitchenPlotWatch?.();
  }

  _updateSocialScript(dt) {
    const sc = this.activeSocialScript;
    if (!sc) return;

    // Global safety watchdog: no multi-pet social script can ever hold pets stuck > 22s!
    sc.elapsed = (sc.elapsed || 0) + dt;
    if (sc.elapsed >= 22.0) {
      if (sc.name === 'cat_kitchen_plot') {
        this.abortCatKitchenPlotCleanly();
        return;
      }
      for (const id of CAT_ORDER) {
        const c = this.cats[id];
        if (c && c.inSocialScript && c.state !== 'rani_outside_trip' && c.state !== 'being_petted') {
          c.inSocialScript = false;
          c.setSpeech('');
          if (c.state !== 'walking' && c.state !== 'jumping') {
            c.state = 'idle';
            c.stateTimer = 0.8;
          }
        }
      }
      this.activeSocialScript = null;
      return;
    }

    if (sc.name === 'raja_bothers_rani') {
      const rani = this.cats.rani, raja = this.cats.raja;
      if (sc.stage === 'ignoring') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          sc.stage = 'poking'; sc.timer = 1.4;
          raja.posture = 'sit'; raja.mood = 'swat'; raja.setSpeech('boop!');
          raja.setStatus('Poking Rani playfully...'); raja._dirtyPose = true;
        }
      } else if (sc.stage === 'poking') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          sc.stage = 'swatting'; sc.timer = 1.25;
          rani.facing = raja.x >= rani.x ? 1 : -1;
          rani.posture = 'sit'; rani.mood = 'swat'; rani.setSpeech('BAP!');
          rani.setStatus('Shooing Raja away!');
          this.soundFx.playBap();
          this.world.spawnBurst((rani.x + raja.x) / 2, Math.min(rani.y, raja.y) - 65, 'BAP!', '#ffdf4d');
          rani._dirtyPose = true;
          raja.inSocialScript = false;
          raja.triggerSpook(rani.x);
        }
      } else if (sc.stage === 'swatting') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          rani.inSocialScript = false;
          rani.mood = 'regal'; rani.setSpeech('hmph'); rani.setStatus('Back to being Queen');
          rani.state = 'action'; rani.activeAction = 'sit'; rani.stateTimer = 2.5;
          rani._dirtyPose = true;
          this.activeSocialScript = null;
        }
      }
    } else if (sc.name === 'billie_greets_rani') {
      const rani = this.cats.rani, billie = this.cats.billie;
      if (sc.stage === 'greeting') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          rani.inSocialScript = false; billie.inSocialScript = false;
          rani.setSpeech(''); rani.mood = 'regal'; rani.state = 'idle'; rani.stateTimer = 2.0;
          billie.setSpeech('');
          billie.goToSpot(billie.isSpotFree('armchair') ? 'armchair' : 'kitchen_floor', 'sit', 'walk');
          billie.setStatus('Heading off to chill solo');
          this.activeSocialScript = null;
        }
      }
    } else if (sc.name === 'milo_plays_with_raja') {
      const milo = this.cats.milo, raja = this.cats.raja;
      if (sc.stage === 'play_hop') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          sc.stage = 'chasing';
          const chaseX = milo.x > 800 ? 595 : 1040;
          const chaseY = rand(675, 720);
          milo.setStatus('Chasing Raja around!');
          raja.setStatus('Zooming with Milo!');
          raja.walkToFloor(chaseX, chaseY, 'run', () => {
            raja.inSocialScript = false;
            raja.startSpotAction({ label: 'Living Room' }, 'stretch');
          });
          milo.walkToFloor(chaseX + (chaseX > 800 ? -60 : 60), chaseY + 6, 'run', () => {
            milo.inSocialScript = false;
            milo.startSpotAction({ label: 'Living Room' }, 'yap');
            this.activeSocialScript = null;
          });
        }
      }
    } else if (sc.name === 'milo_bowl_billie_wards') {
      const milo = this.cats.milo, billie = this.cats.billie;
      if (sc.stage === 'billie_glare') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          // Milo retreats sheepishly back to the living room while Billie stoically guards!
          milo.releaseSpot();
          milo.inSocialScript = false;
          milo.walkToFloor(rand(700, 960), 705, 'run', () => {
            milo.startSpotAction({ label: 'Living Room' }, 'sit');
          });
          milo.mood = 'wary';
          milo.setStatus('Retreating from Billie!');

          billie.inSocialScript = false;
          billie.setSpeech('');
          billie.state = 'action'; billie.activeAction = 'sit'; billie.stateTimer = 3.2;
          billie.setStatus('Guarding the cat bowls');
          this.activeSocialScript = null;
        }
      }
    } else if (sc.name === 'milo_scared_by_rani') {
      const rani = this.cats.rani, milo = this.cats.milo;
      if (sc.stage === 'rani_roar') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          rani.inSocialScript = false;
          rani.mood = 'regal'; rani.setSpeech('hmph'); rani.setStatus('Queen stays undefeated');
          rani.state = 'action'; rani.activeAction = 'sit'; rani.stateTimer = 2.8;
          rani._dirtyPose = true;

          // Terrified Milo bolts straight underneath the navy sofa!
          milo.inSocialScript = false;
          this.activeSocialScript = null;
          this.triggerMiloScaredToSofa();
        }
      }
    } else if (sc.name === 'milo_poop_cleanup') {
      const milo = this.cats.milo;
      const kandy = this.kandy;
      if (!milo || !kandy) {
        this.abortPoopCleanupCleanly();
        return;
      }

      if (sc.stage === 'squatting') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          // Plop! Spawn steaming poop strictly on open living-room floorboards (never near cat bowls!), then sprint to Kandy yelping!
          const poopX = Math.max(525, Math.min(1125, milo.x - milo.facing * 26));
          const poopY = Math.max(678, Math.min(726, milo.y + 4));
          sc.poopX = poopX;
          sc.poopY = poopY;
          this.world.spawnMiloPoop(poopX, poopY);
          if (this.soundFx.playPoopPlop) this.soundFx.playPoopPlop();
          this.world.spawnBurst(poopX, poopY - 34, 'PLOP! 💩', '#f5dca0');

          sc.stage = 'run_to_kandy';
          sc.timer = 10.0; // safety timeout
          const kandyTarget = (!kandy.visible || kandy.state === 'upstairs' || kandy.state === 'stairs_up')
            ? { x: ROOM.STAIRS_PATH.approachX, y: ROOM.STAIRS_PATH.approachY + 12 }
            : ROOM.clampToWalkableFloor(kandy.x + (milo.x < kandy.x ? -56 : 56), Math.max(620, kandy.y + 8));

          milo.setSpeech('UH OH! KANDY!! 💩');
          milo.setStatus('Running to fetch Kandy!! 💩');
          milo.walkToFloor(kandyTarget.x, kandyTarget.y, 'run', () => {
            if (this.activeSocialScript !== sc) return;
            sc.stage = 'yelp_alert';
            sc.timer = 1.05;
            milo.facing = kandy.x >= milo.x ? 1 : -1;
            milo.posture = 'party_trick';
            milo.mood = 'yap';
            milo.speed = 0;
            milo.setSpeech('YIP YIP!! ACCIDENT!! 💩');
            milo.setStatus('Yelping at Kandy to follow him!! 💩');
            milo._dirtyPose = true;
            this.soundFx.playYelp({ forced: true });
            this.world.spawnBurst(milo.x, milo.y - 84, 'YIP YIP! 💩', '#ffe47a');

            // Tell Kandy to follow Milo to the poop, bag it, and drop it in the kitchen bin!
            kandy.startPoopCleanup(
              sc.poopX,
              sc.poopY,
              () => {
                // Called the moment Kandy bags the poop! Milo celebrates & returns freely!
                if (this.activeSocialScript === sc) {
                  sc.stage = 'kandy_to_bin';
                  milo.inSocialScript = false;
                  milo.posture = 'sit';
                  milo.mood = 'playful';
                  milo.state = 'action';
                  milo.activeAction = 'sit';
                  milo.stateTimer = 2.4;
                  milo.setSpeech('GOOD BOY KANDY!! ♥');
                  milo.setStatus('Relieved Kandy cleaned up! ♥');
                  milo._dirtyPose = true;
                }
              },
              () => {
                // Called when Kandy finishes dropping the green poo bag in the kitchen pedal bin!
                if (this.activeSocialScript === sc) {
                  this.activeSocialScript = null;
                }
              },
              milo.x
            );
          });
        }
      } else if (sc.stage === 'yelp_alert') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          // Now Milo sprints back ahead of Kandy to lead him straight to the steaming poop!
          sc.stage = 'lead_to_poop';
          const miloSide = sc.poopX > 820 ? 54 : -56;
          const leadPt = ROOM.clampToWalkableFloor(sc.poopX + miloSide, sc.poopY + 6);
          milo.setSpeech('OVER HERE!! ARF!! 💩');
          milo.setStatus('Leading Kandy back to his poop! 💩');
          this.soundFx.playBark({ forced: true });
          milo.walkToFloor(leadPt.x, leadPt.y, 'run', () => {
            if (this.activeSocialScript !== sc) return;
            milo.facing = sc.poopX >= milo.x ? 1 : -1;
            milo.posture = 'sit';
            milo.mood = 'wary';
            milo.speed = 0;
            milo.setSpeech('sorry Kandy! 🎀');
            milo.setStatus('Showing Kandy his accident 😅');
            milo._dirtyPose = true;
          });
        }
      } else if (sc.stage === 'run_to_kandy') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          // Release Milo if blocked, while keeping steaming poop on the floor so Kandy still bags & bins it! (V1.23)
          this.abortPoopCleanupCleanly({ keepPoop: true });
        }
      }
    } else if (sc.name === 'milo_hump_teddy') {
      const milo = this.cats.milo;
      sc.timer -= dt;
      if (sc.stage === 'humping') {
        sc._heartTick = (sc._heartTick || 0) + dt;
        if (sc._heartTick >= 1.15 && milo) {
          sc._heartTick = 0;
          this.world.spawnParticles(milo.x, milo.y - 54, 'heart', 2);
        }
      }
      if (sc.timer <= 0) {
        this.abortTeddyHumpCleanly();
      }
    } else if (sc.name === 'cat_kitchen_plot') {
      const rani = this.cats.rani;
      const raja = this.cats.raja;
      const billie = this.cats.billie;
      const milo = this.cats.milo;
      const kandy = this.kandy;
      if (!rani || !raja || !billie || !milo || !kandy) {
        this.abortCatKitchenPlotCleanly();
        return;
      }

      if (sc.stage === 'gathering') {
        sc.timer -= dt;
        const allArrived = sc.arrived.rani && sc.arrived.raja && sc.arrived.billie;
        if (allArrived || sc.timer <= 0) {
          // Ensure every plotting cat is positioned cleanly inside the kitchen huddle!
          for (const cid of ['rani', 'billie', 'raja']) {
            const cat = this.cats[cid];
            const t = sc.targets[cid];
            if (!sc.arrived[cid]) {
              cat.waypoints = [];
              cat.onArrive = null;
              cat.jumpData = null;
              cat.x = t.x;
              cat.y = t.y;
              cat.scale = ROOM.depthScale(cat.y) * cat.profile.scale;
              sc.arrived[cid] = true;
            }
            cat.facing = t.facing;
            cat.posture = 'sit';
            cat.speed = 0;
            cat.state = 'action';
            cat.activeAction = 'sit';
            cat.stateTimer = 99;
            cat._dirtyPose = true;
          }

          sc.stage = 'plotting_1';
          sc.timer = 3.6;

          rani.mood = 'swat';
          rani.setSpeech('Psst... Phase 1: lock Kandy out! 👑😈');
          rani.setStatus('Masterminding a kitchen plot against Kandy! 👑😈');
          rani._dirtyPose = true;

          raja.mood = 'playful';
          raja.setSpeech('Trip him with the yarn! 😈🐾');
          raja.setStatus('Giggling at the kitchen conspiracy! 😈');
          raja._dirtyPose = true;

          billie.mood = 'stoic';
          billie.setSpeech("I'll raid the tuna! 😼");
          billie.setStatus('Planning the kitchen tuna heist! 😼');
          billie._dirtyPose = true;

          this.soundFx.playMeow('rani');
          this.world.spawnBurst(332, 335, 'PLOT! 😈', '#ffdf4d');

          if (kandy.state === 'kitchen_plot' && kandy.waypoints.length === 0) {
            kandy.facing = -1;
            kandy.posture = 'stand';
            kandy.mood = 'happy';
            kandy.setSpeech('Wait... what are those three plotting?! 👀🤔');
            kandy.setStatus('By the coffee table wondering what the cats are plotting! 👀');
            kandy._dirtyPose = true;
          }

          // Milo hears the conspiracy and bolts straight to Kandy's side to protect him!!
          const protectPt = ROOM.clampToWalkableFloor(786, 702);
          milo.setStatus('Rushing to Kandy’s side to protect him!! 🛡️🐶');
          milo.walkToFloor(protectPt.x, protectPt.y, 'run', () => {
            if (this.activeSocialScript !== sc) return;
            sc.miloAtSide = true;
            milo.facing = -1;
            milo.posture = 'party_trick';
            milo.mood = 'yap';
            milo.speed = 0;
            milo.state = 'action';
            milo.activeAction = 'party_trick';
            milo.stateTimer = 99;
            milo.setSpeech("Don't worry Kandy!! I'll protect you!! 🛡️🐶");
            milo.setStatus('Bravely protecting Kandy from the cats!! 🛡️🐶');
            milo._dirtyPose = true;
            this.soundFx.playHappyBark({ forced: true });
            this.world.spawnBurst(milo.x, milo.y - 88, 'PROTECT! 🛡️', '#ffe57f');
          });
          milo.mood = 'yap';
          milo.setSpeech('GASP!! Plotting on Kandy?! 🎀');
          this.soundFx.playBark({ forced: true });
        }
      } else if (sc.stage === 'plotting_1') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          sc.stage = 'plotting_2';
          sc.timer = 3.8;

          rani.mood = 'regal';
          rani.setSpeech('Soon WE rule the fridge!! 👑😼');
          rani._dirtyPose = true;

          raja.mood = 'playful';
          raja.setSpeech('Unlimited treats forever!! 🐟😈');
          raja._dirtyPose = true;

          billie.mood = 'stoic';
          billie.setSpeech('Uh oh... the Chihuahua heard us. 👀');
          billie._dirtyPose = true;

          // Make sure Milo is standing heroically at Kandy's side!
          if (!sc.miloAtSide) {
            milo.waypoints = [];
            milo.onArrive = null;
            milo.x = 786;
            milo.y = 702;
            milo.scale = ROOM.depthScale(milo.y) * milo.profile.scale;
            sc.miloAtSide = true;
          }
          milo.facing = -1;
          milo.posture = 'party_trick';
          milo.mood = 'yap';
          milo.speed = 0;
          milo.setSpeech("Don't worry Kandy!! I'll protect you!! 🛡️🐶");
          milo.setStatus('Standing guard beside Kandy!! 🛡️🐶');
          milo._dirtyPose = true;
          this.soundFx.playHappyBark({ forced: true });
          this.world.spawnParticles(milo.x, milo.y - 54, 'heart', 3);

          // Ensure Kandy is by the coffee table laughing & giving Milo a grateful thumbs up!
          if (kandy.state === 'kitchen_plot') {
            kandy.waypoints = [];
            kandy.onArrive = null;
            kandy.x = 868;
            kandy.y = 684;
            kandy.scale = ROOM.depthScale(kandy.y);
            kandy.facing = -1;
            kandy.posture = 'stand';
            kandy.mood = 'laugh';
            kandy.holding = 'thumbsup';
            kandy.setSpeech('Haha cheers Milo! My brave bodyguard!! 😂🛡️');
            kandy.setStatus('Grateful for Milo’s Chihuahua bodyguard duty! 😂🛡️');
            kandy._dirtyPose = true;
          }
        }
      } else if (sc.stage === 'plotting_2') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          sc.stage = 'busted';
          sc.timer = 3.2;

          rani.mood = 'regal';
          rani.setSpeech('Plotting?! Us?! Never, darling~ 👑😇');
          rani.setStatus('Acting totally innocent in the kitchen 😇');
          rani._dirtyPose = true;
          this.soundFx.playPurr('rani');

          raja.mood = 'happy';
          raja.setSpeech('Just chatting about... catnip! 😇');
          raja._dirtyPose = true;

          billie.mood = 'stoic';
          billie.setSpeech('Nothing to see here. 😼');
          billie._dirtyPose = true;

          milo.facing = -1;
          milo.posture = 'sit';
          milo.mood = 'yap';
          milo.setSpeech("Back off! Kandy's got ME!! ARF!! 🛡️🎀");
          milo._dirtyPose = true;
          this.soundFx.playBark({ forced: true });

          if (kandy.state === 'kitchen_plot') {
            kandy.mood = 'laugh';
            kandy.holding = 'thumbsup';
            kandy.setSpeech('Sure you weren’t, Rani!! Good boy Milo! 😂♥');
            kandy._dirtyPose = true;
          }
        }
      } else if (sc.stage === 'busted') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          this.abortCatKitchenPlotCleanly();
        }
      }
    }
  }

  // Real-time proximity instincts:
  // 1. If Milo gets too close to awake Rani -> Rani meows loudly & Milo runs under sofa!
  // 2. If any cat gets close to Milo's special ball -> Milo dashes over yapping "MY BALL!"
  _checkProximityInstincts(dt) {
    this._proximityTimer += dt;
    if (this._proximityTimer < 0.65) return;
    this._proximityTimer = 0;

    if (this.activeSocialScript) return;
    const milo = this.cats.milo;
    const rani = this.cats.rani;
    if (!milo || !milo.visible || milo.inSocialScript || milo.state === 'held_by_visitor' || milo.state === 'following_max' || milo.activeAction === 'door_bark_maggie' || milo.posture === 'sleep' || milo.posture === 'sofa_hide') return;

    // A. Milo accidentally walks right next to awake Queen Rani!
    if (rani.visible && !rani.inSocialScript && rani.posture !== 'sleep' && milo.scareCooldown <= 0 && !rani.currentSpot?.includes('top') && rani.currentSpot !== 'pc_desk') {
      const dRani = Math.hypot(milo.x - rani.x, milo.y - rani.y);
      if (dRani < 105) {
        rani.inSocialScript = true; milo.inSocialScript = true;
        milo.scareCooldown = 22; rani.socialCooldown = 18;
        const script = { name: 'milo_scared_by_rani', stage: 'rani_roar', timer: 0 };
        this.activeSocialScript = script;
        milo.waypoints = [];
        this._triggerRaniLoudMeowScare(script);
        return;
      }
    }

    // B. Guarding Milo's ball! If Raja (or any cat) walks near Milo's special ball, Milo rushes over yapping!
    const ball = this.world.miloBall;
    if (ball && milo.state !== 'walking' && !milo.carryingTeddy && milo.activeAction !== 'party_trick') {
      for (const cid of ['raja', 'billie', 'rani']) {
        const cat = this.cats[cid];
        if (!cat.visible || cat.id === 'rani') continue; // Milo won't dare confront Rani!
        const dBall = Math.hypot(cat.x - ball.x, cat.y - ball.floorY);
        if (dBall < 68 && Math.hypot(milo.x - ball.x, milo.y - ball.floorY) > 65) {
          milo.setSpeech('MY BALL!');
          milo.playWithMiloBall();
          return;
        }
      }
    }
    // C. Visitor Reactions:
    //   - Hope: Rani & Milo keep their distance whenever Hope gets near!
    //   - Lacy: Milo carries on as usual, calmly keeping his distance if Lacy is right beside him!
    if (this.visitorManager?.isVisitorInside() && this.visitorManager.activeId === 'hope') {
      const hope = this.visitorManager.activeVisitor;
      if (hope) {
        if (rani.visible && !rani.inSocialScript && rani.state !== 'walking' && rani.state !== 'jumping'
            && rani.activeAction !== 'door_meow' && rani.currentSpot !== 'fridge_top' && rani.currentSpot !== 'kitchen_counter') {
          if (Math.hypot(rani.x - hope.x, rani.y - hope.y) < 195) {
            rani.setSpeech('Too bouncy! 👑');
            rani.setStatus('Keeping away from Hope');
            const farSpot = rani.isSpotFree('fridge_top') ? 'fridge_top' : 'kitchen_floor';
            rani.goToSpot(farSpot, 'sit', 'walk');
          }
        }
        if (milo.visible && !milo.inSocialScript && milo.state !== 'walking' && milo.posture !== 'sofa_hide') {
          if (Math.hypot(milo.x - hope.x, milo.y - hope.y) < 210) {
            milo.mood = 'wary';
            milo.setSpeech('ulp!');
            milo.setStatus('Keeping away from Hope!');
            milo.walkToFloor(rand(210, 425), rand(610, 690), 'run', () => {
              milo.startSpotAction({ label: 'Kitchen corner' }, 'sit');
            });
          }
        }
      }
    } else if (this.visitorManager?.isVisitorInside() && this.visitorManager.activeId === 'lacy') {
      const lacy = this.visitorManager.activeVisitor;
      if (lacy && milo.visible && !milo.inSocialScript && milo.state !== 'walking' && milo.posture !== 'sofa_hide' && milo.posture !== 'sleep') {
        if (Math.hypot(milo.x - lacy.x, milo.y - lacy.y) < 180) {
          // Milo carries on as usual, simply trotting politely to a spot further away from Lacy!
          const farX = lacy.x > 640 ? rand(230, 430) : rand(960, 1110);
          milo.setSpeech('arf!');
          milo.setStatus('Keeping distance from Lacy');
          milo.walkToFloor(farX, rand(635, 710), 'walk', () => {
            milo.startSpotAction({ label: farX < 495 ? 'the Kitchen' : 'the Living Room' }, 'sit');
          });
        }
      }
    }
  }

  update(dt) {
    if (this.kitchenPlotCooldown > 0) this.kitchenPlotCooldown -= dt;

    if (this._introDoorTimer > 0) {
      this._introDoorTimer -= dt;
      if (this._introDoorTimer <= 0 && this.cats.rani.activeAction === 'door_meow' && this.cats.rani.visible) {
        this.requestDoorService('front', 'out');
      }
    }

    this._updateSocialScript(dt);
    this._checkProximityInstincts(dt);
    for (const id of CAT_ORDER) {
      this.cats[id].update(dt);
    }
    if (this.kandy) {
      this.kandy.update(dt);
    }
    if (this.visitorManager) {
      this.visitorManager.update(dt);
    }
    if (this.speechOverlay) {
      this.speechOverlay.update(this);
    }

    this._hudTimer += dt;
    if (this._hudTimer >= 0.25 && this.onHudUpdate) {
      this._hudTimer = 0;
      const visitorBanner = this.visitorManager ? this.visitorManager.getHudBanner() : null;
      this.onHudUpdate(this.actors, this.world.getKnockedCount(), visitorBanner);
    }
  }
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.CatHouseSimulation = CatHouseSimulation;
})(window);
