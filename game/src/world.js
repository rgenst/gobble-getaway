// World state and rules: turkey, farmer, knives, ovens, corn and the gate.
import { VIEW, TURKEY, FARMER, STAGES } from './config.js';
import { sound } from './audio.js';

function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

export function createWorld(seed = 7) {
  let randomState = seed;
  const random = () => {
    randomState = (randomState * 1664525 + 1013904223) >>> 0;
    return randomState / 4294967296;
  };

  const world = {
    mode: 'title',
    stageIndex: 0,
    score: 0,
    corn: 0,
    time: 0,
    message: '',
    messageTime: 0,
    turkey: { x: 120, y: 300, vx: 0, vy: 0, lives: TURKEY.lives, dashLeft: 0, dashWait: 0, hurtWait: 0, hidden: false, facing: 1 },
    farmer: { x: 820, y: 120, state: 'search', lastSeen: { x: 120, y: 300 }, unseenFor: 0, patrol: 0 },
    knives: [],
    corns: [],
    knifeTimer: 1.2,
    hayBales: [
      { x: 300, y: 150, r: 42 }, { x: 520, y: 380, r: 48 }, { x: 700, y: 190, r: 40 },
    ],
    ovens: [
      { x: 430, y: 110, w: 120, h: 70 }, { x: 620, y: 430, w: 130, h: 70 },
    ],
    gate: { x: 905, y: 270, w: 34, h: 120 },
  };

  function scatterCorn(count) {
    world.corns = [];
    for (let i = 0; i < count; i += 1) {
      world.corns.push({ x: 90 + random() * 760, y: 80 + random() * 390, taken: false, bob: random() * 6 });
    }
  }

  function resetStage() {
    const stage = STAGES[world.stageIndex];
    world.corn = 0;
    world.knifeTimer = 1.4;
    world.knives = [];
    world.turkey.x = 110; world.turkey.y = 300; world.turkey.hurtWait = 0;
    world.farmer.x = 830; world.farmer.y = 110; world.farmer.state = 'search';
    world.farmer.lastSeen = { x: 110, y: 300 }; world.farmer.unseenFor = 0;
    scatterCorn(stage.cornNeeded + 3);
  }

  function startRun() {
    world.mode = 'play';
    world.stageIndex = 0;
    world.score = 0;
    world.turkey.lives = TURKEY.lives;
    resetStage();
    say('Run, turkey, run!');
  }

  function say(text) { world.message = text; world.messageTime = 2.2; }

  function hurt(source) {
    const turkey = world.turkey;
    if (turkey.hurtWait > 0 || world.mode !== 'play') return;
    turkey.lives -= 1;
    turkey.hurtWait = TURKEY.invulnerableTime;
    sound.hit();
    if (turkey.lives <= 0) {
      world.mode = 'caught';
      sound.caught();
    } else {
      say(source === 'oven' ? 'Too hot! Back off!' : 'Ouch! Shake it off!');
      turkey.x = clamp(turkey.x - 40, 30, VIEW.width - 30);
    }
  }

  function updateTurkey(dt, intent) {
    const turkey = world.turkey;
    turkey.dashWait = Math.max(0, turkey.dashWait - dt);
    turkey.hurtWait = Math.max(0, turkey.hurtWait - dt);
    if (intent.dash && turkey.dashWait <= 0 && turkey.dashLeft <= 0 && (intent.x || intent.y)) {
      turkey.dashLeft = TURKEY.dashTime;
      turkey.dashWait = TURKEY.dashCooldown;
      sound.dash();
    }
    turkey.dashLeft = Math.max(0, turkey.dashLeft - dt);
    const speed = turkey.dashLeft > 0 ? TURKEY.dashSpeed : TURKEY.speed;
    turkey.x = clamp(turkey.x + intent.x * speed * dt, 26, VIEW.width - 26);
    turkey.y = clamp(turkey.y + intent.y * speed * dt, 70, VIEW.height - 26);
    if (intent.x) turkey.facing = Math.sign(intent.x);
    turkey.hidden = world.hayBales.some((hay) => distance(turkey, hay) < hay.r);
    for (const corn of world.corns) {
      if (!corn.taken && distance(turkey, corn) < 30) {
        corn.taken = true;
        world.corn += 1;
        world.score += 25;
        sound.corn();
        say('Corn! +25');
      }
    }
    for (const oven of world.ovens) {
      const inside = turkey.x > oven.x - 12 && turkey.x < oven.x + oven.w + 12 && turkey.y > oven.y - 12 && turkey.y < oven.y + oven.h + 12;
      if (inside) hurt('oven');
    }
    const gateOpen = world.corn >= STAGES[world.stageIndex].cornNeeded;
    if (gateOpen && turkey.x > world.gate.x - 18 && Math.abs(turkey.y - world.gate.y) < 70) {
      if (world.stageIndex < STAGES.length - 1) {
        world.stageIndex += 1;
        world.score += 150;
        resetStage();
        say('Through the kitchen door!');
        sound.gobble();
      } else {
        world.mode = 'escaped';
        world.score += 300;
        sound.escaped();
      }
    }
  }

  function updateFarmer(dt) {
    const stage = STAGES[world.stageIndex];
    const farmer = world.farmer;
    const turkey = world.turkey;
    const seen = !turkey.hidden && distance(farmer, turkey) < FARMER.sightRange;
    if (seen) {
      farmer.state = 'chase';
      farmer.lastSeen = { x: turkey.x, y: turkey.y };
      farmer.unseenFor = 0;
    } else {
      farmer.unseenFor += dt;
      if (farmer.unseenFor > FARMER.loseSightTime) farmer.state = 'search';
    }
    let target;
    let speed;
    if (farmer.state === 'chase') {
      target = turkey;
      speed = FARMER.chaseSpeed + stage.farmerBonus;
    } else {
      farmer.patrol += dt * 0.5;
      target = farmer.unseenFor < 4 ? farmer.lastSeen : { x: 480 + Math.cos(farmer.patrol) * 300, y: 290 + Math.sin(farmer.patrol * 1.7) * 160 };
      speed = FARMER.searchSpeed + stage.farmerBonus * 0.5;
    }
    const dx = target.x - farmer.x;
    const dy = target.y - farmer.y;
    const len = Math.hypot(dx, dy) || 1;
    farmer.x = clamp(farmer.x + (dx / len) * speed * dt, 30, VIEW.width - 30);
    farmer.y = clamp(farmer.y + (dy / len) * speed * dt, 70, VIEW.height - 30);
    if (distance(farmer, turkey) < FARMER.catchRange) hurt('farmer');
  }

  function updateKnives(dt) {
    const stage = STAGES[world.stageIndex];
    world.knifeTimer -= dt;
    if (world.knifeTimer <= 0) {
      world.knifeTimer = stage.knifeEvery * (0.75 + random() * 0.5);
      world.knives.push({
        x: clamp(world.turkey.x + (random() - 0.5) * 220, 40, VIEW.width - 40),
        y: clamp(world.turkey.y + (random() - 0.5) * 160, 80, VIEW.height - 40),
        phase: 'warn', timer: 0.85,
      });
      sound.knife();
    }
    for (const knife of world.knives) {
      knife.timer -= dt;
      if (knife.phase === 'warn' && knife.timer <= 0) {
        knife.phase = 'strike';
        knife.timer = 0.28;
        if (distance(world.turkey, knife) < 34) hurt('knife');
      }
    }
    world.knives = world.knives.filter((knife) => !(knife.phase === 'strike' && knife.timer <= 0));
  }

  function update(dt, intent) {
    world.time += dt;
    world.messageTime = Math.max(0, world.messageTime - dt);
    if (world.mode === 'title' || world.mode === 'caught' || world.mode === 'escaped') {
      if (intent.restart || intent.pointer.clicked) startRun();
      return;
    }
    world.score += dt * 2;
    updateTurkey(dt, intent);
    updateFarmer(dt);
    updateKnives(dt);
  }

  function poseForScreenshot(kind) {
    startRun();
    if (kind === 'play') {
      world.turkey.x = 470; world.turkey.y = 300; world.turkey.facing = 1;
      world.farmer.x = 640; world.farmer.y = 210; world.farmer.state = 'chase';
      world.corn = 3; world.score = 240;
      world.knives = [{ x: 560, y: 330, phase: 'warn', timer: 0.5 }];
      world.message = 'The farmer spotted you!';
      world.messageTime = 9;
    }
    if (kind === 'end') {
      world.mode = 'escaped';
      world.score = 980;
      world.turkey.x = 880; world.turkey.y = 270;
    }
    if (kind === 'title') world.mode = 'title';
  }

  scatterCorn(8);
  return { world, update, startRun, poseForScreenshot };
}
