// Autonomous Human Character AI for KANDY (www.biddyboo.co.uk V1.5)
// Friendly pet dad & devoted butler to Queen Rani!
// Actions:
//   - Instant-interrupt Royal Door Service for Rani (Front KANDY Door & Kitchen Back Door, OUT and BACK IN!)
//   - Walking up & down the stairs (smooth diagonal climb with ceiling stairwell clip)
//   - Making coffee at the red kitchen coffee maker (steam + brew SFX)
//   - Washing up at the kitchen sink (soap bubbles + water splash SFX)
//   - Working sitting at the PC desk (animated typing + developer screen text + keyboard SFX)
//   - Sitting on the navy sofa watching TV (turns TV on + cozy coffee mug)
//   - Loving Rani ("She is my favourite! ♥"), playing ball with Milo & Raja, and petting Billie!

(function (global) {
const { CAT_PROFILES, renderKandySVG, ROOM } = global.BiddyBoo;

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

class KandyActor {
  constructor(sim, startX, startY) {
    this.id = 'kandy';
    this.profile = CAT_PROFILES.kandy;
    this.isHuman = true;
    this.sim = sim;

    this.x = startX;
    this.y = startY;
    this.facing = -1;
    this.scale = ROOM.depthScale(startY);

    // Smooth locomotion & subtle bounce
    this.currentVel = 0;
    this.moveSpeed = 128;

    // Visual rig state
    this.posture = 'stand';
    this.mood = 'happy';
    this.holding = 'coffee';
    this.cardStage = '';
    this.phase = 0.4;
    this.speech = '';
    this.visible = true;
    this.blink = 0;
    this.blinkTimer = rand(2.5, 5.5);

    // State machine: 'idle' | 'walking' | 'action' | 'stairs_up' | 'upstairs' | 'stairs_down' | 'door_service'
    this.state = 'action';
    this.activeAction = 'stand';
    this.statusText = 'Chilling with the gang!';
    this.stateTimer = 3.2;
    this._actionTick = 0;
    this.waypoints = [];
    this.onArrive = null;

    // Staircase interpolation
    this.stairProgress = 0; // 0 = bottom, 1 = top
    this.stairClipTop = 0;  // dynamic ceiling clip px when ascending/descending stairs

    // High-priority Rani Door Service queue ({ door: 'front'|'back', dir: 'out'|'in' })
    this.doorRequest = null;
    this.queuedDoorRequest = null;
    this.doorServiceStage = null;
    this.doorServiceTimer = 0;

    // Milo steaming poop cleanup & teddy-hump spray bottle tasks (V1.20 / V1.22)
    this.poopCleanupTask = null;
    this.sprayMiloTask = null;
    this.petTarget = null;
    this.visitorMgr = null;
    this.inSocialScript = false;
    this.drunkTimer = 0;
    this._drunkTick = 0;
    this._drunkPause = 0;

    this._renderAccum = 0;
    this._dirtyPose = true;

    // DOM element (lives in the same depth-sorted layer-cats so Kandy walks cleanly in front of / behind pets!)
    this.el = document.createElement('div');
    this.el.className = 'cat-actor cat-kandy kandy-actor';
    this.el.dataset.cat = 'kandy';
    this.el.title = 'Kandy — Click to say hi or see his holo card!';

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
      ? global.BiddyBoo.studioConfig.resolveSpeech('kandy', text)
      : text;
    if (this.speech !== resolved) {
      this.speech = resolved;
      this._dirtyPose = true;
    }
  }

  // Execute a user-created Custom Action for Kandy from the BiddyBoo Cartoon Studio! (V1.21)
  executeCustomAction(act) {
    if (!act) return;
    const sc = global.BiddyBoo.studioConfig;
    const sp = ROOM.KANDY_SPOTS[act.spotId] || ROOM.SPOTS[act.spotId] || { x: 840, y: 672, facing: -1, label: 'Living Room' };
    const clamped = ROOM.clampToWalkableFloor(sp.x, sp.y);
    this._cancelCurrentTask();
    this.setStatus(`Heading to ${sp.label || 'spot'} (${act.name})`);
    this.walkToFloor(clamped.x, clamped.y, 134, () => {
      this.facing = sp.facing || this.facing;
      this.state = 'action';
      this.activeAction = 'custom_' + act.id;
      this.posture = act.posture || 'stand';
      this.mood = act.mood || 'happy';
      this.holding = act.prop || '';
      this.stateTimer = Math.max(1.5, Number(act.duration) || 5.0);
      this._actionTick = 0;
      const lines = String(act.speech || '').split('|').map((s) => s.trim()).filter(Boolean);
      this.setSpeech(lines.length ? lines[Math.floor(Math.random() * lines.length)] : '');
      this.setStatus(act.status || act.name || 'Doing custom action!');
      if (act.sfx && sc) sc.playSfxById(act.sfx, this.sim.soundFx);
      if (act.particle && act.particle !== 'none') {
        this.sim.world.spawnParticles(this.x, this.y - 125, act.particle, 6);
      }
      if (act.burst) {
        this.sim.world.spawnBurst(this.x, this.y - 210, act.burst, '#ffe47a');
      }
      this._dirtyPose = true;
    });
  }

  // User clicked Kandy (or his top pill!)
  handleClick() {
    if (this.state === 'door_service' || this.state === 'hosting_visitor') return;
    if (this.state === 'poop_cleanup') {
      this.setSpeech('Hands full with a poo bag! 🛍️');
      this._dirtyPose = true;
      return;
    }
    if (this.state === 'spray_milo') {
      this.setSpeech('Spraying Milo off his teddy! 💦');
      this._dirtyPose = true;
      return;
    }
    if (this.state === 'kitchen_plot') {
      this.setSpeech('Shhh! What are those cats plotting?! 👀');
      this._dirtyPose = true;
      return;
    }
    if (this.state === 'drunk_wander') {
      this.setSpeech('Whoa... hic!! 🍺😵‍💫');
      this.sim.soundFx.playHiccup({ forced: true });
      this._dirtyPose = true;
      return;
    }
    if (this.state === 'upstairs') {
      // Call Kandy back downstairs!
      this.setStatus('Coming right down!');
      this._startStairsDown(() => this._showPortraitWave());
      return;
    }
    if (this.state === 'stairs_up' || this.state === 'stairs_down') return;
    this._showPortraitWave();
  }

  _showPortraitWave() {
    this._cancelCurrentTask();
    this.state = 'action';
    this.activeAction = 'greet';
    this.posture = 'stand';
    this.mood = 'laugh';
    this.holding = Math.random() < 0.65 ? 'card' : 'thumbsup';
    this.stateTimer = 3.2;
    const lines = [
      'Hey everyone! 👍',
      'Check this holo! ✨',
      "Rani's my favourite ♥",
      'PSA 10 pull! ✨',
    ];
    this.setSpeech(lines[Math.floor(Math.random() * lines.length)]);
    this.setStatus(this.holding === 'card' ? 'Showing off a holo card!' : 'Giving a friendly thumbs up!');
    this.sim.world.spawnBurst(this.x, this.y - 210, this.holding === 'card' ? '✨' : '👍', '#ffe57f');
    this._dirtyPose = true;
  }

  _cancelCurrentTask() {
    this.waypoints = [];
    this.onArrive = null;
    this.currentVel = 0;
    this.holding = '';
    this.cardStage = '';
    this.stairClipTop = 0;
    this._releasePetTarget();
    this.inSocialScript = false;
  }

  _releasePetTarget() {
    if (!this.petTarget) return;
    const pt = this.petTarget;
    this.petTarget = null;
    pt.inSocialScript = false;
    if (pt.state === 'being_petted') {
      pt.setSpeech('');
      pt.state = 'idle';
      pt.stateTimer = rand(0.9, 2.0);
    }
  }

  walkToFloor(tx, ty, speed = 132, onArrive = null) {
    const clamped = ROOM.clampToWalkableFloor(tx, ty);
    this.waypoints = ROOM.buildFloorPath(this.x, this.y, clamped.x, clamped.y);
    this.onArrive = onArrive;
    this.moveSpeed = speed;
    if (this.state !== 'hosting_visitor') {
      this.state = 'walking';
    }
    this.posture = 'walk';
    this.mood = 'happy';
    this.holding = '';
    this._dirtyPose = true;
  }

  // =========================================================================
  // PRIORITY #1: ROYAL DOOR SERVICE FOR QUEEN RANI (OUT OR BACK IN!)
  // Immediately interrupts WHATEVER Kandy is doing — while safely queueing if
  // Hope is mid-doorway ('ringing' / 'entering' / 'leaving') so nobody deadlocks!
  // =========================================================================
  requestDoorService(door, dir) {
    // Don't duplicate an identical in-progress or queued request
    if (this.doorRequest && this.doorRequest.door === door && this.doorRequest.dir === dir) return;
    if (this.queuedDoorRequest && this.queuedDoorRequest.door === door && this.queuedDoorRequest.dir === dir) return;

    // If Kandy is already mid-door-service for Rani OR actively using the front doorway for a visitor,
    // queue Rani's request cleanly so it runs the instant the doorway is clear!
    if (this.state === 'door_service' || (this.visitorMgr && this.visitorMgr.isUsingFrontDoor())) {
      this.queuedDoorRequest = { door, dir };
      return;
    }

    this.doorRequest = { door, dir };
    const doorLabel = door === 'back' ? 'Kitchen Back Door' : 'KANDY Front Door';

    // If Kandy is upstairs or climbing up, IMMEDIATELY turn around and hurry downstairs!
    if (this.state === 'upstairs' || this.state === 'stairs_up') {
      this.setSpeech('Coming, Rani!');
      this.setStatus(`Hurrying downstairs for Rani!`);
      this._startStairsDown(() => this._executeDoorService());
      return;
    }
    if (this.state === 'stairs_down') {
      // Already coming down — chain straight to the door as soon as feet hit the living room!
      this.setSpeech('Coming, Rani!');
      this.setStatus(`Hurrying to ${doorLabel} for Rani!`);
      this.onArrive = () => this._executeDoorService();
      return;
    }

    // Interrupt coffee, washing up, PC work, TV watching, walking, petting, kitchen plot watch, or settled visitor play immediately!
    const wasHosting = this.state === 'hosting_visitor' ? this.visitorMgr : null;
    if (this.state === 'kitchen_plot') {
      this.sim.abortCatKitchenPlotCleanly?.();
    }
    this._cancelCurrentTask();
    if (wasHosting) {
      this.visitorMgr = wasHosting;
      wasHosting.onKandyTemporarilyInterrupted();
    }
    this._executeDoorService();
  }

  // =========================================================================
  // CATS' KITCHEN CONSPIRACY: KANDY STANDS BY COFFEE TABLE WONDERING! (V1.24)
  // =========================================================================
  startKitchenPlotWatch(onAtTable = null) {
    this._cancelCurrentTask();
    this.state = 'kitchen_plot';
    this.inSocialScript = true;
    this.holding = '';
    this.setStatus('Wondering what the cats are plotting in the kitchen! 👀');

    const spot = ROOM.clampToWalkableFloor(868, 684);
    const goToTable = () => {
      this.state = 'kitchen_plot';
      this.inSocialScript = true;
      this.waypoints = ROOM.buildFloorPath(this.x, this.y, spot.x, spot.y);
      this.moveSpeed = 148;
      this.posture = 'walk';
      this.mood = 'happy';
      this.holding = '';
      this.onArrive = () => {
        if (this.state !== 'kitchen_plot') return;
        this.facing = -1;
        this.posture = 'stand';
        this.mood = 'happy';
        this.holding = '';
        this.currentVel = 0;
        this.setSpeech('Wait... what are those three plotting?! 👀🤔');
        this.setStatus('By the coffee table wondering what the cats are plotting! 👀');
        this._dirtyPose = true;
        if (onAtTable) onAtTable();
      };
      this._dirtyPose = true;
    };

    if (this.state === 'upstairs' || this.state === 'stairs_up') {
      this._startStairsDown(goToTable);
    } else if (this.state === 'stairs_down') {
      this.onArrive = goToTable;
    } else {
      goToTable();
    }
  }

  endKitchenPlotWatch() {
    if (this.state !== 'kitchen_plot') return;
    this.waypoints = [];
    this.onArrive = null;
    this.currentVel = 0;
    this.inSocialScript = false;
    this.holding = '';
    this.posture = 'stand';
    this.mood = 'happy';
    this.state = 'idle';
    this.stateTimer = rand(1.1, 2.0);
    this.setSpeech('');
    this.setStatus('Chilling in the living room');
    this._dirtyPose = true;
  }

  flushQueuedDoorRequest() {
    if (!this.queuedDoorRequest) return false;
    if (this.state === 'door_service' || (this.visitorMgr && this.visitorMgr.isUsingFrontDoor())) return false;
    const next = this.queuedDoorRequest;
    this.queuedDoorRequest = null;
    this.requestDoorService(next.door, next.dir);
    return true;
  }

  // =========================================================================
  // HOSTING A VISITOR (e.g. Hope arriving at the KANDY Front Door!)
  // =========================================================================
  startVisitorHost(mgr, onAtDoor) {
    this.visitorMgr = mgr;
    const goAnswer = () => {
      this._cancelCurrentTask();
      this.visitorMgr = mgr;
      this.state = 'hosting_visitor';
      this.inSocialScript = true;
      this.setSpeech('Ooh, the doorbell! 🔔');
      this.setStatus('Answering the front doorbell!');
      const sp = ROOM.KANDY_SPOTS.front_door_service;
      this.walkToFloor(sp.x, sp.y, 175, () => {
        if (this.state !== 'hosting_visitor') return;
        this.state = 'hosting_visitor';
        if (onAtDoor) onAtDoor();
      });
      this.state = 'hosting_visitor';
    };

    if (this.state === 'upstairs' || this.state === 'stairs_up') {
      this.setSpeech('Coming down! 🔔');
      this._startStairsDown(goAnswer);
    } else if (this.state === 'stairs_down') {
      this.onArrive = goAnswer;
    } else {
      goAnswer();
    }
  }

  resumeVisitorHost(mgr) {
    this.visitorMgr = mgr;
    this.state = 'hosting_visitor';
    this.inSocialScript = true;
  }

  endVisitorHost() {
    this.visitorMgr = null;
    this.inSocialScript = false;
    this.holding = '';
    this.cardStage = '';
    this.setSpeech('');
    this.state = 'idle';
    this.posture = 'stand';
    this.stateTimer = rand(0.9, 1.8);
    this._dirtyPose = true;
  }

  // =========================================================================
  // KANDY'S 30-SECOND DRUNK WANDERING AFTER GAVIN CRAWLS HOME!
  // =========================================================================
  startDrunkWander(duration = 30.0) {
    this._cancelCurrentTask();
    this.visitorMgr = null;
    this.drunkTimer = duration;
    this._drunkTick = 0;
    this._drunkPause = 0;
    this.state = 'drunk_wander';
    this.posture = 'drunk_wander';
    this.mood = 'laugh';
    this.setSpeech("Whoa... room's spinning! 😵‍💫");
    this.setStatus('Wandering around drunk! 🍺');
    this.sim.soundFx.playHiccup({ forced: true });
    this._pickDrunkWaypoint();
    this._dirtyPose = true;
  }

  _pickDrunkWaypoint() {
    const tx = rand(260, 1080);
    const ty = rand(618, 725);
    const clamped = ROOM.clampToWalkableFloor(tx, ty);
    this.waypoints = ROOM.buildFloorPath(this.x, this.y, clamped.x, clamped.y);
    this.moveSpeed = 68; // slow tipsy staggering wobble!
    this.posture = 'drunk_wander';
    this._dirtyPose = true;
  }

  _updateDrunkWander(dt) {
    this.drunkTimer -= dt;
    this._drunkTick += dt;

    if (this._drunkTick >= 4.2) {
      this._drunkTick = 0;
      const lines = [
        'hic! Great night, Gav! 🍺',
        "Whoa... floor's moving! 😵‍💫",
        'Totally walking straight... *hic*',
        'Shhh... Rani, stop spinning! 👑',
        'Need a giant coffee... ☕',
      ];
      this.setSpeech(lines[Math.floor(Math.random() * lines.length)]);
      this.sim.soundFx.playHiccup();
    }

    if (this.drunkTimer <= 0) {
      this.drunkTimer = 0;
      this.waypoints = [];
      this.onArrive = null;
      this.currentVel = 0;
      this.state = 'action';
      this.activeAction = 'stand';
      this.posture = 'stand';
      this.mood = 'happy';
      this.stateTimer = 2.6;
      this.setSpeech('Phew!! Back to normal! ☕');
      this.setStatus('Back to normal!');
      this._dirtyPose = true;
      return;
    }

    if (this.waypoints.length === 0) {
      this._drunkPause -= dt;
      if (this._drunkPause <= 0) {
        this._drunkPause = rand(0.5, 1.1);
        this._pickDrunkWaypoint();
      }
      return;
    }

    const wp = this.waypoints[0];
    const dx = wp.x - this.x;
    const dy = wp.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (Math.abs(dx) > 4) this.facing = dx >= 0 ? 1 : -1;
    const step = this.moveSpeed * dt;
    if (dist <= step + 2) {
      this.x = wp.x;
      this.y = wp.y;
      this.waypoints.shift();
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }
    this.scale = ROOM.depthScale(this.y);
  }

  _executeDoorService() {
    const req = this.doorRequest;
    if (!req) return;
    const { door, dir } = req;
    const spot = door === 'back' ? ROOM.KANDY_SPOTS.back_door_service : ROOM.KANDY_SPOTS.front_door_service;
    const doorLabel = door === 'back' ? 'Kitchen Back Door' : 'KANDY Front Door';

    this.state = 'door_service';
    this.doorServiceStage = 'walking_to_door';
    this.inSocialScript = true;

    const rushLine = dir === 'out'
      ? (Math.random() < 0.5 ? 'Coming, Rani! 👑' : 'On my way, Your Majesty!')
      : (Math.random() < 0.5 ? 'Back already, Rani?!' : 'Coming, princess! 👑');
    this.setSpeech(rushLine);
    this.setStatus(`Stopping everything for Rani (${doorLabel})!`);

    // Walk briskly to the exact door!
    const clamped = ROOM.clampToWalkableFloor(spot.x, spot.y);
    this.waypoints = ROOM.buildFloorPath(this.x, this.y, clamped.x, clamped.y);
    this.moveSpeed = 190; // brisk eager pet-dad hurry!
    this.posture = 'walk';
    this.mood = 'excited';
    this.holding = '';
    this._dirtyPose = true;

    this.onArrive = () => {
      this.facing = spot.facing;
      this.posture = 'open_door';
      this.mood = 'fond';
      this.currentVel = 0;
      this.doorServiceStage = 'opening';
      this.doorServiceTimer = 1.95;

      // Swing the cartoon door open + latch SFX!
      this.sim.world.setDoorOpen(door, true);
      this.sim.soundFx.playDoorOpen({ forced: true });

      if (dir === 'out') {
        const res = this.sim.onKandyOpenedDoorForRani(door, 'out');
        if (res === 'weather_turnback') {
          const isSnow = global.BiddyBoo.atmosphere?.getState().weather === 'snow';
          this.doorRequest.weatherTurnback = true;
          this.mood = 'laugh';
          this.doorServiceTimer = 1.85;
          this.setSpeech(isSnow ? 'Too snowy for Her Majesty! 😂❄️' : 'Haha classic Rani! Too wet! 😂🌧️');
          this.setStatus(isSnow ? 'Laughing as Rani refuses the snow!' : 'Laughing as Rani refuses the rain!');
        } else {
          this.setSpeech('After you, my favourite! 👑');
          this.setStatus(`Opening ${doorLabel} for Rani!`);
        }
      } else {
        this.setSpeech('Welcome back, my favourite ♥');
        this.setStatus(`Letting Rani back in!`);
        this.sim.onKandyOpenedDoorForRani(door, 'in');
      }
      this._dirtyPose = true;
    };
  }

  _updateDoorService(dt) {
    if (this.doorServiceStage === 'walking_to_door') {
      this._stepWalkWaypoints(dt);
      return;
    }

    this.doorServiceTimer -= dt;
    if (this.doorServiceStage === 'opening' && this.doorServiceTimer <= 0) {
      // Door has stayed open long enough for Rani to strut out or back in — close it gently!
      const req = this.doorRequest;
      if (req) {
        this.sim.world.setDoorOpen(req.door, false);
        this.sim.soundFx.playDoorClose({ forced: true });
      }
      this.doorServiceStage = 'closing';
      this.doorServiceTimer = 1.3;
      this.posture = 'stand';
      this.mood = 'fond';
      this.setSpeech(req?.weatherTurnback
        ? 'Staying warm indoors, princess! ♥'
        : (req?.dir === 'out' ? "Don't go far, Rani!" : "Rani's my favourite ♥"));
      this.setStatus('Closed the door for Rani');
      this._dirtyPose = true;
    } else if (this.doorServiceStage === 'closing' && this.doorServiceTimer <= 0) {
      this.doorRequest = null;
      this.doorServiceStage = null;
      this.inSocialScript = false;
      this.setSpeech('');
      // 1. If another Rani door request queued up, serve it immediately!
      if (this.queuedDoorRequest) {
        const next = this.queuedDoorRequest;
        this.queuedDoorRequest = null;
        this.state = 'idle';
        this.requestDoorService(next.door, next.dir);
        return;
      }
      // 2. If a visitor visit is active, smoothly rejoin Hope!
      if (this.visitorMgr && this.visitorMgr.phase !== 'idle') {
        this.visitorMgr.onKandyReturnedFromRani();
        return;
      }
      // 3. If Kandy still has drunk wandering time left after serving Rani, resume wobbling!
      if (this.drunkTimer > 0) {
        this.state = 'drunk_wander';
        this.posture = 'drunk_wander';
        this.setStatus('Still wandering around drunk! 🍺');
        this._pickDrunkWaypoint();
        return;
      }
      // 4. If a visitor doorbell was waiting for Rani to finish, ring it right away!
      if (this.visitorMgr && this.visitorMgr.hasPendingDoorbell && this.visitorMgr.hasPendingDoorbell()) {
        this.state = 'idle';
        this.visitorMgr.triggerPendingDoorbell();
        return;
      }
      // 5. If Kandy was mid-cleanup of Milo's poop or spraying Milo off teddy when Rani called, resume right away!
      if (this.poopCleanupTask) {
        this.state = 'idle';
        this._resumePoopCleanup();
        return;
      }
      if (this.sprayMiloTask) {
        this.state = 'idle';
        this._resumeSprayMilo();
        return;
      }
      this.state = 'idle';
      this.stateTimer = rand(0.9, 1.8);
    }
  }

  // =========================================================================
  // MILO POOP CLEANUP: FOLLOW MILO -> BAG IN GREEN POO BAG -> DROP IN KITCHEN BIN! (V1.20)
  // =========================================================================
  startPoopCleanup(poopX, poopY, onBagged = null, onDone = null, miloX = null, directToPoop = false) {
    const downstairsReady = this.visible
      && this.state !== 'upstairs'
      && this.state !== 'stairs_up'
      && this.state !== 'stairs_down'
      && this.state !== 'door_service'
      && this.state !== 'hosting_visitor'
      && this.state !== 'drunk_wander';

    const skipReact = Boolean(directToPoop) || !downstairsReady;
    this.poopCleanupTask = {
      stage: skipReact ? 'to_poop' : 'react_yelp',
      poopX,
      poopY,
      miloX,
      timer: skipReact ? 0 : 1.15,
      dropped: false,
      onBagged,
      onDone,
    };

    // If Rani currently owns the door, wait cleanly until door_service finishes — then auto-resume!
    if (this.state === 'door_service' || this.state === 'hosting_visitor' || this.state === 'drunk_wander') {
      return;
    }

    if (this.state === 'upstairs' || this.state === 'stairs_up') {
      this.setSpeech('Coming down, Milo! 😅');
      this.setStatus('Hurrying downstairs for Milo!');
      this._startStairsDown(() => this._resumePoopCleanup());
      return;
    }
    if (this.state === 'stairs_down') {
      this.onArrive = () => this._resumePoopCleanup();
      return;
    }

    this._resumePoopCleanup();
  }

  cancelPoopCleanup() {
    this.poopCleanupTask = null;
    if (this.state === 'poop_cleanup') {
      this.waypoints = [];
      this.onArrive = null;
      this.holding = '';
      this.setSpeech('');
      this.state = 'idle';
      this.posture = 'stand';
      this.stateTimer = 0.8;
      this.sim.world.setBinOpen(false);
      this._dirtyPose = true;
    }
  }

  _resumePoopCleanup() {
    const task = this.poopCleanupTask;
    if (!task) return;
    if (this.state === 'door_service' || this.state === 'hosting_visitor') return;

    this._cancelCurrentTask();
    this.state = 'poop_cleanup';
    this.inSocialScript = true;

    if (task.stage === 'react_yelp') {
      if (task.miloX !== null && task.miloX !== undefined) {
        this.facing = task.miloX >= this.x ? 1 : -1;
      }
      this.posture = 'stand';
      this.mood = 'laugh';
      this.holding = '';
      this.setSpeech('Oh no Milo!! Lead the way! 😅💩');
      this.setStatus('Listening to Milo yelp about his poop! 💩');
      this._dirtyPose = true;
    } else if (task.stage === 'to_poop' || task.stage === 'bagging') {
      task.stage = 'to_poop';
      this.setSpeech('Show me where, Milo! 😅💩');
      this.setStatus("Following Milo to his accident! 💩");
      const approachX = task.poopX + (task.poopX > 820 ? -46 : 46);
      const clamped = ROOM.clampToWalkableFloor(approachX, task.poopY + 2);
      this.waypoints = ROOM.buildFloorPath(this.x, this.y, clamped.x, clamped.y);
      this.moveSpeed = 140;
      this.posture = 'walk';
      this.mood = 'laugh';
      this.holding = '';
      this.onArrive = () => {
        if (!this.poopCleanupTask || this.state !== 'poop_cleanup') return;
        task.stage = 'bagging';
        task.timer = 2.05;
        this.facing = task.poopX >= this.x ? 1 : -1;
        this.posture = 'bag_poop';
        this.mood = 'laugh';
        this.holding = 'poo_bag';
        this.setSpeech('Got the poo bag... 🤢🛍️');
        this.setStatus("Scooping Milo's poop into a bag! 🛍️");
        if (this.sim.soundFx.playBagRustle) this.sim.soundFx.playBagRustle({ forced: true });
        this._dirtyPose = true;
      };
      this._dirtyPose = true;
    } else if (task.stage === 'to_bin' || task.stage === 'binning') {
      task.stage = 'to_bin';
      const binSp = ROOM.KANDY_SPOTS.kitchen_bin;
      this.setSpeech('Off to the kitchen bin! 🗑️');
      this.setStatus('Carrying poo bag to kitchen bin! 🗑️');
      this.waypoints = ROOM.buildFloorPath(this.x, this.y, binSp.x, binSp.y);
      this.moveSpeed = 148;
      this.posture = 'walk';
      this.mood = 'happy';
      this.holding = 'poo_bag';
      this.onArrive = () => {
        if (!this.poopCleanupTask || this.state !== 'poop_cleanup') return;
        task.stage = 'binning';
        task.timer = 1.6;
        task.dropped = false;
        this.facing = binSp.facing;
        this.posture = 'drop_in_bin';
        this.mood = 'happy';
        this.holding = 'poo_bag';
        this.setSpeech('Into the bin! 🗑️');
        this.setStatus('Putting poo bag in kitchen bin! 🗑️');
        this.sim.world.setBinOpen(true);
        if (this.sim.soundFx.playBinClunk) this.sim.soundFx.playBinClunk({ forced: true });
        this._dirtyPose = true;
      };
      this._dirtyPose = true;
    }
  }

  _updatePoopCleanup(dt) {
    const task = this.poopCleanupTask;
    if (!task) {
      this.state = 'idle';
      this.stateTimer = 0.6;
      return;
    }

    if (task.stage === 'to_poop' || task.stage === 'to_bin') {
      this._stepWalkWaypoints(dt);
      return;
    }

    task.timer -= dt;
    if (task.stage === 'react_yelp' && task.timer <= 0) {
      task.stage = 'to_poop';
      this._resumePoopCleanup();
    } else if (task.stage === 'bagging' && task.timer <= 0) {
      // Scooped cleanly into green poo bag — remove poop from floor & head to kitchen pedal bin!
      this.sim.world.clearMiloPoop();
      this.sim.world.spawnBurst(task.poopX, task.poopY - 28, 'BAGGED! 🛍️', '#c4f5c7');
      if (this.sim.soundFx.playBagRustle) this.sim.soundFx.playBagRustle({ forced: true });
      if (task.onBagged) {
        const cb = task.onBagged;
        task.onBagged = null;
        cb();
      }
      task.stage = 'to_bin';
      this._resumePoopCleanup();
    } else if (task.stage === 'binning') {
      if (!task.dropped && task.timer <= 0.85) {
        task.dropped = true;
        this.holding = '';
        this.sim.world.spawnBurst(48, 558, 'CLEAN! ✨', '#c4f5c7');
        this.sim.world.spawnParticles(44, 600, 'confetti', 6);
        this.setSpeech('All sorted! Good boy, Milo! 😂✨');
        this._dirtyPose = true;
      }
      if (task.timer <= 0) {
        this.sim.world.setBinOpen(false);
        if (this.sim.soundFx.playBinClunk) this.sim.soundFx.playBinClunk();
        const doneCb = task.onDone;
        this.poopCleanupTask = null;
        this.inSocialScript = false;
        this.holding = '';
        this.posture = 'stand';
        this.mood = 'happy';
        this.state = 'action';
        this.activeAction = 'stand';
        this.stateTimer = 1.6;
        this.setStatus('Binned the poo bag cleanly! ✨');
        this._dirtyPose = true;
        if (doneCb) doneCb();
      }
    }
  }

  // =========================================================================
  // WATER SPRAY BOTTLE INTERVENTION WHEN MILO HUMPS HIS BROWN TEDDY! (V1.22)
  // =========================================================================
  startSprayMilo(miloX, miloY, onSprayed = null, onDone = null) {
    this.sprayMiloTask = {
      stage: 'to_milo',
      miloX,
      miloY,
      timer: 0,
      squirted: false,
      onSprayed,
      onDone,
    };

    if (this.state === 'door_service' || this.state === 'hosting_visitor' || this.state === 'drunk_wander' || this.state === 'poop_cleanup') {
      return;
    }

    if (this.state === 'upstairs' || this.state === 'stairs_up') {
      this.setSpeech('Coming down with the spray bottle! 💦');
      this.setStatus('Hurrying downstairs to stop Milo!');
      this._startStairsDown(() => this._resumeSprayMilo());
      return;
    }
    if (this.state === 'stairs_down') {
      this.onArrive = () => this._resumeSprayMilo();
      return;
    }

    this._resumeSprayMilo();
  }

  cancelSprayMilo() {
    this.sprayMiloTask = null;
    if (this.state === 'spray_milo') {
      this.waypoints = [];
      this.onArrive = null;
      this.holding = '';
      this.setSpeech('');
      this.state = 'idle';
      this.posture = 'stand';
      this.stateTimer = 0.8;
      this._dirtyPose = true;
    }
  }

  _resumeSprayMilo() {
    const task = this.sprayMiloTask;
    if (!task) return;
    if (this.state === 'door_service' || this.state === 'hosting_visitor') return;

    this._cancelCurrentTask();
    this.state = 'spray_milo';
    this.inSocialScript = true;

    const side = task.miloX > 820 ? -114 : 114;
    const clamped = ROOM.clampToWalkableFloor(task.miloX + side, Math.max(660, task.miloY - 2));
    this.setSpeech('MILO!! NOT THE TEDDY!! 💦😂');
    this.setStatus('Walking over with water spray bottle! 💦');
    this.waypoints = ROOM.buildFloorPath(this.x, this.y, clamped.x, clamped.y);
    this.moveSpeed = 162;
    this.posture = 'walk';
    this.mood = 'laugh';
    this.holding = 'spray_bottle';
    this.onArrive = () => {
      if (!this.sprayMiloTask || this.state !== 'spray_milo') return;
      task.stage = 'spraying';
      task.timer = 2.05;
      task.squirted = false;
      this.facing = task.miloX >= this.x ? 1 : -1;
      this.posture = 'spray_milo';
      this.mood = 'laugh';
      this.holding = 'spray_bottle';
      this.setSpeech('PSST!! Off the teddy, Milo!! 😂💦');
      this.setStatus('Spraying Milo with the water bottle! 💦');
      if (this.sim.soundFx.playWaterSpray) this.sim.soundFx.playWaterSpray({ forced: true });
      this.sim.world.spawnParticles(task.miloX, task.miloY - 46, 'drop', 8);
      this.sim.world.spawnBurst((this.x + task.miloX) * 0.5, task.miloY - 122, 'PSST!! 💦', '#b8f0ff');
      this._dirtyPose = true;
    };
    this._dirtyPose = true;
  }

  _updateSprayMilo(dt) {
    const task = this.sprayMiloTask;
    if (!task) {
      this.state = 'idle';
      this.stateTimer = 0.6;
      return;
    }

    if (task.stage === 'to_milo') {
      this._stepWalkWaypoints(dt);
      return;
    }

    task.timer -= dt;
    if (!task.squirted && task.timer <= 1.25) {
      task.squirted = true;
      this.sim.world.spawnParticles(task.miloX, task.miloY - 42, 'drop', 6);
      if (task.onSprayed) {
        const cb = task.onSprayed;
        task.onSprayed = null;
        cb();
      }
    }
    if (task.timer <= 0) {
      const doneCb = task.onDone;
      this.sprayMiloTask = null;
      this.inSocialScript = false;
      this.holding = '';
      this.posture = 'stand';
      this.mood = 'laugh';
      this.state = 'action';
      this.activeAction = 'stand';
      this.stateTimer = 1.6;
      this.setSpeech('Poor teddy bear! 😂🧸');
      this.setStatus('Rescued Milo’s teddy bear! 😂');
      this._dirtyPose = true;
      if (doneCb) doneCb();
    }
  }

  // =========================================================================
  // GOING UP AND DOWN THE STAIRS (Smooth diagonal climb + ceiling stairwell clip!)
  // =========================================================================
  startGoUpstairs() {
    const sp = ROOM.STAIRS_PATH;
    this.setStatus('Heading to the stairs');
    this.walkToFloor(sp.approachX, sp.approachY, 130, () => {
      this.state = 'stairs_up';
      this.posture = 'climb_stairs';
      this.facing = -1; // climbing up-left along the white banister!
      this.stairProgress = 0;
      this.setSpeech('Popping upstairs!');
      this.setStatus('Going up the stairs');
      this._dirtyPose = true;
    });
  }

  _startStairsDown(afterDownCb = null) {
    this.visible = true;
    this.el.style.opacity = '1';
    this.state = 'stairs_down';
    this.posture = 'climb_stairs';
    this.facing = 1; // walking down-right!
    this.stairProgress = Math.min(1, this.stairProgress || 1);
    this.onArrive = afterDownCb;
    this.setStatus('Coming down the stairs');
    this._dirtyPose = true;
  }

  _updateStairs(dt) {
    const sp = ROOM.STAIRS_PATH;
    const speed = this.doorRequest ? 0.56 : 0.34; // faster when rushing down for Rani!
    if (this.state === 'stairs_up') {
      this.stairProgress = Math.min(1, this.stairProgress + dt * speed);
      this.x = sp.bottomX + (sp.topX - sp.bottomX) * this.stairProgress;
      this.y = sp.bottomY + (sp.topY - sp.bottomY) * this.stairProgress;
      this.scale = 0.85 - this.stairProgress * 0.14;
      if (this.stairProgress > 0.35) this.setSpeech('');
      if (this.stairProgress >= 1) {
        this.visible = false;
        this.el.style.opacity = '0';
        this.state = 'upstairs';
        this.stateTimer = rand(4.5, 7.5);
        this.setStatus('Upstairs for a moment');
        // If Rani requested a door right as he reached the top, come straight back down!
        if (this.doorRequest) {
          this._startStairsDown(() => this._executeDoorService());
        }
      }
    } else if (this.state === 'stairs_down') {
      this.stairProgress = Math.max(0, this.stairProgress - dt * speed);
      this.x = sp.bottomX + (sp.topX - sp.bottomX) * this.stairProgress;
      this.y = sp.bottomY + (sp.topY - sp.bottomY) * this.stairProgress;
      this.scale = 0.85 - this.stairProgress * 0.14;
      if (this.stairProgress <= 0) {
        this.stairClipTop = 0;
        this.x = sp.approachX;
        this.y = sp.approachY;
        this.scale = ROOM.depthScale(this.y);
        const cb = this.onArrive;
        this.onArrive = null;
        if (cb) cb();
        else if (this.doorRequest) this._executeDoorService();
        else {
          this.state = 'idle';
          this.posture = 'stand';
          this.stateTimer = 0.7;
          this.setStatus('Back downstairs!');
        }
      }
    }
  }

  // =========================================================================
  // KANDY'S AUTONOMOUS DAILY ACTIVITIES & LOVING PET INTERACTIONS
  // =========================================================================
  // Click-to-clean or automatic follow-up helper if Milo's steaming poop is still waiting on the floor! (V1.23)
  cleanUpActivePoopNow() {
    const p = this.sim.world.activePoop;
    if (!p || this.poopCleanupTask) return false;
    if (this.state === 'door_service' || this.state === 'hosting_visitor' || this.state === 'drunk_wander') return false;
    this.startPoopCleanup(p.x, p.y, null, null, null, true);
    return true;
  }

  pickNextBehavior() {
    if (this.doorRequest) {
      this._executeDoorService();
      return;
    }

    // Poop stays on the floor until Kandy bags it into a green poo bag & drops it in the kitchen pedal bin! (V1.23)
    if (this.sim.world.hasActivePoop?.() && !this.poopCleanupTask) {
      const p = this.sim.world.activePoop;
      this.startPoopCleanup(p.x, p.y, null, null, null, true);
      return;
    }

    const sc = global.BiddyBoo.studioConfig;
    const wOf = (id, defW) => (sc ? sc.getActionWeight(id, defW) : defW);
    const choices = [];

    // 1. Make coffee in the kitchen!
    const wCoffee = wOf('kandy_coffee', 16);
    if (wCoffee > 0) choices.push({
      w: wCoffee,
      fn: () => {
        const sp = ROOM.KANDY_SPOTS.kitchen_coffee;
        this.setStatus('Heading to make coffee');
        this.walkToFloor(sp.x, sp.y, 132, () => {
          this.facing = sp.facing;
          this.state = 'action';
          this.activeAction = 'coffee';
          this.posture = 'coffee';
          this.mood = 'happy';
          this.stateTimer = sc ? sc.getActionDuration('kandy_coffee', rand(4.8, 6.8)) : rand(4.8, 6.8);
          this._actionTick = 0;
          this.setSpeech('Time for coffee! ☕');
          this.setStatus(sc ? sc.getActionStatus('kandy_coffee', 'Making coffee in kitchen') : 'Making coffee in kitchen');
          this.sim.soundFx.playCoffeeBrew();
          this.sim.world.spawnParticles(306, 396, 'steam', 4);
          this._dirtyPose = true;
        });
      },
    });

    // 2. Wash up at the kitchen sink (stands snug right beside the sink basin & tap!)
    const wWash = wOf('kandy_wash', 15);
    if (wWash > 0) choices.push({
      w: wWash,
      fn: () => {
        const sp = ROOM.KANDY_SPOTS.kitchen_sink;
        this.setStatus('Heading to wash up');
        this.walkToFloor(sp.x, sp.y, 128, () => {
          this.facing = sp.facing;
          this.state = 'action';
          this.activeAction = 'wash_dishes';
          this.posture = 'wash_dishes';
          this.mood = 'happy';
          this.stateTimer = sc ? sc.getActionDuration('kandy_wash', rand(4.8, 6.8)) : rand(4.8, 6.8);
          this._actionTick = 0;
          this.setSpeech('Washing up! 🫧');
          this.setStatus(sc ? sc.getActionStatus('kandy_wash', 'Washing up at the sink') : 'Washing up at the sink');
          this.sim.soundFx.playWaterSplash();
          this.sim.world.spawnParticles(246, 436, 'bubble', 5);
          this._dirtyPose = true;
        });
      },
    });

    // 3. Work sitting at the PC!
    const wPc = wOf('kandy_pc', 16);
    if (wPc > 0) choices.push({
      w: wPc,
      fn: () => {
        const sp = ROOM.KANDY_SPOTS.pc_work;
        this.setStatus('Heading to work at PC');
        this.walkToFloor(sp.x, sp.y, 130, () => {
          // If Queen Rani is napping on the PC desk, smile fondly & admire her instead!
          const rani = this.sim.cats.rani;
          if (rani.visible && (rani.currentSpot === 'pc_desk' || rani.currentSpot === 'office_chair')) {
            this.facing = 1;
            this.state = 'action';
            this.activeAction = 'pet_rani_desk';
            this.posture = 'stand';
            this.mood = 'fond';
            this.holding = 'thumbsup';
            this.stateTimer = 4.2;
            this.setSpeech("Rani's my favourite ♥");
            this.setStatus('Letting Rani rule the PC desk!');
            this.sim.world.spawnParticles(rani.x, rani.y - 46, 'heart', 3);
            this.sim.soundFx.playPurr('rani');
            this._dirtyPose = true;
            return;
          }
          this.facing = sp.facing;
          this.state = 'action';
          this.activeAction = 'sit_pc';
          this.posture = 'sit_pc';
          this.mood = 'focus';
          this.stateTimer = sc ? sc.getActionDuration('kandy_pc', rand(5.5, 8.2)) : rand(5.5, 8.2);
          this._actionTick = 0;
          this.setSpeech('Coding BiddyBoo!');
          this.setStatus(sc ? sc.getActionStatus('kandy_pc', 'Working at the PC') : 'Working at the PC');
          this.sim.world.triggerKandyTyping();
          this.sim.soundFx.playKeyClick();
          this._dirtyPose = true;
        });
      },
    });

    // 4. Sit on the navy sofa watching TV! (Action Film, Breaking News, or Wildlife Documentary! V1.24)
    const wTv = wOf('kandy_tv', 15);
    if (wTv > 0) choices.push({
      w: wTv,
      fn: () => {
        const sp = ROOM.KANDY_SPOTS.sofa_tv;
        this.setStatus('Heading to watch TV');
        this.walkToFloor(sp.x, sp.y, 126, () => {
          this.facing = sp.facing;
          this.state = 'action';
          this.activeAction = 'sit_tv';
          this.posture = 'sit_tv';
          this.mood = 'happy';
          this.stateTimer = sc ? sc.getActionDuration('kandy_tv', rand(5.5, 8.0)) : rand(5.5, 8.0);
          this._actionTick = 0;
          const roll = Math.random();
          const ch = roll < 0.55 ? 'action' : (roll < 0.8 ? 'news' : 'documentary');
          this.sim.world.setTvOn(true, ch);
          const line = ch === 'news'
            ? 'Catching the breaking news! 📰📺'
            : (ch === 'documentary' ? 'Ooh wildlife documentary! 🦁📺' : (Math.random() < 0.5 ? 'Action film time! 💥📺' : 'Telly time! 📺'));
          this.setSpeech(line);
          this.setStatus(sc ? sc.getActionStatus('kandy_tv', 'Watching TV & having a smoke') : 'Watching TV & having a smoke');
          this.sim.world.spawnParticles(this.x + 42, this.y - 118, 'smoke', 2);
          this._dirtyPose = true;
        });
      },
    });

    // 5. Go up and down the stairs!
    const wStairs = wOf('kandy_stairs', 14);
    if (wStairs > 0) choices.push({
      w: wStairs,
      fn: () => this.startGoUpstairs(),
    });

    // 6. Love interacting with Rani ("She is my favourite! ♥")!
    const rani = this.sim.cats.rani;
    const wPetRani = wOf('kandy_pet_rani', 22);
    if (wPetRani > 0 && rani.visible && !rani.inSocialScript && !rani.isBusyOutsideOrDoor() && rani.state !== 'jumping' && rani.currentSpot !== 'fridge_top') {
      choices.push({
        w: wPetRani,
        fn: () => this._startPetInteraction(rani, 'rani'),
      });
    }

    // 7. Play ball with Milo & Raja!
    const milo = this.sim.cats.milo;
    const raja = this.sim.cats.raja;
    const wBall = wOf('kandy_play_ball', 20);
    if (wBall > 0 && ((milo.visible && milo.posture !== 'sofa_hide' && !milo.inSocialScript) || (raja.visible && !raja.inSocialScript && !raja.isBusyOutsideOrDoor()))) {
      choices.push({
        w: wBall,
        fn: () => this._startPlayBallWithMiloAndRaja(),
      });
    }

    // 8. Pet chunky old Billie!
    const billie = this.sim.cats.billie;
    const wPetBillie = wOf('kandy_pet_billie', 17);
    if (wPetBillie > 0 && billie.visible && !billie.inSocialScript && !billie.isBusyOutsideOrDoor() && billie.state !== 'jumping' && billie.currentSpot !== 'fridge_top' && billie.currentSpot !== 'kitchen_counter') {
      choices.push({
        w: wPetBillie,
        fn: () => this._startPetInteraction(billie, 'billie'),
      });
    }

    // 9. Quick proud check on his Trading Cards!
    const wCards = wOf('kandy_cards', 7);
    if (wCards > 0) choices.push({
      w: wCards,
      fn: () => {
        const sp = ROOM.KANDY_SPOTS.trading_cards;
        this.setStatus('Checking his card collection');
        this.walkToFloor(sp.x, sp.y, 128, () => {
          this.facing = 1;
          this.state = 'action';
          this.activeAction = 'greet';
          this.posture = 'stand';
          this.mood = 'laugh';
          this.holding = 'card';
          this.stateTimer = sc ? sc.getActionDuration('kandy_cards', 3.6) : 3.6;
          this.setSpeech('Mint holo! ✨');
          this.setStatus(sc ? sc.getActionStatus('kandy_cards', 'Admiring a holo trading card!') : 'Admiring a holo trading card!');
          this._dirtyPose = true;
        });
      },
    });

    // 10. Inject user-created Custom Actions for Kandy from the BiddyBoo Cartoon Studio! (V1.21)
    if (sc) {
      for (const cact of sc.getCustomActions('kandy')) {
        choices.push({ w: cact.weight || 18, fn: () => this.executeCustomAction(cact) });
      }
    }

    if (choices.length === 0) {
      this.state = 'action';
      this.posture = 'stand';
      this.stateTimer = 2.0;
      return;
    }
    pickWeighted(choices).fn();
  }

  _startPetInteraction(pet, kind) {
    if (!pet || !pet.visible || pet.inSocialScript || pet.isBusyOutsideOrDoor() || pet.jumpData || this.doorRequest) return;

    // Immediately pause the pet cleanly in place so they sit happily & NEVER walk away while Kandy walks over or pets them!
    this._releasePetTarget();
    this.petTarget = pet;
    pet.inSocialScript = true;
    pet.state = 'being_petted';
    pet.waypoints = [];
    pet.onArrive = null;
    pet.jumpData = null;
    pet.speed = 0;
    pet.currentVel = 0;
    pet.posture = 'sit';
    pet.mood = kind === 'rani' ? 'happy' : 'greet';
    pet.facing = this.x >= pet.x ? 1 : -1;
    pet.setSpeech(kind === 'rani' ? 'purr?' : '♥');
    pet.setStatus('Waiting happily for Kandy!');
    pet._dirtyPose = true;

    const side = pet.x > 640 ? -68 : 68;
    const targetPt = ROOM.clampToWalkableFloor(pet.x + side, Math.max(605, Math.min(726, pet.y + 6)));
    this.setStatus(kind === 'rani' ? 'Going to fuss over Rani ♥' : 'Going to pet Billie ♥');
    this.walkToFloor(targetPt.x, targetPt.y, 138, () => {
      if (!pet.visible || this.doorRequest || this.petTarget !== pet) {
        this._releasePetTarget();
        this.state = 'idle';
        this.stateTimer = 0.5;
        return;
      }
      this.facing = pet.x >= this.x ? 1 : -1;
      this.state = 'action';
      this.activeAction = kind === 'rani' ? 'pet_rani' : 'pet_billie';
      this.posture = 'pet_pet';
      this.mood = 'fond';
      this.stateTimer = rand(4.4, 5.8);
      this._actionTick = 0;

      // Keep pet locked stationary facing Kandy while enjoying full petting!
      pet.state = 'being_petted';
      pet.waypoints = [];
      pet.onArrive = null;
      pet.speed = 0;
      pet.currentVel = 0;
      pet.facing = this.x >= pet.x ? 1 : -1;
      pet.posture = 'sit';
      pet.mood = kind === 'rani' ? 'happy' : 'greet';
      pet._dirtyPose = true;

      if (kind === 'rani') {
        const lines = ["Rani's my favourite ♥", "She's my favourite! 👑", "My favourite girl ♥"];
        this.setSpeech(lines[Math.floor(Math.random() * lines.length)]);
        this.setStatus('Petting Rani (his favourite!)');
        pet.setSpeech('purr~ ♥');
        pet.setStatus("Loving Kandy's royal pets!");
        this.sim.soundFx.playPurr('rani');
      } else {
        const lines = ['Good boy, Billie ♥', 'Handsome old lad ♥', 'Chin scritches, Billie!'];
        this.setSpeech(lines[Math.floor(Math.random() * lines.length)]);
        this.setStatus('Giving Billie gentle pets');
        pet.setSpeech('mrow ♥');
        pet.setStatus('Purring for Kandy ♥');
        this.sim.soundFx.playPurr('billie');
      }
      this.sim.world.spawnParticles(pet.x, pet.y - 60, 'heart', 3);
      this._dirtyPose = true;
    });
  }

  _startPlayBallWithMiloAndRaja() {
    const ball = this.sim.world.miloBall;
    const tx = ball ? Math.max(600, Math.min(1040, ball.x - 45)) : 820;
    const ty = 708;
    this.setStatus('Going to play ball with Milo & Raja!');
    this.walkToFloor(tx, ty, 145, () => {
      if (this.doorRequest) return;
      this.facing = this.x > 840 ? -1 : 1;
      this.state = 'action';
      this.activeAction = 'play_ball';
      this.posture = 'play_ball';
      this.mood = 'laugh';
      this.stateTimer = rand(4.0, 5.4);
      this._actionTick = 0;
      this.setSpeech('Fetch, Milo & Raja! 🎾');
      this.setStatus('Playing ball with Milo & Raja!');

      // Bounce Milo's special lime-yellow ball AND toss a yarn ball for Raja!
      if (ball) {
        this.sim.world.bounceMiloBall(this.facing);
        this.sim.callMiloToBall();
      }
      const raja = this.sim.cats.raja;
      if (raja && raja.visible && !raja.inSocialScript && raja.posture !== 'sleep') {
        const yarnX = Math.max(580, Math.min(1120, this.x + this.facing * rand(130, 240)));
        const toy = this.sim.world.spawnToy('yarn', yarnX, rand(670, 725));
        raja.chaseToy(toy);
        this.sim.soundFx.playChirp('raja');
      }
      this._dirtyPose = true;
    });
  }

  _stepWalkWaypoints(dt) {
    if (this.waypoints.length === 0) {
      this.currentVel = 0;
      const cb = this.onArrive;
      this.onArrive = null;
      if (cb) cb();
      else if (this.state !== 'hosting_visitor' && this.state !== 'kitchen_plot') {
        this.state = 'idle';
        this.posture = 'stand';
        this.stateTimer = 0.6;
      }
      return;
    }
    const wp = this.waypoints[0];
    const dx = wp.x - this.x;
    const dy = wp.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (Math.abs(dx) > 4) this.facing = dx >= 0 ? 1 : -1;

    const targetVel = (this.waypoints.length === 1 && dist < 44)
      ? Math.max(52, this.moveSpeed * (dist / 44))
      : this.moveSpeed;
    this.currentVel += (targetVel - this.currentVel) * Math.min(1, dt * 11);

    const step = this.currentVel * dt;
    if (dist <= step + 2) {
      this.x = wp.x;
      this.y = wp.y;
      this.waypoints.shift();
      this.scale = ROOM.depthScale(this.y);
      // Fire arrival callback IMMEDIATELY when final waypoint finishes (prevents dropped callbacks during hosting_visitor!)
      if (this.waypoints.length === 0) {
        this.currentVel = 0;
        const cb = this.onArrive;
        this.onArrive = null;
        if (cb) cb();
        else if (this.state !== 'hosting_visitor' && this.state !== 'door_service' && this.state !== 'kitchen_plot') {
          this.state = 'idle';
          this.posture = 'stand';
          this.stateTimer = 0.6;
        }
      }
      return;
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }
    this.scale = ROOM.depthScale(this.y);
  }

  _updateAction(dt) {
    this.stateTimer -= dt;
    this._actionTick += dt;

    if (this.activeAction === 'coffee' && this._actionTick >= 1.6) {
      this._actionTick = 0;
      this.sim.world.spawnParticles(306, 396, 'steam', 3);
      if (this.stateTimer < 2.6) this.setSpeech('Ahh, lovely coffee! ☕');
    } else if (this.activeAction === 'wash_dishes' && this._actionTick >= 1.35) {
      this._actionTick = 0;
      this.sim.world.spawnParticles(246, 436, 'bubble', 4);
      this.sim.soundFx.playWaterSplash();
      if (this.stateTimer < 2.5) this.setSpeech('Sparkling clean!');
    } else if (this.activeAction === 'sit_pc' && this._actionTick >= 2.0) {
      this._actionTick = 0;
      this.sim.world.triggerKandyTyping();
      this.sim.soundFx.playKeyClick();
    } else if (this.activeAction === 'sit_tv' && this._actionTick >= 1.55) {
      this._actionTick = 0;
      this.sim.world.spawnParticles(this.x + 42, this.y - 122, 'smoke', 2);
    } else if ((this.activeAction === 'pet_rani' || this.activeAction === 'pet_billie') && this._actionTick >= 1.7) {
      this._actionTick = 0;
      if (this.petTarget) {
        this.sim.world.spawnParticles(this.petTarget.x, this.petTarget.y - 60, 'heart', 2);
      }
    } else if (this.activeAction === 'play_ball' && this._actionTick >= 2.1) {
      this._actionTick = 0;
      this.setSpeech('Good boys!! 🐾');
      if (this.sim.world.miloBall) {
        this.sim.world.bounceMiloBall(this.facing);
        this.sim.callMiloToBall();
      }
    }

    if (this.stateTimer <= 0) {
      this._releasePetTarget();
      this.holding = '';
      this.setSpeech('');
      this.state = 'idle';
      this.posture = 'stand';
      this.stateTimer = rand(0.9, 2.0);
      this._dirtyPose = true;
    }
  }

  update(dt) {
    // Natural human blinking
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blink = 1;
      if (this.blinkTimer <= -0.14) {
        this.blink = 0;
        this.blinkTimer = rand(2.6, 5.8);
        this._dirtyPose = true;
      } else {
        this._dirtyPose = true;
      }
    }

    const animSpeed = (this.state === 'walking' || this.doorServiceStage === 'walking_to_door' || (this.state === 'hosting_visitor' && this.waypoints.length > 0) || (this.state === 'poop_cleanup' && this.waypoints.length > 0) || (this.state === 'spray_milo' && this.waypoints.length > 0) || (this.state === 'kitchen_plot' && this.waypoints.length > 0))
      ? (this.moveSpeed > 155 ? 8.2 : 6.2)
      : (this.state === 'drunk_wander' ? 4.4 : (this.state === 'stairs_up' || this.state === 'stairs_down' ? 6.8 : 2.2));
    this.phase += dt * animSpeed;

    if (this.state === 'door_service') {
      this._updateDoorService(dt);
    } else if (this.state === 'hosting_visitor') {
      if (this.waypoints.length > 0 || this.onArrive) this._stepWalkWaypoints(dt);
    } else if (this.state === 'kitchen_plot') {
      if (this.waypoints.length > 0 || this.onArrive) this._stepWalkWaypoints(dt);
    } else if (this.state === 'poop_cleanup') {
      this._updatePoopCleanup(dt);
    } else if (this.state === 'spray_milo') {
      this._updateSprayMilo(dt);
    } else if (this.state === 'drunk_wander') {
      this._updateDrunkWander(dt);
    } else if (this.state === 'stairs_up' || this.state === 'stairs_down') {
      this._updateStairs(dt);
    } else if (this.state === 'upstairs') {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0 || this.doorRequest) {
        this._startStairsDown(this.doorRequest ? () => this._executeDoorService() : null);
      }
    } else if (this.state === 'walking') {
      this._stepWalkWaypoints(dt);
    } else if (this.state === 'action') {
      this._updateAction(dt);
    } else if (this.state === 'idle') {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) this.pickNextBehavior();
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
    // Human cartoon scale: ~238px tall at scale=1.0 (matches doors, counter & sofa naturally!)
    const w = 180 * this.scale;
    const h = w * (334 / 220);
    const left = this.x - w * 0.5;
    // Feet sit at y=296 inside viewBox 0..-14..320 (total height 334 -> offset 310/334)
    const top = this.y - h * (310 / 334);

    this.el.style.width = `${w.toFixed(1)}px`;
    this.el.style.height = `${h.toFixed(1)}px`;
    this.el.style.transformOrigin = '50% 93%';
    this.el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;

    // Dynamic stairwell ceiling clip when going up/down stairs so Kandy disappears cleanly into the 2nd floor!
    if (this.state === 'stairs_up' || this.state === 'stairs_down') {
      const ceilingY = ROOM.STAIRS_PATH.ceilingY;
      const clipTop = Math.max(0, ceilingY - top);
      this.el.style.clipPath = clipTop > 0 ? `inset(${clipTop.toFixed(1)}px -80px -20px -80px)` : 'none';
      this.el.style.zIndex = 360; // behind sofa foreground, nicely on stairs!
    } else {
      this.el.style.clipPath = 'none';
      // Keep depth sorting natural: when sitting on sofa/PC chair, sit cleanly in front of chair/sofa!
      this.el.style.zIndex = Math.round(this.y + 8);
    }
  }

  _renderSvgNow() {
    this.svgWrap.innerHTML = renderKandySVG({
      posture: this.posture,
      mood: this.mood,
      holding: this.holding,
      cardStage: this.cardStage || '',
      phase: this.phase,
      facing: this.facing,
      blink: this.blink,
      speech: this.sim.speechOverlay ? '' : this.speech,
      width: '100%',
      height: '100%',
    });
  }
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.KandyActor = KandyActor;
})(window);
