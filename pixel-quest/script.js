const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;

const stageLabel = document.querySelector("#stageLabel");
const livesLabel = document.querySelector("#livesLabel");
const scoreLabel = document.querySelector("#scoreLabel");
const timeLabel = document.querySelector("#timeLabel");
const powerLabel = document.querySelector("#powerLabel");
const overlay = document.querySelector("#overlay");
const overlayKicker = document.querySelector("#overlayKicker");
const overlayTitle = document.querySelector("#overlayTitle");
const overlayText = document.querySelector("#overlayText");
const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");
const resetButton = document.querySelector("#resetButton");

const W = canvas.width;
const H = canvas.height;
const GRAVITY = 2100;
const MAX_FALL = 1100;
const TUTORIAL_KEY = "brightbuild-pixel-quest-tutorial-complete";
const OPEN_SEED = Date.now() ^ Math.floor(Math.random() * 999999);

const stages = [
  {
    id: "1-1",
    name: "Sunbean Fields",
    mood: "bright",
    width: 3300,
    difficulty: 1,
    enemyTypes: ["walker", "sheller"],
  },
  {
    id: "1-2",
    name: "Ribbon Ridge",
    mood: "bright",
    width: 3900,
    difficulty: 2,
    enemyTypes: ["walker", "sheller", "hopper"],
  },
  {
    id: "1-3",
    name: "Moonlit Causeway",
    mood: "dark",
    width: 3100,
    difficulty: 3,
    enemyTypes: ["walker", "sheller", "hopper"],
  },
  {
    id: "Boss",
    name: "Spiked Turtle Duel",
    mood: "boss",
    width: W,
    difficulty: 4,
    enemyTypes: [],
  },
];

const keys = {
  left: false,
  right: false,
};

let game = null;
let lastFrame = 0;
let jumpQueued = false;
let fireQueued = false;

startNewGame();
draw();

function startNewGame() {
  game = {
    screen: "ready",
    stageIndex: 0,
    lives: 3,
    score: 0,
    time: 400,
    cameraX: 0,
    seed: OPEN_SEED,
    player: createPlayer(72, 300),
    platforms: [],
    coins: [],
    enemies: [],
    powerups: [],
    bolts: [],
    spikes: [],
    particles: [],
    flag: null,
    boss: null,
    messageTimer: 0,
    showTutorial: !localStorage.getItem(TUTORIAL_KEY),
  };
  loadStage(0);

  if (!localStorage.getItem(TUTORIAL_KEY)) {
    showOverlay(
      "First run",
      "Learn the jump",
      "Use Left and Right to move, X to jump, and stomp enemies from above."
    );
  } else {
    showOverlay("Ready?", "Pixel Quest", "Press Start or Enter to begin.");
  }

  updateHud();
  updateButtons();
}

function createPlayer(x, y) {
  return {
    x,
    y,
    w: 30,
    h: 44,
    vx: 0,
    vy: 0,
    prevY: y,
    onGround: false,
    facing: 1,
    power: null,
    starTimer: 0,
    hurtTimer: 0,
    fireCooldown: 0,
  };
}

function loadStage(index) {
  const stage = stages[index];
  game.stageIndex = index;
  game.time = 400;
  game.cameraX = 0;
  game.platforms = [];
  game.coins = [];
  game.enemies = [];
  game.powerups = [];
  game.bolts = [];
  game.spikes = [];
  game.particles = [];
  game.flag = null;
  game.boss = null;
  game.player.x = index === 3 ? 96 : 72;
  game.player.y = index === 3 ? 360 : 300;
  game.player.vx = 0;
  game.player.vy = 0;
  game.player.onGround = false;

  if (index === 3) {
    buildBossArena();
  } else {
    buildRunStage(stage, makeRng(game.seed + index * 9973));
  }

  updateHud();
}

