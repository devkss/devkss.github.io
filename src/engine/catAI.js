// Autonomous Personality & Multi-Cat Social Behavior Engine for Rani, Raja & Billie.
// Handles smooth 60 FPS locomotion, parabolic jumping onto furniture perches,
// door-service meows, litter-tray digs, knocking objects down, cat-flap trips,
// Rani-vs-Raja play-swats, Billie's quiet hello to Rani, and user interactions!

(function (global) {
const { CAT_PROFILES, CAT_ORDER, renderCatSVG, ROOM } = global.BiddyBoo;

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

class CatActor {
  constructor(id, sim, startX, startY) {
    this.id = id;
    this.profile = CAT_PROFILES[id];
    this.sim = sim;

    this.x = startX;
    this.y = startY;
    this.facing = id === 'billie' ? 1 : (id === 'raja' ? -1 : 1);
    this.scale = ROOM.depthScale(startY) * this.profile.scale;

    // Visual rig state
    this.posture = 'sit';
    this.mood = this.profile.defaultMood;
    this.speed = 0;
    this.phase = Math.random() * 10;
    this.speech = '';
    this.jumpTilt = 0;
    this.visible = true;
    this.blink = 0;
    this.blinkTimer = rand(2.2, 5.5);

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

    // Internal needs / personality timers
    this.hunger = rand(0.2, 0.6);
    this.energy = rand(0.4, 0.9);
    this.socialCooldown = rand(6, 14);
    this.spookCooldown = 0;
    this.knockCooldown = rand(4, 10);
    this.flapCooldown = rand(14, 28);
    this.inSocialScript = false;

    // Render throttling (~22 FPS cel animation on twos!)
    this._renderAccum = 0;
    this._dirtyPose = true;
    this._lastPoseKey = '';

    // DOM Element
    this.el = document.createElement('div');
    this.el.className = `cat-actor cat-${id}`;
    this.el.dataset.cat = id;
    this.el.title = `${this.profile.name} — ${this.profile.title} (click to pet!)`;

    this.svgWrap = document.createElement('div');
    this.svgWrap.className = 'cat-svg-wrap';
    this.el.appendChild(this.svgWrap);

    this.el.addEventListener('click', (e) => {
      e.stopPropagation();
      this.sim.handleCatClick(this);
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

  // Reserve a spot cleanly so two cats don't sit on top of each other
  claimSpot(spotId) {
    this.releaseSpot();
    this.currentSpot = spotId;
    this.sim.occupiedSpots.set(spotId, this.id);
  }

  releaseSpot() {
    if (this.currentSpot && this.sim.occupiedSpots.get(this.currentSpot) === this.id) {
      this.sim.occupiedSpots.delete(this.currentSpot);
    }
    this.currentSpot = null;
  }

  isSpotFree(spotId) {
    const owner = this.sim.occupiedSpots.get(spotId);
    return !owner || owner === this.id;
  }

  // Start walking along floor waypoints toward (tx, ty)
  walkToFloor(tx, ty, speedMode = 'walk', onArrive = null) {
    const clamped = ROOM.clampToWalkableFloor(tx, ty);
    this.waypoints = ROOM.buildFloorPath(this.x, this.y, clamped.x, clamped.y);
    this.onArrive = onArrive;
    this.speedMode = speedMode;
    this.moveSpeed = speedMode === 'run' ? (this.id === 'raja' ? 235 : 195) : (this.id === 'billie' ? 82 : 108);
    this.state = 'walking';
    this.posture = 'quadruped';
    this.speed = speedMode === 'run' ? 2.2 : 1.0;
    this.mood = speedMode === 'run' ? 'playful' : this.profile.defaultMood;
    this.setSpeech('');
    this._dirtyPose = true;
  }

  // Parabolic arc jump from current (x, y) to (tx, ty)
  jumpTo(tx, ty, targetScale, duration = 0.56, onLand = null) {
    this.state = 'jumping';
    this.posture = 'jump';
    this.speed = 2.0;
    this.facing = tx >= this.x ? 1 : -1;
    this.setSpeech('');
    const dist = Math.hypot(tx - this.x, ty - this.y);
    const arcHeight = Math.max(48, Math.min(135, dist * 0.32 + Math.abs(ty - this.y) * 0.35));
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

  // Leave elevated perch first if currently elevated, then run callback on floor!
  ensureOnFloor(thenCallback) {
    if (this.currentSpot && ROOM.SPOTS[this.currentSpot]?.elevated) {
      const sp = ROOM.SPOTS[this.currentSpot];
      const jf = sp.jumpFrom || ROOM.clampToWalkableFloor(this.x, 665);
      this.releaseSpot();
      this.jumpTo(jf.x, jf.y, ROOM.depthScale(jf.y) * this.profile.scale, 0.50, () => {
        this.sim.world.spawnParticles(this.x, this.y, 'dust', 3);
        thenCallback();
      });
    } else {
      this.releaseSpot();
      thenCallback();
    }
  }

  // Travel cleanly to any named Spot (handling jump-down -> floor walk -> jump-up!)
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
          // Brief focus crouch before jumping up
          this.facing = sp.x >= this.x ? 1 : -1;
          this.claimSpot(spotId);
          this.jumpTo(sp.x, sp.y, (sp.scale || 0.9) * this.profile.scale, 0.58, () => {
            this.facing = sp.facing ?? this.facing;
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

  // Trigger a hilarious cartoon vertical spook-jump (Raja's signature move!)
  triggerSpook(fleeFromX = null) {
    if (this.inSocialScript && this.state === 'spooked') return;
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
    this.setSpeech(Math.random() < 0.5 ? '!' : 'EEK!');
    this.setStatus('Spooked! BOING!');
    this.sim.soundFx.playBoing();
    this.sim.world.spawnParticles(this.x, this.y, 'dust', 6);
    this._fleeDir = fleeFromX !== null ? (this.x >= fleeFromX ? 1 : -1) : (Math.random() < 0.5 ? 1 : -1);
    this._dirtyPose = true;
  }

  // Execute the chosen action once arrived at a spot
  startSpotAction(spot, action) {
    this.state = 'action';
    this.activeAction = action;
    this.subStep = 0;
    this._actionTick = 0;

    switch (action) {
      case 'eat':
        this.posture = 'quadruped';
        this.mood = 'eat';
        this.speed = 0;
        this.stateTimer = rand(4.5, 7.5);
        this.hunger = Math.max(0, this.hunger - 0.6);
        this.setSpeech(this.id === 'rani' ? 'MEOW!' : 'NOM');
        this.setStatus('Eating from bowl');
        if (this.id === 'rani') this.sim.soundFx.playMeow(690);
        break;

      case 'drink':
        this.posture = 'quadruped';
        this.mood = 'eat';
        this.speed = 0;
        this.stateTimer = rand(3.5, 5.5);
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
        // Rani's iconic door-service demand!
        this.posture = 'sit';
        this.mood = 'meow';
        this.speed = 0;
        this.stateTimer = rand(4.8, 7.0);
        this.setSpeech('MEOW!');
        this.setStatus(`Demanding ${spot.label} opened!`);
        this.sim.soundFx.playMeow(680);
        break;

      case 'use_flap':
        // Raja or Billie popping out through the kitchen cat flap!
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
        // Check if this perch's prop is still standing!
        const candidateIds = [spot.propId, spot.altPropId].filter(Boolean);
        const standingId = candidateIds.find((pid) => this.sim.world.props.get(pid)?.state === 'standing');
        if (standingId) {
          this.posture = 'sit';
          this.mood = 'playful';
          this.speed = 0;
          this.state = 'knocking_prop';
          this.knockTargetId = standingId;
          this.subStep = 0;
          this.stateTimer = 1.25;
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

      case 'sleep':
        this.posture = 'sleep';
        this.mood = 'happy';
        this.speed = 0;
        this.stateTimer = rand(7.5, 13.5);
        this.energy = Math.min(1, this.energy + 0.55);
        this.setSpeech('Zzz');
        this.setStatus(`Napping on ${spot.label}`);
        break;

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
        this.stateTimer = rand(3.5, 5.8);
        this.setSpeech('');
        this.setStatus('Grooming fur');
        break;

      case 'watch_tv':
        this.posture = 'sit';
        this.mood = this.profile.defaultMood;
        this.speed = 0;
        this.stateTimer = rand(4.5, 7.5);
        this.setSpeech('');
        this.setStatus('Watching the telly');
        break;

      case 'watch_window':
        this.posture = 'sit';
        this.mood = 'playful';
        this.speed = 0;
        this.stateTimer = rand(4.0, 6.8);
        this.setSpeech('ek-ek-ek');
        this.setStatus('Birdwatching out the window');
        break;

      default: // 'sit'
        this.posture = 'sit';
        this.mood = this.profile.defaultMood;
        this.speed = 0;
        this.stateTimer = rand(3.8, 7.0);
        this.setSpeech('');
        this.setStatus(`Chilling at ${spot.label}`);
        break;
    }
    this._dirtyPose = true;
  }

  // Decide next autonomous personality-driven behavior!
  pickNextBehavior() {
    if (this.inSocialScript) return;

    // 1. Check for user-tossed floor toys/treats first!
    const toys = this.sim.world.toys.filter((t) => !t.consumed);
    if (toys.length > 0 && (this.id === 'raja' || Math.random() < 0.55)) {
      const toy = toys[0];
      this.chaseToy(toy);
      return;
    }

    // 2. Coordinated Social Scripts!
    if (this.socialCooldown <= 0 && !this.sim.activeSocialScript) {
      // Raja loves trying to play with Queen Rani!
      if (this.id === 'raja' && Math.random() < 0.42) {
        if (this.sim.tryStartRajaBothersRani()) return;
      }
      // Billie strolls over to give Rani a quiet respectful hello!
      if (this.id === 'billie' && Math.random() < 0.36) {
        if (this.sim.tryStartBillieGreetsRani()) return;
      }
    }

    // 3. Build personality-weighted menu of random actions!
    const choices = [];

    // Shared eating / drinking
    if (this.hunger > 0.42 || Math.random() < 0.25) {
      choices.push({ w: this.id === 'rani' ? 14 : 11, fn: () => this._pickBowl('eat') });
      choices.push({ w: 6, fn: () => this.goToSpot('bowl_water', 'drink') });
    }

    // Litter tray (only if free!)
    if (this.isSpotFree('litter_tray')) {
      choices.push({ w: 7, fn: () => this.goToSpot('litter_tray', 'litter') });
    }

    // Knocking props off surfaces! (Raja's favourite pastime, Rani occasionally!)
    if (this.knockCooldown <= 0) {
      const knockSpots = ['coffee_table', 'kitchen_counter', 'sideboard_top', 'pc_desk'].filter((sid) => {
        if (!this.isSpotFree(sid)) return false;
        const sp = ROOM.SPOTS[sid];
        return [sp.propId, sp.altPropId].some((pid) => pid && this.sim.world.props.get(pid)?.state === 'standing');
      });
      if (knockSpots.length > 0) {
        const knockW = this.id === 'raja' ? 26 : (this.id === 'rani' ? 7 : 2);
        choices.push({
          w: knockW,
          fn: () => {
            const sid = knockSpots[Math.floor(Math.random() * knockSpots.length)];
            this.goToSpot(sid, 'knock', this.id === 'raja' ? 'run' : 'walk');
          },
        });
      }
    }

    // RANI-SPECIFIC ROYAL BEHAVIORS
    if (this.id === 'rani') {
      // Refuses cat flap -> loudly demands front door or back door be opened!
      if (this.isSpotFree('front_door_mat')) {
        choices.push({ w: 20, fn: () => this.goToSpot('front_door_mat', 'door_meow') });
      }
      if (this.isSpotFree('back_door')) {
        choices.push({ w: 16, fn: () => this.goToSpot('back_door', 'door_meow') });
      }
      // Keyboard throne & desk naps!
      if (this.isSpotFree('pc_desk')) {
        choices.push({ w: 16, fn: () => this.goToSpot('pc_desk', Math.random() < 0.55 ? 'sleep' : 'type_keyboard') });
      }
      if (this.isSpotFree('sofa_seat')) {
        choices.push({ w: 12, fn: () => this.goToSpot('sofa_seat', Math.random() < 0.65 ? 'sleep' : 'groom') });
      }
      if (this.isSpotFree('fridge_top')) {
        choices.push({ w: 8, fn: () => this.goToSpot('fridge_top', 'sit') });
      }
      if (this.isSpotFree('office_chair')) {
        choices.push({ w: 9, fn: () => this.goToSpot('office_chair', 'sleep') });
      }
    }

    // RAJA-SPECIFIC JOKER BEHAVIORS
    if (this.id === 'raja') {
      // Sudden playful zoomies across the house!
      choices.push({ w: 20, fn: () => this.startZoomies() });
      // Iconic sofa-top sleeping blep!
      if (this.isSpotFree('sofa_top')) {
        choices.push({ w: 15, fn: () => this.goToSpot('sofa_top', 'sleep') });
      }
      if (this.isSpotFree('fridge_top')) {
        choices.push({ w: 10, fn: () => this.goToSpot('fridge_top', 'sit', 'run') });
      }
      if (this.isSpotFree('kitchen_stool')) {
        choices.push({ w: 9, fn: () => this.goToSpot('kitchen_stool', 'watch_window', 'run') });
      }
      if (this.flapCooldown <= 0 && this.isSpotFree('cat_flap')) {
        choices.push({ w: 10, fn: () => this.goToSpot('cat_flap', 'use_flap', 'run') });
      }
    }

    // BILLIE-SPECIFIC STRONG SILENT GUARDIAN BEHAVIORS
    if (this.id === 'billie') {
      if (this.isSpotFree('armchair')) {
        choices.push({ w: 20, fn: () => this.goToSpot('armchair', Math.random() < 0.6 ? 'sleep' : 'sit') });
      }
      if (this.isSpotFree('kitchen_counter')) {
        choices.push({ w: 14, fn: () => this.goToSpot('kitchen_counter', Math.random() < 0.5 ? 'sit' : 'sleep') });
      }
      if (this.isSpotFree('stairs_step')) {
        choices.push({ w: 13, fn: () => this.goToSpot('stairs_step', 'sit') });
      }
      if (this.isSpotFree('kitchen_floor')) {
        choices.push({ w: 12, fn: () => this.goToSpot('kitchen_floor', Math.random() < 0.5 ? 'sit' : 'sleep') });
      }
      if (this.flapCooldown <= 0 && this.isSpotFree('cat_flap')) {
        choices.push({ w: 11, fn: () => this.goToSpot('cat_flap', 'use_flap', 'walk') });
      }
    }

    // General roaming, TV watching, stretches, sunny floor naps
    choices.push({
      w: 11,
      fn: () => {
        const rx = rand(180, 1140);
        const ry = rand(600, 725);
        const pt = ROOM.clampToWalkableFloor(rx, ry);
        this.ensureOnFloor(() => {
          this.setStatus('Wandering around the house');
          this.walkToFloor(pt.x, pt.y, 'walk', () => {
            const act = ['sit', 'stretch', 'groom', 'sleep'][Math.floor(Math.random() * 4)];
            this.startSpotAction({ label: pt.x < 495 ? 'the Kitchen' : 'the Living Room' }, act);
          });
        });
      },
    });
    if (this.isSpotFree('tv_watch') && this.sim.world.tvOn) {
      choices.push({ w: 9, fn: () => this.goToSpot('tv_watch', 'watch_tv') });
    }
    if (this.isSpotFree('sunny_floor_center')) {
      choices.push({ w: 8, fn: () => this.goToSpot('sunny_floor_center', Math.random() < 0.5 ? 'sleep' : 'stretch') });
    }

    const picked = pickWeighted(choices);
    picked.fn();
  }

  _pickBowl(mode) {
    const bowl = this.isSpotFree('bowl_food_1') ? 'bowl_food_1' : 'bowl_food_2';
    this.goToSpot(bowl, mode);
  }

  startZoomies() {
    this.ensureOnFloor(() => {
      const p1 = ROOM.clampToWalkableFloor(rand(190, 440), rand(610, 710));
      const p2 = ROOM.clampToWalkableFloor(rand(680, 1120), rand(650, 725));
      const p3 = ROOM.clampToWalkableFloor(rand(520, 980), rand(660, 720));
      const first = this.x < 550 ? p2 : p1;
      const second = this.x < 550 ? p1 : p2;
      this.setStatus('ZOOMIES!!');
      this.walkToFloor(first.x, first.y, 'run', () => {
        this.sim.world.spawnParticles(this.x, this.y, 'dust', 5);
        this.walkToFloor(second.x, second.y, 'run', () => {
          this.sim.world.spawnParticles(this.x, this.y, 'dust', 5);
          this.walkToFloor(p3.x, p3.y, 'run', () => {
            this.startSpotAction({ label: 'the Floor' }, 'stretch');
          });
        });
      });
    });
  }

  chaseToy(toy) {
    this.ensureOnFloor(() => {
      this.setStatus(toy.type === 'yarn' ? 'Chasing yarn ball!' : 'Heading for a treat!');
      this.walkToFloor(toy.x, toy.floorY, this.id === 'billie' ? 'walk' : 'run', () => {
        if (toy.consumed) {
          this.pickNextBehavior();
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
          this.sim.soundFx.playPurr();
        } else {
          // Bat the yarn ball across the room!
          this.posture = 'sit';
          this.mood = 'swat';
          this.speed = 0;
          this.state = 'action';
          this.activeAction = 'sit';
          this.stateTimer = 0.7;
          this.setSpeech('BAP!');
          this.sim.world.batToy(toy, this.facing);
        }
        this._dirtyPose = true;
      });
    });
  }

  update(dt) {
    this.hunger = Math.min(1, this.hunger + dt * 0.012);
    this.energy = Math.max(0, this.energy - dt * 0.008);
    if (this.socialCooldown > 0) this.socialCooldown -= dt;
    if (this.spookCooldown > 0) this.spookCooldown -= dt;
    if (this.knockCooldown > 0) this.knockCooldown -= dt;
    if (this.flapCooldown > 0) this.flapCooldown -= dt;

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

    // Advance animation clock
    const clockSpeed = this.speed > 1.5 ? 9.5 : (this.speed > 0.1 ? 5.8 : 2.1);
    this.phase += dt * clockSpeed;

    // State updates
    if (this.state === 'walking') {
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
    } else if (this.state === 'action') {
      this._updateAction(dt);
    } else if (this.state === 'idle') {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) this.pickNextBehavior();
    }

    // Update GPU transform every frame (60 FPS)
    this._applyTransform();

    // Update cel-cartoon SVG pose at ~22 FPS (crisp Saturday-morning twos!)
    this._renderAccum += dt;
    if (this._dirtyPose || this._renderAccum >= 0.045) {
      this._renderAccum = 0;
      this._dirtyPose = false;
      this._renderSvgNow();
    }
  }

  _updateWalking(dt) {
    if (this.waypoints.length === 0) {
      this.speed = 0;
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
    if (Math.abs(dx) > 3) this.facing = dx >= 0 ? 1 : -1;

    if (dist <= this.moveSpeed * dt + 2) {
      this.x = wp.x;
      this.y = wp.y;
      this.waypoints.shift();
    } else {
      this.x += (dx / dist) * this.moveSpeed * dt;
      this.y += (dy / dist) * this.moveSpeed * dt;
    }
    this.scale = ROOM.depthScale(this.y) * this.profile.scale;

    // Occasional cartoon dust puffs when zooming!
    if (this.speedMode === 'run' && Math.random() < dt * 7) {
      this.sim.world.spawnParticles(this.x, this.y, 'dust', 1);
    }
  }

  _updateJumping(dt) {
    const j = this.jumpData;
    if (!j) return;
    j.t += dt / j.dur;
    const u = Math.min(1, j.t);
    const linearX = j.sx + (j.tx - j.sx) * u;
    const linearY = j.sy + (j.ty - j.sy) * u;
    const arcOffset = 4 * j.arcHeight * u * (1 - u);
    this.x = linearX;
    this.y = linearY - arcOffset;
    this.scale = j.sScale + (j.tScale - j.sScale) * u;
    // Tilt upward while rising, downward while landing!
    this.jumpTilt = -24 + u * 44;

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
      // Swipe the object right off the edge!
      this.subStep = 1;
      this.posture = 'sit';
      this.mood = 'swat';
      this.setSpeech('BAP!');
      this.setStatus('Knocked it right off!!');
      this.sim.world.knockProp(this.knockTargetId, this.facing);
      this.stateTimer = 1.0;
      this._dirtyPose = true;
    } else if (this.subStep === 1 && this.stateTimer <= 0) {
      // Innocent look down at the mess!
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
      // Pop outside into the garden!
      this.subStep = 1;
      this.visible = false;
      this.el.style.opacity = '0';
      this.stateTimer = rand(5.0, 8.5);
      this.setStatus('Exploring the garden outside');
    } else if (this.subStep === 1 && this.stateTimer <= 0) {
      // Pop back in through the swinging cat flap!
      this.subStep = 2;
      this.visible = true;
      this.el.style.opacity = '1';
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

  _updateAction(dt) {
    this.stateTimer -= dt;
    this._actionTick += dt;

    // Action-specific periodic charm & particles!
    if (this.activeAction === 'door_meow' && this._actionTick >= 1.9) {
      this._actionTick = 0;
      const lines = ['MEOW!', 'OPEN!', 'Hooman?!', 'MEOW!!'];
      this.setSpeech(lines[Math.floor(Math.random() * lines.length)]);
      this.sim.soundFx.playMeow(660 + Math.random() * 80);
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
    } else if (this.activeAction === 'eat' && this.id === 'rani' && this.stateTimer < 4.5 && this.speech === 'MEOW!') {
      this.setSpeech('nom');
    }

    if (this.stateTimer <= 0) {
      const wasLitter = this.activeAction === 'litter';
      this.setSpeech('');
      // Classic post-litter zoomies!
      if (wasLitter && (this.id === 'raja' || Math.random() < 0.45)) {
        this.startZoomies();
      } else {
        this.pickNextBehavior();
      }
    }
  }

  _applyTransform() {
    // Anchor SVG bottom-center paws (110, 166) directly at (this.x, this.y)!
    const w = 152 * this.scale;
    const h = w * (190 / 220);
    const left = this.x - w * 0.5;
    const top = this.y - h * (166 / 190);
    this.el.style.width = `${w.toFixed(1)}px`;
    this.el.style.height = `${h.toFixed(1)}px`;
    this.el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
    // Natural Y-depth sorting (elevated high perches sort cleanly above wall/furniture)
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
      speech: this.speech,
      jumpTilt: this.jumpTilt,
      width: '100%',
      height: '100%',
    });
  }
}

// Orchestrates all 3 cats + coordinated multi-cat personality scripts!
class CatHouseSimulation {
  constructor(stageEl, world, soundFx, onHudUpdate) {
    this.stageEl = stageEl;
    this.world = world;
    this.soundFx = soundFx;
    this.onHudUpdate = onHudUpdate;

    this.catsLayer = document.createElement('div');
    this.catsLayer.className = 'layer-cats';
    this.stageEl.appendChild(this.catsLayer);

    this.occupiedSpots = new Map();
    this.activeSocialScript = null;
    this.cats = {};

    // Spawn all three in signature starting spots so the homepage opens immediately full of charm!
    this.cats.rani = new CatActor('rani', this, 1118, 592);
    this.cats.raja = new CatActor('raja', this, 835, 686);
    this.cats.billie = new CatActor('billie', this, 280, 622);

    // Kick off lively opening actions right away!
    this.cats.rani.claimSpot('front_door_mat');
    this.cats.rani.facing = 1;
    this.cats.rani.startSpotAction(ROOM.SPOTS.front_door_mat, 'door_meow');

    this.cats.raja.stateTimer = 1.2;
    this.cats.raja.setStatus('Looking for mischief!');

    this.cats.billie.facing = 1;
    this.cats.billie.startSpotAction(ROOM.SPOTS.kitchen_floor, 'sit');
    this.cats.billie.stateTimer = 3.2;

    this._hudTimer = 0;
    this._lastMouse = { x: 0, y: 0, t: 0 };
    if (this.onHudUpdate) this.onHudUpdate(this.cats, this.world.getKnockedCount());
  }

  // Triggered when visitor clicks directly on a cat!
  handleCatClick(cat) {
    if (cat.inSocialScript) return;
    if (cat.id === 'raja') {
      // Skittish Raja has a 55% chance to spook-jump if clicked suddenly!
      if (cat.spookCooldown <= 0 && Math.random() < 0.55) {
        cat.triggerSpook(cat.x - 20);
      } else {
        cat.setSpeech('chirp!');
        cat.setStatus('Happy chirps!');
        this.soundFx.playPurr();
        this.world.spawnBurst(cat.x, cat.y - 95, '♥', '#ffd6e5');
      }
    } else if (cat.id === 'rani') {
      cat.setSpeech(Math.random() < 0.5 ? 'purr~' : 'MEOW!');
      cat.setStatus('Accepting royal pets');
      this.soundFx.playMeow(710);
      this.world.spawnBurst(cat.x, cat.y - 98, '👑', '#ffe57f');
    } else {
      // Billie: rare warm stoic affection!
      cat.mood = 'greet';
      cat.setSpeech('♥');
      cat.setStatus('Quietly purring');
      cat._dirtyPose = true;
      this.soundFx.playPurr();
    }
  }

  // Fast cursor swoosh near Raja triggers his skittish nature!
  handleMouseMove(stageX, stageY) {
    const now = performance.now();
    const dt = (now - this._lastMouse.t) / 1000;
    if (dt > 0.02 && dt < 0.25) {
      const speed = Math.hypot(stageX - this._lastMouse.x, stageY - this._lastMouse.y) / dt;
      const raja = this.cats.raja;
      if (speed > 1350 && raja.visible && !raja.inSocialScript && raja.spookCooldown <= 0 && raja.posture !== 'sleep') {
        const dist = Math.hypot(stageX - raja.x, stageY - (raja.y - 45));
        if (dist < 78) {
          raja.triggerSpook(stageX);
        }
      }
    }
    this._lastMouse = { x: stageX, y: stageY, t: now };
  }

  // SOCIAL SCRIPT 1: Raja trots over to resting Rani to play -> Rani ignores him -> Rani SWATS & shoos him away!
  tryStartRajaBothersRani() {
    const rani = this.cats.rani;
    const raja = this.cats.raja;
    // Trigger when Rani is relaxing on the floor or sofa/armchair
    if (!rani.visible || rani.inSocialScript || raja.inSocialScript) return false;
    if (rani.state === 'jumping' || rani.state === 'walking') return false;
    if (rani.currentSpot && ['fridge_top', 'kitchen_counter', 'sideboard_top', 'pc_desk', 'litter_tray'].includes(rani.currentSpot)) return false;

    const spotX = rani.x + (rani.x > 650 ? -96 : 96);
    const spotY = Math.max(615, Math.min(725, rani.y + 8));
    const meetPt = ROOM.clampToWalkableFloor(spotX, spotY);

    rani.inSocialScript = true;
    raja.inSocialScript = true;
    rani.socialCooldown = 26;
    raja.socialCooldown = 24;

    const script = {
      name: 'raja_bothers_rani',
      stage: 'approaching',
      timer: 0,
    };
    this.activeSocialScript = script;

    raja.ensureOnFloor(() => {
      raja.setStatus('Trotting over to bug Rani!');
      raja.walkToFloor(meetPt.x, meetPt.y, 'run', () => {
        script.stage = 'ignoring';
        script.timer = 2.4;
        raja.facing = rani.x >= raja.x ? 1 : -1;
        raja.posture = 'quadruped';
        raja.mood = 'playful';
        raja.speed = 0;
        raja.setSpeech('PLAY?');
        raja.setStatus('Trying to play with Rani!');

        // Rani pointedly ignores him at first!
        rani.mood = 'regal';
        rani.setSpeech('...');
        rani.setStatus('Ignoring Raja...');
        rani._dirtyPose = true;
      });
    });
    return true;
  }

  // SOCIAL SCRIPT 2: Old gruff Billie calmly strolls over to Rani, gives a quiet hello, then walks off to chill solo!
  tryStartBillieGreetsRani() {
    const rani = this.cats.rani;
    const billie = this.cats.billie;
    if (!rani.visible || rani.inSocialScript || billie.inSocialScript) return false;
    if (rani.state === 'jumping' || rani.state === 'walking') return false;
    if (rani.currentSpot && ['fridge_top', 'kitchen_counter', 'sideboard_top', 'pc_desk', 'litter_tray'].includes(rani.currentSpot)) return false;

    const spotX = rani.x + (rani.x > 650 ? -92 : 92);
    const spotY = Math.max(615, Math.min(725, rani.y + 6));
    const meetPt = ROOM.clampToWalkableFloor(spotX, spotY);

    rani.inSocialScript = true;
    billie.inSocialScript = true;
    rani.socialCooldown = 24;
    billie.socialCooldown = 30;

    const script = {
      name: 'billie_greets_rani',
      stage: 'approaching',
      timer: 0,
    };
    this.activeSocialScript = script;

    billie.ensureOnFloor(() => {
      billie.setStatus('Strolling over to say hi to Rani');
      billie.walkToFloor(meetPt.x, meetPt.y, 'walk', () => {
        script.stage = 'greeting';
        script.timer = 2.8;
        billie.facing = rani.x >= billie.x ? 1 : -1;
        billie.posture = 'sit';
        billie.mood = 'greet';
        billie.speed = 0;
        billie.setSpeech('♥');
        billie.setStatus('Giving Rani a quiet hello');

        rani.facing = billie.x >= rani.x ? 1 : -1;
        rani.mood = 'happy';
        rani.setSpeech('♥');
        rani.setStatus('Accepting Billie\'s hello');
        this.soundFx.playPurr();
        rani._dirtyPose = true;
      });
    });
    return true;
  }

  _updateSocialScript(dt) {
    const sc = this.activeSocialScript;
    if (!sc) return;

    if (sc.name === 'raja_bothers_rani') {
      const rani = this.cats.rani;
      const raja = this.cats.raja;
      if (sc.stage === 'ignoring') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          sc.stage = 'poking';
          sc.timer = 1.4;
          raja.posture = 'sit';
          raja.mood = 'swat';
          raja.setSpeech('boop!');
          raja.setStatus('Poking Rani playfully...');
          raja._dirtyPose = true;
        }
      } else if (sc.stage === 'poking') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          // Rani snaps and SWATS Raja away!
          sc.stage = 'swatting';
          sc.timer = 1.25;
          rani.facing = raja.x >= rani.x ? 1 : -1;
          rani.posture = 'sit';
          rani.mood = 'swat';
          rani.setSpeech('BAP!');
          rani.setStatus('Shooing Raja away!');
          this.soundFx.playBap();
          this.world.spawnBurst((rani.x + raja.x) / 2, Math.min(rani.y, raja.y) - 65, 'BAP!', '#ffdf4d');
          rani._dirtyPose = true;

          // Raja spook-jumps and prepares to bolt!
          raja.inSocialScript = false;
          raja.triggerSpook(rani.x);
        }
      } else if (sc.stage === 'swatting') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          rani.inSocialScript = false;
          rani.mood = 'regal';
          rani.setSpeech('hmph');
          rani.setStatus('Back to being Queen');
          rani.state = 'action';
          rani.activeAction = 'sit';
          rani.stateTimer = 2.5;
          rani._dirtyPose = true;
          this.activeSocialScript = null;
        }
      }
    } else if (sc.name === 'billie_greets_rani') {
      const rani = this.cats.rani;
      const billie = this.cats.billie;
      if (sc.stage === 'greeting') {
        sc.timer -= dt;
        if (sc.timer <= 0) {
          // Finish warmly — Billie heads off to chill solo!
          rani.inSocialScript = false;
          billie.inSocialScript = false;
          rani.setSpeech('');
          rani.mood = 'regal';
          rani.state = 'idle';
          rani.stateTimer = 2.0;

          billie.setSpeech('');
          const soloSpot = billie.isSpotFree('armchair') ? 'armchair' : 'kitchen_floor';
          billie.goToSpot(soloSpot, 'sit', 'walk');
          billie.setStatus('Heading off to chill solo');
          this.activeSocialScript = null;
        }
      }
    }
  }

  update(dt) {
    this._updateSocialScript(dt);
    for (const id of CAT_ORDER) {
      this.cats[id].update(dt);
    }

    this._hudTimer += dt;
    if (this._hudTimer >= 0.25 && this.onHudUpdate) {
      this._hudTimer = 0;
      this.onHudUpdate(this.cats, this.world.getKnockedCount());
    }
  }
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.CatHouseSimulation = CatHouseSimulation;
})(window);