function buildRunStage(stage, rng) {
  const groundY = 480;
  const gapBase = stage.difficulty === 1 ? 76 : stage.difficulty === 2 ? 105 : 122;
  let x = -120;

  while (x < stage.width + 180) {
    const segmentW = x < 900 ? 980 : randInt(rng, 420, 720);
    game.platforms.push({
      x,
      y: groundY,
      w: segmentW,
      h: 90,
      kind: "ground",
    });
    x += segmentW + randInt(rng, gapBase - 28, gapBase + 42);
  }

  for (let px = 520; px < stage.width - 360; px += randInt(rng, 430, 610)) {
    const y = randPick(rng, [330, 360, 390]);
    game.platforms.push({
      x: px + randInt(rng, -90, 100),
      y,
      w: randInt(rng, 160, 260),
      h: 24,
      kind: "brick",
    });
  }

  for (let cx = 260; cx < stage.width - 260; cx += randInt(rng, 150, 240)) {
    const platform = platformBelow(cx, 0) || game.platforms[0];
    game.coins.push({
      x: cx + randInt(rng, -28, 28),
      y: Math.max(120, platform.y - randInt(rng, 84, 140)),
      taken: false,
    });
  }

  for (let ex = 620; ex < stage.width - 420; ex += randInt(rng, 430, 640)) {
    const platform = platformBelow(ex, 0);
    if (!platform) {
      continue;
    }
    const type = randPick(rng, stage.enemyTypes);
    game.enemies.push(createEnemy(type, ex, platform.y));
  }

  const powerXs = [760, 1500, 2260].map((base) => base + randInt(rng, -120, 160));
  for (const px of powerXs) {
    if (px > stage.width - 360) {
      continue;
    }
    const platform = platformBelow(px, 0);
    if (platform) {
      game.powerups.push({
        x: px,
        y: platform.y - 38,
        w: 30,
        h: 30,
        type: randPick(rng, ["cap", "spark", "star"]),
        bob: rng() * Math.PI * 2,
        taken: false,
      });
    }
  }

  game.flag = {
    x: stage.width - 128,
    y: groundY - 132,
    w: 26,
    h: 132,
  };
}

function buildBossArena() {
  game.platforms.push({ x: -60, y: 480, w: W + 120, h: 90, kind: "ground" });
  game.platforms.push({ x: 184, y: 374, w: 150, h: 24, kind: "brick" });
  game.platforms.push({ x: 628, y: 374, w: 150, h: 24, kind: "brick" });
  game.powerups.push({ x: 240, y: 334, w: 30, h: 30, type: "cap", bob: 0, taken: false });
  game.powerups.push({ x: 704, y: 334, w: 30, h: 30, type: "spark", bob: 1, taken: false });
  game.boss = {
    x: 742,
    y: 408,
    w: 78,
    h: 72,
    vx: 0,
    hp: 10,
    attackNo: 0,
    mode: "idle",
    timer: 1.1,
    inv: 0,
    dir: -1,
    curl: false,
    throwTimer: 0,
  };
}

function beginGame() {
  if (["running", "stageClear", "victory", "gameOver"].includes(game.screen)) {
    return;
  }

  localStorage.setItem(TUTORIAL_KEY, "true");
  game.screen = "running";
  overlay.classList.add("hidden");
  lastFrame = performance.now();
  updateButtons();
  requestAnimationFrame(loop);
}

function pauseGame() {
  if (game.screen !== "running") {
    return;
  }
  game.screen = "paused";
  showOverlay("Paused", stages[game.stageIndex].name, "Press Start or Space to continue.");
  updateButtons();
}

function resumeGame() {
  if (game.screen !== "paused") {
    return;
  }
  game.screen = "running";
  overlay.classList.add("hidden");
  lastFrame = performance.now();
  updateButtons();
  requestAnimationFrame(loop);
}

function resetGame() {
  startNewGame();
}

function loop(now) {
  if (game.screen !== "running") {
    return;
  }

  const dt = Math.min((now - lastFrame) / 1000, 0.033);
  lastFrame = now;

  update(dt);
  draw();

  if (game.screen === "running") {
    requestAnimationFrame(loop);
  }
}

function update(dt) {
  game.time -= dt;
  if (game.time <= 0) {
    loseLife("Time up");
    return;
  }

  updatePlayer(dt);
  updateEnemies(dt);
  updateBolts(dt);
  updateSpikes(dt);
  updatePowerups(dt);
  collectCoins();

  if (game.stageIndex === 3) {
    updateBoss(dt);
  } else if (game.player.x + game.player.w > game.flag.x) {
    completeStage();
  }

  game.cameraX = clamp(game.player.x - W * 0.38, 0, stages[game.stageIndex].width - W);
  updateParticles(dt);
  updateHud();
}

function updatePlayer(dt) {
  const player = game.player;
  player.prevY = player.y;
  player.fireCooldown = Math.max(0, player.fireCooldown - dt);
  player.hurtTimer = Math.max(0, player.hurtTimer - dt);

  if (player.starTimer > 0) {
    player.starTimer = Math.max(0, player.starTimer - dt);
  }

  const move = Number(keys.right) - Number(keys.left);
  player.vx = move * 265;
  if (move !== 0) {
    player.facing = move;
  }

  if (jumpQueued && player.onGround) {
    player.vy = -760;
    player.onGround = false;
    puff(player.x + player.w / 2, player.y + player.h, "#fff0c2", 5);
  }
  jumpQueued = false;

  if (fireQueued) {
    fireBolt();
  }
  fireQueued = false;

  player.vy = clamp(player.vy + GRAVITY * dt, -1200, MAX_FALL);

  player.x += player.vx * dt;
  resolveCollisions("x");

  player.y += player.vy * dt;
  player.onGround = false;
  resolveCollisions("y");

  player.x = clamp(player.x, 0, stages[game.stageIndex].width - player.w);

  if (player.y > H + 170) {
    loseLife("Watch the gaps");
  }
}

function resolveCollisions(axis) {
  const player = game.player;
  for (const platform of game.platforms) {
    if (!rectsOverlap(player, platform)) {
      continue;
    }

    if (axis === "x") {
      if (player.vx > 0) {
        player.x = platform.x - player.w;
      } else if (player.vx < 0) {
        player.x = platform.x + platform.w;
      }
      player.vx = 0;
    } else if (player.vy > 0) {
      player.y = platform.y - player.h;
      player.vy = 0;
      player.onGround = true;
    } else if (player.vy < 0) {
      player.y = platform.y + platform.h;
      player.vy = 0;
    }
  }
}

function updateEnemies(dt) {
  const player = game.player;

  for (const enemy of game.enemies) {
    if (enemy.dead) {
      continue;
    }

    if (enemy.type === "hopper") {
      enemy.jumpTimer -= dt;
      if (enemy.jumpTimer <= 0 && enemy.onGround) {
        enemy.vy = -610;
        enemy.jumpTimer = 1.4 + Math.random() * 0.8;
      }
    }

    enemy.vy = clamp(enemy.vy + GRAVITY * dt, -1000, MAX_FALL);
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
    enemy.onGround = false;

    if (enemy.x < enemy.minX || enemy.x > enemy.maxX) {
      enemy.vx *= -1;
      enemy.x = clamp(enemy.x, enemy.minX, enemy.maxX);
    }

    for (const platform of game.platforms) {
      if (rectsOverlap(enemy, platform) && enemy.vy >= 0) {
        enemy.y = platform.y - enemy.h;
        enemy.vy = 0;
        enemy.onGround = true;
      }
    }

    if (enemy.type === "flyer") {
      enemy.y = enemy.baseY + Math.sin(performance.now() / 280 + enemy.x * 0.01) * 26;
    }
  }

  for (let i = game.enemies.length - 1; i >= 0; i -= 1) {
    const enemy = game.enemies[i];
    if (enemy.dead || !rectsOverlap(player, enemy)) {
      continue;
    }

    if (player.starTimer > 0) {
      defeatEnemy(i, 220);
      continue;
    }

    const previousBottom = player.prevY + player.h;
    const stomped = player.vy > 0 && previousBottom <= enemy.y + 16;
    if (stomped) {
      defeatEnemy(i, enemy.type === "sheller" ? 180 : 120);
      player.vy = -540;
    } else {
      hurtPlayer();
    }
  }
}

function createEnemy(type, x, floorY) {
  const base = {
    type,
    x,
    y: floorY - 34,
    w: 34,
    h: 34,
    vx: -70,
    vy: 0,
    onGround: false,
    minX: x - 140,
    maxX: x + 140,
    jumpTimer: 1.2,
  };

  if (type === "sheller") {
    base.w = 42;
    base.h = 38;
    base.y = floorY - base.h;
    base.vx = -58;
  }

  if (type === "hopper") {
    base.w = 36;
    base.h = 38;
    base.y = floorY - base.h;
    base.vx = -88;
  }

  return base;
}

function defeatEnemy(index, points) {
  const enemy = game.enemies[index];
  game.score += points;
  puff(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, "#ffe26e", 9);
  game.enemies.splice(index, 1);
}

function updatePowerups(dt) {
  const player = game.player;
  for (const powerup of game.powerups) {
    if (powerup.taken) {
      continue;
    }
    powerup.bob += dt * 4;
    if (rectsOverlap(player, powerup)) {
      powerup.taken = true;
      game.score += powerup.type === "star" ? 250 : 200;
      if (powerup.type === "cap") {
        setPlayerPower("Cap");
      } else if (powerup.type === "spark") {
        setPlayerPower("Spark");
      } else {
        player.starTimer = 9;
      }
      puff(powerup.x + 15, powerup.y + 15, "#7ee8ff", 10);
    }
  }
}

function setPlayerPower(power) {
  const player = game.player;
  const oldBottom = player.y + player.h;
  player.power = power;
  player.w = 34;
  player.h = 56;
  player.y = oldBottom - player.h;
}

function hurtPlayer() {
  const player = game.player;
  if (player.hurtTimer > 0 || player.starTimer > 0) {
    return;
  }

  if (player.power) {
    player.power = null;
    player.w = 30;
    player.h = 44;
    player.hurtTimer = 1.4;
    game.score = Math.max(0, game.score - 150);
    player.vy = -420;
    puff(player.x + player.w / 2, player.y + player.h / 2, "#ed4b4b", 12);
    return;
  }

  loseLife("Ouch");
}

function loseLife(reason) {
  game.lives -= 1;
  if (game.lives <= 0) {
    game.screen = "gameOver";
    showOverlay("Game Over", reason, "All lives are gone. Press Reset to try again.");
    updateButtons();
    updateHud();
    draw();
    return;
  }

  showOverlay("Life Lost", reason, "Press Start or Enter to restart this stage.");
  game.screen = "ready";
  game.player.power = null;
  game.player.starTimer = 0;
  game.player.w = 30;
  game.player.h = 44;
  loadStage(game.stageIndex);
  updateButtons();
  draw();
}

function collectCoins() {
  const player = game.player;
  for (const coin of game.coins) {
    if (!coin.taken && rectsOverlap(player, { x: coin.x - 10, y: coin.y - 10, w: 20, h: 20 })) {
      coin.taken = true;
      game.score += 50;
      puff(coin.x, coin.y, "#ffd166", 6);
    }
  }
}

function fireBolt() {
  const player = game.player;
  if (player.power !== "Spark" || player.fireCooldown > 0) {
    return;
  }
  player.fireCooldown = 0.28;
  game.bolts.push({
    x: player.x + player.w / 2,
    y: player.y + player.h * 0.48,
    w: 16,
    h: 10,
    vx: player.facing * 520,
    life: 1.2,
  });
}

function updateBolts(dt) {
  for (const bolt of game.bolts) {
    bolt.x += bolt.vx * dt;
    bolt.life -= dt;
  }

  for (let i = game.bolts.length - 1; i >= 0; i -= 1) {
    const bolt = game.bolts[i];
    if (bolt.life <= 0) {
      game.bolts.splice(i, 1);
      continue;
    }

    for (let e = game.enemies.length - 1; e >= 0; e -= 1) {
      if (rectsOverlap(bolt, game.enemies[e])) {
        game.bolts.splice(i, 1);
        defeatEnemy(e, 100);
        break;
      }
    }
  }
}

function updateSpikes(dt) {
  const player = game.player;
  for (const spike of game.spikes) {
    spike.vy += GRAVITY * 0.72 * dt;
    spike.x += spike.vx * dt;
    spike.y += spike.vy * dt;
    spike.spin += dt * 9;
  }

  for (let i = game.spikes.length - 1; i >= 0; i -= 1) {
    const spike = game.spikes[i];
    if (spike.y > H + 80 || spike.x < -100 || spike.x > W + 100) {
      game.spikes.splice(i, 1);
      continue;
    }
    if (rectsOverlap(player, spike)) {
      game.spikes.splice(i, 1);
      hurtPlayer();
    }
  }
}

function updateBoss(dt) {
  const boss = game.boss;
  const player = game.player;
  if (!boss) {
    return;
  }

  boss.inv = Math.max(0, boss.inv - dt);
  boss.timer -= dt;
  boss.dir = player.x + player.w / 2 < boss.x + boss.w / 2 ? -1 : 1;

  if (boss.mode === "idle" && boss.timer <= 0) {
    startBossAttack();
  }

  if (boss.mode === "run" || boss.mode === "roll") {
    boss.x += boss.vx * dt;
    if (boss.x < 52 || boss.x + boss.w > W - 52) {
      boss.vx *= -1;
      boss.x = clamp(boss.x, 52, W - 52 - boss.w);
    }
    if (boss.timer <= 0) {
      boss.mode = "idle";
      boss.vx = 0;
      boss.curl = false;
      boss.timer = 1.0;
    }
  }

  if (boss.mode === "throw") {
    boss.throwTimer -= dt;
    if (boss.throwTimer <= 0) {
      throwBossSpikes();
      boss.throwTimer = 0.62;
    }
    if (boss.timer <= 0) {
      boss.mode = "idle";
      boss.timer = 0.9;
    }
  }

  if (rectsOverlap(player, boss)) {
    const previousBottom = player.prevY + player.h;
    const stomped = player.vy > 0 && previousBottom <= boss.y + 20 && boss.inv <= 0;

    if (stomped) {
      boss.hp -= 1;
      boss.inv = 0.62;
      player.vy = -650;
      game.score += 300;
      puff(boss.x + boss.w / 2, boss.y + 8, "#fff9e8", 12);

      if (boss.hp <= 0) {
        winGame();
      }
    } else {
      hurtPlayer();
    }
  }
}

function startBossAttack() {
  const boss = game.boss;
  boss.attackNo += 1;

  if (boss.attackNo % 3 === 0) {
    boss.mode = "throw";
    boss.timer = 2.2;
    boss.throwTimer = 0.1;
    boss.vx = 0;
    boss.curl = false;
  } else if (boss.attackNo % 2 === 0) {
    boss.mode = "roll";
    boss.timer = 1.45;
    boss.vx = boss.dir * 470;
    boss.curl = true;
  } else {
    boss.mode = "run";
    boss.timer = 1.35;
    boss.vx = boss.dir * 330;
    boss.curl = false;
  }
}

function throwBossSpikes() {
  const boss = game.boss;
  const player = game.player;
  const baseVx = clamp((player.x - boss.x) * 0.85, -310, 310);
  for (const offset of [-70, 0, 70]) {
    game.spikes.push({
      x: boss.x + boss.w / 2,
      y: boss.y + 18,
      w: 20,
      h: 20,
      vx: baseVx + offset,
      vy: -520 - Math.abs(offset),
      spin: 0,
    });
  }
}

function completeStage() {
  game.score += Math.max(0, Math.floor(game.time)) * 2;

  if (game.stageIndex >= 2) {
    game.stageIndex = 3;
    loadStage(3);
    game.screen = "ready";
    showOverlay("Boss Fight", "Spiked Turtle Duel", "Land 10 jump hits to win.");
    updateButtons();
    draw();
    return;
  }

  game.stageIndex += 1;
  loadStage(game.stageIndex);
  game.screen = "ready";
  showOverlay("Stage Clear", stages[game.stageIndex].name, "Press Start or Enter for the next stage.");
  updateButtons();
  draw();
}

function winGame() {
  game.screen = "victory";
  game.score += 2000;
  showOverlay("Congratulations", "You cleared Pixel Quest!", "The spiked turtle is KO'd.");
  updateButtons();
  updateHud();
  draw();
}

function draw() {
  const stage = stages[game.stageIndex];
  drawBackground(stage);
  ctx.save();
  ctx.translate(-game.cameraX, 0);
  drawPlatforms();
  drawCoins();
  drawPowerups();
  drawFlag();
  drawEnemies();
  drawBolts();
  drawParticles();
  ctx.restore();
  drawSpikes();
  drawBoss();
  ctx.save();
  ctx.translate(-game.cameraX, 0);
  drawPlayer();
  ctx.restore();

  if (game.showTutorial && game.stageIndex === 0) {
    drawTutorialSigns();
  }
}

function drawBackground(stage) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (stage.mood === "dark") {
    sky.addColorStop(0, "#101632");
    sky.addColorStop(0.58, "#243153");
    sky.addColorStop(1, "#1d2634");
  } else if (stage.mood === "boss") {
    sky.addColorStop(0, "#231326");
    sky.addColorStop(0.58, "#44304d");
    sky.addColorStop(1, "#251824");
  } else {
    sky.addColorStop(0, "#85ddff");
    sky.addColorStop(0.58, "#bdf4ff");
    sky.addColorStop(1, "#f7e6a2");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  if (stage.mood === "dark" || stage.mood === "boss") {
    ctx.fillStyle = "#fff5c7";
    ctx.fillRect(92, 62, 42, 42);
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    for (let i = 0; i < 38; i += 1) {
      const x = (i * 137 + game.seed) % W;
      const y = (i * 71 + 28) % 230;
      ctx.fillRect(x, y, 3, 3);
    }
  } else {
    ctx.fillStyle = "#ffe47a";
    pixelCircle(106, 82, 38, 7);
    drawCloud(250 - game.cameraX * 0.18, 92);
    drawCloud(690 - game.cameraX * 0.12, 132);
  }

  drawHills(stage);
}

function drawHills(stage) {
  const offset = game.cameraX * 0.32;
  ctx.fillStyle = stage.mood === "bright" ? "#62bd6e" : "#34475b";
  for (let x = -220 - (offset % 360); x < W + 260; x += 360) {
    ctx.beginPath();
    ctx.moveTo(x, 480);
    ctx.lineTo(x + 180, 310);
    ctx.lineTo(x + 360, 480);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = stage.mood === "bright" ? "#3b9e5a" : "#243445";
  ctx.fillRect(0, 448, W, 92);
}

function drawCloud(x, y) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y + 16, 104, 24);
  ctx.fillRect(x + 20, y, 32, 40);
  ctx.fillRect(x + 52, y + 8, 36, 32);
}

function drawPlatforms() {
  for (const p of game.platforms) {
    if (p.x + p.w < game.cameraX - 80 || p.x > game.cameraX + W + 80) {
      continue;
    }
    if (p.kind === "ground") {
      ctx.fillStyle = "#7ecb57";
      ctx.fillRect(p.x, p.y, p.w, 16);
      ctx.fillStyle = "#9a612d";
      ctx.fillRect(p.x, p.y + 16, p.w, p.h - 16);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      for (let x = p.x; x < p.x + p.w; x += 32) {
        ctx.fillRect(x + 4, p.y + 28, 16, 6);
      }
    } else {
      ctx.fillStyle = "#d97a35";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#f2ad52";
      for (let x = p.x; x < p.x + p.w; x += 32) {
        ctx.fillRect(x + 3, p.y + 4, 24, 6);
      }
      ctx.strokeStyle = "#7c3d22";
      ctx.lineWidth = 4;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }
  }
}

function drawCoins() {
  ctx.fillStyle = "#ffd166";
  for (const coin of game.coins) {
    if (coin.taken || coin.x < game.cameraX - 40 || coin.x > game.cameraX + W + 40) {
      continue;
    }
    ctx.fillRect(coin.x - 8, coin.y - 12, 16, 24);
    ctx.fillStyle = "#fff0a6";
    ctx.fillRect(coin.x - 3, coin.y - 7, 6, 14);
    ctx.fillStyle = "#ffd166";
  }
}

function drawPowerups() {
  for (const item of game.powerups) {
    if (item.taken || item.x < game.cameraX - 50 || item.x > game.cameraX + W + 50) {
      continue;
    }
    const y = item.y + Math.sin(item.bob) * 4;
    ctx.fillStyle = item.type === "cap" ? "#ed4b4b" : item.type === "spark" ? "#38c7ff" : "#ffe15c";
    ctx.fillRect(item.x, y, item.w, item.h);
    ctx.fillStyle = "#fff9e8";
    if (item.type === "cap") {
      ctx.fillRect(item.x + 6, y + 9, 18, 8);
    } else if (item.type === "spark") {
      ctx.fillRect(item.x + 12, y + 4, 6, 22);
      ctx.fillRect(item.x + 5, y + 13, 20, 6);
    } else {
      ctx.fillRect(item.x + 13, y + 4, 4, 22);
      ctx.fillRect(item.x + 4, y + 13, 22, 4);
    }
    ctx.strokeStyle = "#14243b";
    ctx.lineWidth = 3;
    ctx.strokeRect(item.x, y, item.w, item.h);
  }
}

function drawEnemies() {
  for (const enemy of game.enemies) {
    if (enemy.x + enemy.w < game.cameraX - 80 || enemy.x > game.cameraX + W + 80) {
      continue;
    }
    if (enemy.type === "sheller") {
      ctx.fillStyle = "#2f9f5b";
      ctx.fillRect(enemy.x, enemy.y + 8, enemy.w, enemy.h - 8);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(enemy.x + 8, enemy.y, enemy.w - 16, 18);
      ctx.fillStyle = "#14243b";
      ctx.fillRect(enemy.x + 8, enemy.y + 18, 6, 6);
      ctx.fillRect(enemy.x + enemy.w - 14, enemy.y + 18, 6, 6);
    } else if (enemy.type === "hopper") {
      ctx.fillStyle = "#a855f7";
      ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
      ctx.fillStyle = "#fff";
      ctx.fillRect(enemy.x + 7, enemy.y + 8, 7, 7);
      ctx.fillRect(enemy.x + 22, enemy.y + 8, 7, 7);
      ctx.fillStyle = "#14243b";
      ctx.fillRect(enemy.x + 9, enemy.y + 10, 3, 3);
      ctx.fillRect(enemy.x + 24, enemy.y + 10, 3, 3);
    } else {
      ctx.fillStyle = "#8a5a2f";
      ctx.fillRect(enemy.x, enemy.y + 8, enemy.w, enemy.h - 8);
      ctx.fillStyle = "#b87b43";
      ctx.fillRect(enemy.x + 5, enemy.y, enemy.w - 10, 15);
      ctx.fillStyle = "#14243b";
      ctx.fillRect(enemy.x + 8, enemy.y + 17, 6, 6);
      ctx.fillRect(enemy.x + 21, enemy.y + 17, 6, 6);
    }
  }
}

function drawFlag() {
  if (!game.flag) {
    return;
  }
  const flag = game.flag;
  ctx.fillStyle = "#14243b";
  ctx.fillRect(flag.x, flag.y, 8, flag.h);
  ctx.fillStyle = "#ed4b4b";
  ctx.fillRect(flag.x + 8, flag.y + 10, 58, 36);
  ctx.fillStyle = "#fff9e8";
  ctx.fillRect(flag.x + 20, flag.y + 20, 20, 8);
}

function drawPlayer() {
  const p = game.player;
  if (p.hurtTimer > 0 && Math.floor(p.hurtTimer * 12) % 2 === 0) {
    return;
  }

  const star = p.starTimer > 0;
  const shirt = star ? "#ffe15c" : p.power === "Spark" ? "#38c7ff" : p.power === "Cap" ? "#ed4b4b" : "#2f80ed";
  ctx.fillStyle = "#1b2437";
  ctx.fillRect(p.x + 7, p.y, p.w - 14, 8);
  ctx.fillStyle = "#f0b17d";
  ctx.fillRect(p.x + 6, p.y + 8, p.w - 12, 15);
  ctx.fillStyle = shirt;
  ctx.fillRect(p.x + 3, p.y + 23, p.w - 6, p.h - 31);
  ctx.fillStyle = "#263a70";
  ctx.fillRect(p.x + 6, p.y + p.h - 10, 8, 10);
  ctx.fillRect(p.x + p.w - 14, p.y + p.h - 10, 8, 10);
  ctx.fillStyle = "#14243b";
  ctx.fillRect(p.x + (p.facing > 0 ? p.w - 11 : 8), p.y + 14, 4, 4);
}

function drawBolts() {
  ctx.fillStyle = "#7ee8ff";
  for (const bolt of game.bolts) {
    ctx.fillRect(bolt.x, bolt.y, bolt.w, bolt.h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(bolt.x + 4, bolt.y + 3, 8, 4);
    ctx.fillStyle = "#7ee8ff";
  }
}

function drawSpikes() {
  const offsetX = game.stageIndex === 3 ? 0 : -game.cameraX;
  ctx.save();
  ctx.translate(offsetX, 0);
  for (const spike of game.spikes) {
    ctx.save();
    ctx.translate(spike.x + 10, spike.y + 10);
    ctx.rotate(spike.spin);
    ctx.fillStyle = "#d7dde8";
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(13, 10);
    ctx.lineTo(-13, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#14243b";
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawBoss() {
  const boss = game.boss;
  if (!boss) {
    return;
  }
  ctx.save();
  ctx.translate(boss.x + boss.w / 2, boss.y + boss.h / 2);
  if (boss.inv > 0 && Math.floor(boss.inv * 20) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }
  ctx.fillStyle = boss.curl ? "#3aa65a" : "#2f9f5b";
  ctx.fillRect(-boss.w / 2, -boss.h / 2 + 12, boss.w, boss.h - 12);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(-boss.w / 2 + 10, -boss.h / 2, boss.w - 20, 30);
  ctx.fillStyle = "#d7dde8";
  for (let x = -28; x <= 28; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, -boss.h / 2 - 16);
    ctx.lineTo(x + 11, -boss.h / 2 + 4);
    ctx.lineTo(x - 11, -boss.h / 2 + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#14243b";
  ctx.fillRect(-23, -7, 8, 8);
  ctx.fillRect(15, -7, 8, 8);
  ctx.restore();

  ctx.fillStyle = "rgba(20, 36, 59, 0.82)";
  ctx.fillRect(260, 18, 440, 22);
  ctx.fillStyle = "#ed4b4b";
  ctx.fillRect(264, 22, 432 * clamp(boss.hp / 10, 0, 1), 14);
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 3;
  ctx.strokeRect(260, 18, 440, 22);
}

function drawTutorialSigns() {
  ctx.save();
  ctx.translate(-game.cameraX, 0);
  drawSign(130, 382, "Arrows move");
  drawSign(420, 382, "X jumps");
  drawSign(700, 382, "Stomp enemies");
  ctx.restore();
}

function drawSign(x, y, text) {
  ctx.fillStyle = "#5b371f";
  ctx.fillRect(x + 34, y + 38, 10, 62);
  ctx.fillStyle = "#fff9e8";
  ctx.fillRect(x, y, 84, 42);
  ctx.strokeStyle = "#14243b";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, 84, 42);
  ctx.fillStyle = "#14243b";
  ctx.font = "bold 11px Trebuchet MS, Arial";
  ctx.textAlign = "center";
  ctx.fillText(text, x + 42, y + 25);
}

function pixelCircle(x, y, radius, block) {
  for (let py = -radius; py <= radius; py += block) {
    for (let px = -radius; px <= radius; px += block) {
      if (px * px + py * py <= radius * radius) {
        ctx.fillRect(x + px, y + py, block, block);
      }
    }
  }
}

function puff(x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    game.particles.push({
      x,
      y,
      vx: -120 + Math.random() * 240,
      vy: -220 + Math.random() * 160,
      life: 0.42 + Math.random() * 0.28,
      color,
    });
  }
}

function updateParticles(dt) {
  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 680 * dt;
    p.life -= dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
}

function drawParticles() {
  for (const p of game.particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 6, 6);
  }
}

function platformBelow(x, minY) {
  const candidates = game.platforms
    .filter((p) => x >= p.x + 20 && x <= p.x + p.w - 20 && p.y >= minY)
    .sort((a, b) => a.y - b.y);
  return candidates[candidates.length - 1];
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function makeRng(seed) {
  let t = seed >>> 0;
  return function rng() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function randPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function showOverlay(kicker, title, text) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlay.classList.remove("hidden");
}

function updateHud() {
  const player = game.player;
  stageLabel.textContent = stages[game.stageIndex].id;
  livesLabel.textContent = game.lives;
  scoreLabel.textContent = game.score;
  timeLabel.textContent = Math.max(0, Math.ceil(game.time));
  powerLabel.textContent = player.starTimer > 0 ? "Star" : player.power || "None";
}

function updateButtons() {
  startButton.textContent = game.screen === "paused" ? "Resume" : "Start";
  pauseButton.disabled = game.screen !== "running";
}

startButton.addEventListener("click", () => {
  if (game.screen === "paused") {
    resumeGame();
  } else if (game.screen === "gameOver" || game.screen === "victory") {
    resetGame();
  } else {
    beginGame();
  }
});

pauseButton.addEventListener("click", pauseGame);
resetButton.addEventListener("click", resetGame);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowleft", "arrowright", " ", "x"].includes(key)) {
    event.preventDefault();
  }
  if (event.key === "ArrowLeft") {
    keys.left = true;
  }
  if (event.key === "ArrowRight") {
    keys.right = true;
  }
  if (key === "x") {
    jumpQueued = true;
  }
  if (key === "c") {
    fireQueued = true;
  }
  if (event.key === "Enter") {
    beginGame();
  }
  if (event.key === " ") {
    if (game.screen === "running") {
      pauseGame();
    } else if (game.screen === "paused") {
      resumeGame();
    } else {
      beginGame();
    }
  }
  if (event.key === "Escape") {
    pauseGame();
  }
});

window.addEventListener("keyup", (event) => {
  if (event.key === "ArrowLeft") {
    keys.left = false;
  }
  if (event.key === "ArrowRight") {
    keys.right = false;
  }
});

window.addEventListener("blur", () => {
  keys.left = false;
  keys.right = false;
  if (game.screen === "running") {
    pauseGame();
  }
});

document.querySelectorAll("[data-hold]").forEach((button) => {
  const action = button.dataset.hold;
  const set = (pressed) => {
    if (action === "left") {
      keys.left = pressed;
    }
    if (action === "right") {
      keys.right = pressed;
    }
    if (action === "jump" && pressed) {
      jumpQueued = true;
    }
  };
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    set(true);
  });
  button.addEventListener("pointerup", () => set(false));
  button.addEventListener("pointerleave", () => set(false));
  button.addEventListener("pointercancel", () => set(false));
});
