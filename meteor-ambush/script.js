const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.querySelector("#score");
const bestScoreEl = document.querySelector("#bestScore");
const overlay = document.querySelector("#overlay");
const overlayKicker = document.querySelector("#overlayKicker");
const overlayTitle = document.querySelector("#overlayTitle");
const overlayText = document.querySelector("#overlayText");
const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");
const resetButton = document.querySelector("#resetButton");

const STORAGE_KEY = "meteor-ambush-best-score";
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const SAFE_ZONE_HEIGHT = 54;
const MAX_METEOROIDS = 3;
const ALIEN_UNLOCK_SCORE = 30;
const BOSS_UNLOCK_SCORE = 70;
const BOSS_HEALTH = 50;
const INTRO_STORY =
  "it has been a 100 years. the gloombies, who wake up every 100 years, have began their ambush. i was one of the astronauts who were in charge of vanquishing them today, in the year 2367.";
const ALIEN_STORY = "now, lets face the aliens!";
const BOSS_STORY = "oh no! they have teamed up!";
const VICTORY_STORY = "well, that wasnt such a bad shift!";

const rocket = {
  x: WIDTH / 2 - 34,
  y: HEIGHT - SAFE_ZONE_HEIGHT - 88,
  width: 68,
  height: 96,
  speed: 540,
};

const stars = Array.from({ length: 132 }, () => ({
  x: random(0, WIDTH),
  y: random(0, HEIGHT),
  radius: random(0.7, 2.2),
  speed: random(14, 44),
  alpha: random(0.35, 0.95),
}));

let score = 0;
let bestScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
let meteoroids = [];
let lasers = [];
let enemyLasers = [];
let alien = null;
let boss = null;
let bossStarted = false;
let alienIntroPlayed = false;
let gameState = "ready";
let lastFrameTime = 0;
let spawnTimer = 0;
let alienTimer = 2.6;
let laserCooldown = 0;
let bossLaserTimer = 1.8;
let cutsceneTimer = 0;
let victoryTimer = 0;
let dangerPulse = 0;
let keys = {
  left: false,
  right: false,
};

bestScoreEl.textContent = bestScore;
updateButtons();
drawScene();

function startGame() {
  if (["running", "intro", "alienIntro", "bossIntro", "victory"].includes(gameState)) {
    return;
  }

  if (gameState === "ready" || gameState === "gameOver" || gameState === "won") {
    resetGameData();
  }

  startIntroCutscene();
}

function beginGameplay() {
  gameState = "running";
  lastFrameTime = performance.now();
  overlay.classList.add("hidden");
  updateButtons();
  requestAnimationFrame(gameLoop);
}

function pauseGame() {
  if (gameState !== "running") {
    return;
  }

  gameState = "paused";
  showOverlay("Paused", "Hold position", "Press Space or Start to continue.");
  updateButtons();
}

function resumeGame() {
  if (gameState !== "paused") {
    return;
  }

  gameState = "running";
  lastFrameTime = performance.now();
  overlay.classList.add("hidden");
  updateButtons();
  requestAnimationFrame(gameLoop);
}

function resetGame() {
  resetGameData();
  gameState = "ready";
  showOverlay("Ready?", "Survive the ambush", "Press Enter or Start to begin.");
  updateButtons();
  drawScene();
}

function resetGameData() {
  score = 0;
  meteoroids = [];
  lasers = [];
  enemyLasers = [];
  alien = null;
  boss = null;
  bossStarted = false;
  alienIntroPlayed = false;
  spawnTimer = 0;
  alienTimer = 2.6;
  laserCooldown = 0;
  bossLaserTimer = 1.8;
  cutsceneTimer = 0;
  victoryTimer = 0;
  dangerPulse = 0;
  rocket.x = WIDTH / 2 - rocket.width / 2;
  rocket.y = HEIGHT - SAFE_ZONE_HEIGHT - 88;
  keys.left = false;
  keys.right = false;
  scoreEl.textContent = score;
}

function endGame(message = "Final score") {
  gameState = "gameOver";
  bestScore = Math.max(bestScore, score);
  localStorage.setItem(STORAGE_KEY, String(bestScore));
  bestScoreEl.textContent = bestScore;
  showOverlay("Mission Lost", `${message}: ${score}`, "Press Enter to fly again.");
  updateButtons();
}

function startIntroCutscene() {
  gameState = "intro";
  cutsceneTimer = 0;
  rocket.x = WIDTH / 2 - rocket.width / 2;
  rocket.y = HEIGHT - SAFE_ZONE_HEIGHT - 88;
  overlay.classList.add("hidden");
  updateButtons();
  lastFrameTime = performance.now();
  requestAnimationFrame(cutsceneLoop);
}

function startAlienIntroCutscene() {
  gameState = "alienIntro";
  alienIntroPlayed = true;
  cutsceneTimer = 0;
  meteoroids = [];
  lasers = [];
  enemyLasers = [];
  alienTimer = 0.7;
  overlay.classList.add("hidden");
  updateButtons();
  lastFrameTime = performance.now();
  requestAnimationFrame(cutsceneLoop);
}

function startBossIntroCutscene() {
  gameState = "bossIntro";
  cutsceneTimer = 0;
  overlay.classList.add("hidden");
  updateButtons();
  lastFrameTime = performance.now();
  requestAnimationFrame(cutsceneLoop);
}

function cutsceneLoop(timestamp) {
  if (!["intro", "alienIntro", "bossIntro"].includes(gameState)) {
    return;
  }

  const delta = Math.min((timestamp - lastFrameTime) / 1000, 0.032);
  lastFrameTime = timestamp;
  cutsceneTimer += delta;
  updateStars(delta * 2.6);
  drawScene();

  if (gameState === "intro") {
    drawCutsceneText(INTRO_STORY, 28, 820);

    if (cutsceneTimer >= 7.2) {
      beginGameplay();
      return;
    }
  }

  if (gameState === "alienIntro") {
    drawCutsceneText(ALIEN_STORY, 44, 620);

    if (cutsceneTimer >= 2.15) {
      beginGameplay();
      return;
    }
  }

  if (gameState === "bossIntro") {
    drawCutsceneText(BOSS_STORY, 44, 620);

    if (cutsceneTimer >= 2.4) {
      beginGameplay();
      return;
    }
  }

  requestAnimationFrame(cutsceneLoop);
}

function gameLoop(timestamp) {
  if (gameState !== "running") {
    return;
  }

  const delta = Math.min((timestamp - lastFrameTime) / 1000, 0.032);
  lastFrameTime = timestamp;

  updateRocket(delta);
  updateStars(delta);
  updateSpawning(delta);
  updateMeteoroids(delta);
  updateLasers(delta);

  if (gameState !== "running") {
    return;
  }

  updateEnemyLasers(delta);
  updateAlien(delta);
  updateBoss(delta);
  drawScene();

  if (gameState === "running") {
    requestAnimationFrame(gameLoop);
  }
}

function updateRocket(delta) {
  const direction = Number(keys.right) - Number(keys.left);
  rocket.x += direction * rocket.speed * delta;
  rocket.x = clamp(rocket.x, 16, WIDTH - rocket.width - 16);
}

function updateStars(delta) {
  for (const star of stars) {
    star.y += star.speed * delta;

    if (star.y > HEIGHT + star.radius) {
      star.x = random(0, WIDTH);
      star.y = -star.radius;
    }
  }
}

function updateSpawning(delta) {
  if (bossStarted) {
    return;
  }

  spawnTimer -= delta;

  if (spawnTimer > 0 || meteoroids.length >= MAX_METEOROIDS) {
    return;
  }

  meteoroids.push(createTargetedMeteoroid());
  spawnTimer = meteoroids.length === 1 ? random(0.46, 0.76) : random(0.62, 0.96);
}

function createTargetedMeteoroid() {
  const baseSpeed = 210 + Math.min(score * 7.2, 190);
  const activeMeteoroid = meteoroids[0];
  const radius = random(31, 45);
  const rocketCenter = rocket.x + rocket.width / 2;
  const offset = random(-145, 145);
  let x = clamp(rocketCenter + offset, radius + 24, WIDTH - radius - 24);
  const y = -radius - random(16, 46);
  let speed = baseSpeed + random(-8, 28);
  let drift = (rocketCenter - x) * random(0.12, 0.22);

  if (activeMeteoroid) {
    const minX = radius + 24;
    const maxX = WIDTH - radius - 24;
    const activeTooNear = Math.abs(activeMeteoroid.x - x) < rocket.width * 1.65;

    if (activeTooNear) {
      x = activeMeteoroid.x < WIDTH / 2
        ? random(WIDTH * 0.56, maxX)
        : random(minX, WIDTH * 0.44);
    }

    speed = Math.max(190, activeMeteoroid.speed - random(8, 22));
    drift = clamp((rocketCenter - x) * random(0.1, 0.18), -38, 38);
  }

  return {
    x,
    y,
    radius,
    speed,
    drift,
    rotation: random(0, Math.PI * 2),
    spin: random(-1.6, 1.6),
    craters: Array.from({ length: 6 }, () => ({
      angle: random(0, Math.PI * 2),
      distance: random(0.12, 0.58),
      radius: random(0.09, 0.2),
    })),
  };
}

function updateMeteoroids(delta) {
  for (const meteoroid of meteoroids) {
    meteoroid.y += meteoroid.speed * delta;
    meteoroid.x += meteoroid.drift * delta;
    meteoroid.rotation += meteoroid.spin * delta;
  }

  for (let index = meteoroids.length - 1; index >= 0; index -= 1) {
    const meteoroid = meteoroids[index];

    if (hitsRocketCircle(meteoroid.x, meteoroid.y, meteoroid.radius * 0.84)) {
      dangerPulse = 1;
      drawScene();
      endGame("Rocket destroyed");
      return;
    }

    if (meteoroid.y - meteoroid.radius > HEIGHT) {
      meteoroids.splice(index, 1);
      addScore(1);

      if (gameState !== "running" || bossStarted) {
        return;
      }
    }
  }
}

function updateLasers(delta) {
  laserCooldown = Math.max(0, laserCooldown - delta);

  for (const laser of lasers) {
    laser.y -= laser.speed * delta;
    laser.life -= delta;
  }

  for (let index = lasers.length - 1; index >= 0; index -= 1) {
    if (lasers[index].y < -20 || lasers[index].life <= 0) {
      lasers.splice(index, 1);
    }
  }

  if (boss) {
    for (let index = lasers.length - 1; index >= 0; index -= 1) {
      const laser = lasers[index];

      if (laserHitsBox(laser, boss)) {
        lasers.splice(index, 1);
        boss.hp -= 1;
        boss.hitFlash = 0.12;

        if (boss.hp <= 0) {
          startVictoryCutscene();
        }

        return;
      }
    }
  }

  if (alien) {
    for (let index = lasers.length - 1; index >= 0; index -= 1) {
      const laser = lasers[index];

      if (laserHitsBox(laser, alien)) {
        lasers.splice(index, 1);
        alien.hp -= 1;
        alien.hitFlash = 0.16;

        if (alien.hp <= 0) {
          addScore(3);
          alien = null;
          alienTimer = random(2.4, 4.0);
        }

        break;
      }
    }
  }
}

function updateEnemyLasers(delta) {
  for (const laser of enemyLasers) {
    laser.y += laser.speed * delta;
    laser.x += laser.drift * delta;
    laser.life -= delta;
  }

  for (let index = enemyLasers.length - 1; index >= 0; index -= 1) {
    const laser = enemyLasers[index];

    if (hitsRocketCircle(laser.x, laser.y, laser.radius)) {
      dangerPulse = 1;
      drawScene();
      endGame("Laser strike");
      return;
    }

    if (laser.y > HEIGHT + 30 || laser.life <= 0) {
      enemyLasers.splice(index, 1);
    }
  }
}

function updateAlien(delta) {
  if (bossStarted || score < ALIEN_UNLOCK_SCORE) {
    return;
  }

  if (!alien) {
    alienTimer -= delta;

    if (alienTimer <= 0) {
      alien = createAlien();
    }

    return;
  }

  const rocketCenter = rocket.x + rocket.width / 2;
  alien.y += alien.speed * delta;
  alien.x += clamp(rocketCenter - alien.x, -alien.sideSpeed, alien.sideSpeed) * delta;
  alien.wobble += delta * 3.5;
  alien.hitFlash = Math.max(0, alien.hitFlash - delta);

  if (hitsRocketCircle(alien.x, alien.y + 12, 34)) {
    dangerPulse = 1;
    drawScene();
    endGame("Alien collision");
    return;
  }

  if (alien.y > HEIGHT + 42) {
    dangerPulse = 1;
    drawScene();
    endGame("Alien breach");
  }
}

function createAlien() {
  return {
    x: clamp(rocket.x + rocket.width / 2 + random(-120, 120), 84, WIDTH - 84),
    y: -62,
    width: 118,
    height: 58,
    speed: 82 + Math.min(score * 2.2, 54),
    sideSpeed: 74 + Math.min(score * 1.5, 36),
    hp: 3,
    hitFlash: 0,
    wobble: random(0, Math.PI * 2),
  };
}

function updateBoss(delta) {
  if (!boss) {
    return;
  }

  const targetY = 84;
  boss.y += clamp(targetY - boss.y, -boss.enterSpeed, boss.enterSpeed) * delta;
  boss.x += boss.direction * boss.speed * delta;
  boss.hitFlash = Math.max(0, boss.hitFlash - delta);
  bossLaserTimer -= delta;

  if (boss.x < boss.width / 2 + 28 || boss.x > WIDTH - boss.width / 2 - 28) {
    boss.direction *= -1;
  }

  if (bossLaserTimer <= 0) {
    fireBossLasers();
    bossLaserTimer = random(0.72, 1.08);
  }
}

function createBoss() {
  return {
    x: WIDTH / 2,
    y: -92,
    width: 260,
    height: 116,
    hp: BOSS_HEALTH,
    maxHp: BOSS_HEALTH,
    speed: 86,
    enterSpeed: 118,
    direction: Math.random() > 0.5 ? 1 : -1,
    hitFlash: 0,
  };
}

function startBossFight() {
  bossStarted = true;
  boss = createBoss();
  alien = null;
  meteoroids = [];
  lasers = [];
  enemyLasers = [];
  bossLaserTimer = 1.25;
  dangerPulse = 1;
  startBossIntroCutscene();
}

function startVictoryCutscene() {
  boss = null;
  alien = null;
  meteoroids = [];
  lasers = [];
  enemyLasers = [];
  victoryTimer = 0;
  gameState = "victory";
  updateButtons();
  requestAnimationFrame(victoryLoop);
}

function victoryLoop(timestamp) {
  if (gameState !== "victory") {
    return;
  }

  const delta = Math.min((timestamp - lastFrameTime) / 1000, 0.032);
  lastFrameTime = timestamp;
  victoryTimer += delta;

  updateStars(delta * 4.6);
  rocket.x += (WIDTH / 2 - rocket.width / 2 - rocket.x) * 2.8 * delta;
  rocket.y -= (260 + victoryTimer * 120) * delta;
  drawScene();
  drawCutsceneText(VICTORY_STORY, 44, 680);

  if (victoryTimer < 2.8) {
    requestAnimationFrame(victoryLoop);
    return;
  }

  gameState = "won";
  bestScore = Math.max(bestScore, score);
  localStorage.setItem(STORAGE_KEY, String(bestScore));
  bestScoreEl.textContent = bestScore;
  showOverlay("Victory", "Congratulations!", "The rocket escaped the ambush.");
  updateButtons();
}

function fireBossLasers() {
  if (!boss) {
    return;
  }

  const rocketCenter = rocket.x + rocket.width / 2;
  const aimDrift = clamp((rocketCenter - boss.x) * 0.18, -70, 70);
  const ports = [-70, 0, 70];

  for (const port of ports) {
    enemyLasers.push({
      x: boss.x + port,
      y: boss.y + boss.height / 2 - 4,
      speed: random(245, 305),
      drift: port === 0 ? aimDrift : aimDrift * 0.45 + port * 0.1,
      radius: 9,
      life: 2.3,
    });
  }
}

function fireLaser() {
  if (gameState !== "running" || laserCooldown > 0) {
    return;
  }

  lasers.push({
    x: rocket.x + rocket.width / 2,
    y: rocket.y + 8,
    speed: 720,
    life: 0.9,
  });
  laserCooldown = 0.18;
}

function addScore(points) {
  score += points;
  scoreEl.textContent = score;

  if (score >= BOSS_UNLOCK_SCORE && !bossStarted) {
    startBossFight();
    return;
  }

  if (score >= ALIEN_UNLOCK_SCORE && !alienIntroPlayed && !bossStarted) {
    startAlienIntroCutscene();
  }
}

function hitsRocketCircle(x, y, radius) {
  const rocketCenterX = rocket.x + rocket.width / 2;
  const rocketCenterY = rocket.y + rocket.height / 2;
  const rocketHitRadius = 31;
  const dx = x - rocketCenterX;
  const dy = y - rocketCenterY;

  return Math.hypot(dx, dy) < rocketHitRadius + radius;
}

function laserHitsBox(laser, target) {
  return (
    laser.x >= target.x - target.width / 2 &&
    laser.x <= target.x + target.width / 2 &&
    laser.y >= target.y - target.height / 2 &&
    laser.y <= target.y + target.height / 2
  );
}

function drawScene() {
  drawBackground();
  drawMeteoroids();
  drawBoss();
  drawAlien();
  drawEnemyLasers();
  drawLasers();
  drawRocket();
  drawDangerFrame();
}

function drawBackground() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  const spaceGradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  spaceGradient.addColorStop(0, "#050716");
  spaceGradient.addColorStop(0.52, "#111332");
  spaceGradient.addColorStop(1, "#05050d");
  ctx.fillStyle = spaceGradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "rgba(126, 232, 255, 0.08)";
  ctx.beginPath();
  ctx.ellipse(156, 128, 160, 54, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 91, 96, 0.09)";
  ctx.beginPath();
  ctx.ellipse(730, 160, 130, 44, 0.34, 0, Math.PI * 2);
  ctx.fill();

  drawStars();
  drawPlanet();
  drawFlightLane();

  if (score >= BOSS_UNLOCK_SCORE) {
    ctx.fillStyle = "rgba(255, 204, 102, 0.12)";
    ctx.fillRect(0, 0, WIDTH, 82);
  } else if (score >= ALIEN_UNLOCK_SCORE) {
    ctx.fillStyle = "rgba(255, 91, 96, 0.12)";
    ctx.fillRect(0, 0, WIDTH, 66);
  }
}

function drawStars() {
  for (const star of stars) {
    ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlanet() {
  ctx.save();
  ctx.translate(92, 420);
  ctx.fillStyle = "#4d3da1";
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 204, 102, 0.7)";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(0, 0, 106, 24, -0.2, 0.15, Math.PI * 1.15);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  ctx.beginPath();
  ctx.arc(-24, -26, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFlightLane() {
  ctx.fillStyle = "rgba(126, 232, 255, 0.1)";
  ctx.fillRect(0, HEIGHT - SAFE_ZONE_HEIGHT, WIDTH, SAFE_ZONE_HEIGHT);

  ctx.strokeStyle = "rgba(126, 232, 255, 0.25)";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 14]);
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT - SAFE_ZONE_HEIGHT);
  ctx.lineTo(WIDTH, HEIGHT - SAFE_ZONE_HEIGHT);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawMeteoroids() {
  for (const meteoroid of meteoroids) {
    ctx.save();
    ctx.translate(meteoroid.x, meteoroid.y);
    ctx.rotate(meteoroid.rotation);

    ctx.fillStyle = "rgba(255, 91, 96, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, meteoroid.radius + 15, meteoroid.radius, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#5d554f";
    ctx.beginPath();
    for (let i = 0; i < 13; i += 1) {
      const angle = (Math.PI * 2 * i) / 13;
      const rough = i % 2 === 0 ? 1 : 0.78;
      const px = Math.cos(angle) * meteoroid.radius * rough;
      const py = Math.sin(angle) * meteoroid.radius * rough;

      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#2c2927";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = "#87766b";
    ctx.beginPath();
    ctx.arc(-meteoroid.radius * 0.25, -meteoroid.radius * 0.26, meteoroid.radius * 0.34, 0, Math.PI * 2);
    ctx.arc(meteoroid.radius * 0.24, meteoroid.radius * 0.12, meteoroid.radius * 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#383330";
    for (const crater of meteoroid.craters) {
      const cx = Math.cos(crater.angle) * meteoroid.radius * crater.distance;
      const cy = Math.sin(crater.angle) * meteoroid.radius * crater.distance;
      ctx.beginPath();
      ctx.arc(cx, cy, meteoroid.radius * crater.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(255, 211, 126, 0.56)";
    ctx.beginPath();
    ctx.ellipse(-meteoroid.radius * 0.36, -meteoroid.radius * 0.42, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawAlien() {
  if (!alien) {
    return;
  }

  ctx.save();
  ctx.translate(alien.x, alien.y + Math.sin(alien.wobble) * 5);

  if (alien.hitFlash > 0) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 78, 42, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#56d89f";
  ctx.beginPath();
  ctx.ellipse(0, 0, alien.width / 2, alien.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#163d38";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = "#2a325d";
  ctx.beginPath();
  ctx.ellipse(0, -14, 42, 18, 0, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = "#9cf6ff";
  ctx.beginPath();
  ctx.arc(-20, -4, 8, 0, Math.PI * 2);
  ctx.arc(0, -7, 9, 0, Math.PI * 2);
  ctx.arc(20, -4, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffcc66";
  for (let i = 0; i < alien.hp; i += 1) {
    ctx.fillRect(-22 + i * 18, alien.height / 2 + 8, 12, 6);
  }

  ctx.fillStyle = "rgba(86, 216, 159, 0.36)";
  ctx.beginPath();
  ctx.moveTo(-32, alien.height / 2);
  ctx.lineTo(0, alien.height / 2 + 42);
  ctx.lineTo(32, alien.height / 2);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawBoss() {
  if (!boss) {
    return;
  }

  ctx.save();
  ctx.translate(boss.x, boss.y);

  if (boss.hitFlash > 0) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 0, boss.width * 0.58, boss.height * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(255, 91, 96, 0.18)";
  ctx.beginPath();
  ctx.ellipse(0, 14, boss.width * 0.64, boss.height * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#6c54c8";
  ctx.beginPath();
  ctx.ellipse(0, 0, boss.width / 2, boss.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#332b68";
  ctx.beginPath();
  ctx.ellipse(0, -20, boss.width * 0.34, boss.height * 0.28, 0, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = "#56d89f";
  ctx.beginPath();
  ctx.moveTo(-boss.width * 0.34, 4);
  ctx.lineTo(-boss.width * 0.68, 40);
  ctx.lineTo(-boss.width * 0.28, 36);
  ctx.closePath();
  ctx.moveTo(boss.width * 0.34, 4);
  ctx.lineTo(boss.width * 0.68, 40);
  ctx.lineTo(boss.width * 0.28, 36);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#171533";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, boss.width / 2, boss.height / 2, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#9cf6ff";
  for (const offset of [-66, -33, 0, 33, 66]) {
    ctx.beginPath();
    ctx.arc(offset, -2, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#ffcc66";
  for (const offset of [-70, 0, 70]) {
    ctx.beginPath();
    ctx.arc(offset, boss.height / 2 - 12, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  drawBossHealthBar();
}

function drawBossHealthBar() {
  const width = 420;
  const height = 16;
  const x = WIDTH / 2 - width / 2;
  const y = 18;
  const fillWidth = width * clamp(boss.hp / boss.maxHp, 0, 1);

  ctx.fillStyle = "rgba(5, 7, 19, 0.72)";
  ctx.fillRect(x - 5, y - 5, width + 10, height + 10);

  ctx.fillStyle = "#2a203b";
  ctx.fillRect(x, y, width, height);

  ctx.fillStyle = "#ff5b60";
  ctx.fillRect(x, y, fillWidth, height);

  ctx.strokeStyle = "#ffcc66";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, width, height);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 14px Trebuchet MS, Arial";
  ctx.textAlign = "center";
  ctx.fillText(`Boss HP ${boss.hp}/${boss.maxHp}`, WIDTH / 2, y + 34);
}

function drawEnemyLasers() {
  for (const laser of enemyLasers) {
    ctx.strokeStyle = "rgba(255, 91, 96, 0.34)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(laser.x, laser.y - 14);
    ctx.lineTo(laser.x, laser.y + 18);
    ctx.stroke();

    ctx.strokeStyle = "#ffcc66";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(laser.x, laser.y - 10);
    ctx.lineTo(laser.x, laser.y + 18);
    ctx.stroke();
  }
}

function drawLasers() {
  for (const laser of lasers) {
    ctx.strokeStyle = "rgba(126, 232, 255, 0.32)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(laser.x, laser.y + 14);
    ctx.lineTo(laser.x, laser.y - 18);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(laser.x, laser.y + 10);
    ctx.lineTo(laser.x, laser.y - 18);
    ctx.stroke();
  }
}

function drawRocket() {
  ctx.save();
  ctx.translate(rocket.x + rocket.width / 2, rocket.y + rocket.height / 2);

  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.ellipse(0, rocket.height / 2 + 7, rocket.width * 0.48, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f2f6ff";
  ctx.beginPath();
  ctx.moveTo(0, -rocket.height / 2);
  ctx.quadraticCurveTo(rocket.width * 0.42, -rocket.height * 0.2, rocket.width * 0.3, rocket.height * 0.28);
  ctx.lineTo(rocket.width * 0.18, rocket.height * 0.46);
  ctx.lineTo(-rocket.width * 0.18, rocket.height * 0.46);
  ctx.lineTo(-rocket.width * 0.3, rocket.height * 0.28);
  ctx.quadraticCurveTo(-rocket.width * 0.42, -rocket.height * 0.2, 0, -rocket.height / 2);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#20243f";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = "#ff5b60";
  ctx.beginPath();
  ctx.moveTo(0, -rocket.height / 2);
  ctx.quadraticCurveTo(18, -31, 14, -15);
  ctx.lineTo(-14, -15);
  ctx.quadraticCurveTo(-18, -31, 0, -rocket.height / 2);
  ctx.fill();

  ctx.fillStyle = "#7ee8ff";
  ctx.beginPath();
  ctx.arc(0, -9, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#20243f";
  ctx.beginPath();
  ctx.arc(0, -9, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffcc66";
  ctx.beginPath();
  ctx.moveTo(-rocket.width * 0.2, rocket.height * 0.22);
  ctx.lineTo(-rocket.width * 0.5, rocket.height * 0.45);
  ctx.lineTo(-rocket.width * 0.18, rocket.height * 0.44);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(rocket.width * 0.2, rocket.height * 0.22);
  ctx.lineTo(rocket.width * 0.5, rocket.height * 0.45);
  ctx.lineTo(rocket.width * 0.18, rocket.height * 0.44);
  ctx.closePath();
  ctx.fill();

  if (gameState === "running" || gameState === "victory" || gameState === "intro") {
    ctx.fillStyle = "#ff5b60";
    ctx.beginPath();
    ctx.moveTo(-13, rocket.height * 0.46);
    ctx.lineTo(0, rocket.height * 0.78 + random(-5, 5));
    ctx.lineTo(13, rocket.height * 0.46);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffcc66";
    ctx.beginPath();
    ctx.moveTo(-7, rocket.height * 0.46);
    ctx.lineTo(0, rocket.height * 0.66 + random(-3, 3));
    ctx.lineTo(7, rocket.height * 0.46);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawDangerFrame() {
  if (dangerPulse <= 0) {
    return;
  }

  ctx.strokeStyle = `rgba(255, 91, 96, ${dangerPulse})`;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, WIDTH - 10, HEIGHT - 10);
  dangerPulse = Math.max(0, dangerPulse - 0.12);
}

function drawCutsceneText(text, y, maxWidth) {
  ctx.font = "bold 19px Trebuchet MS, Arial";
  const lines = wrapText(text, maxWidth);
  const lineHeight = 24;
  const boxWidth = maxWidth + 40;
  const boxHeight = lines.length * lineHeight + 30;
  const x = WIDTH / 2 - boxWidth / 2;

  ctx.fillStyle = "rgba(5, 7, 19, 0.76)";
  ctx.fillRect(x, y - 10, boxWidth, boxHeight);

  ctx.strokeStyle = "rgba(255, 204, 102, 0.82)";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y - 10, boxWidth, boxHeight);

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  lines.forEach((line, index) => {
    ctx.fillText(line, WIDTH / 2, y + 5 + index * lineHeight);
  });
}

function wrapText(text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    const width = ctx.measureText(testLine).width;

    if (width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  }

  if (line) {
    lines.push(line);
  }

  return lines;
}

function showOverlay(kicker, title, text) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlay.classList.remove("hidden");
}

function updateButtons() {
  startButton.textContent = gameState === "paused" ? "Resume" : "Start";
  pauseButton.disabled = gameState !== "running";
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function random(min, max) {
  return min + Math.random() * (max - min);
}

startButton.addEventListener("click", () => {
  if (gameState === "paused") {
    resumeGame();
    return;
  }

  startGame();
});

pauseButton.addEventListener("click", pauseGame);
resetButton.addEventListener("click", resetGame);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if ([" ", "arrowleft", "arrowright"].includes(key)) {
    event.preventDefault();
  }

  if (event.key === "ArrowLeft" || key === "a") {
    keys.left = true;
  }

  if (event.key === "ArrowRight" || key === "d") {
    keys.right = true;
  }

  if (key === "x") {
    fireLaser();
  }

  if (event.key === " ") {
    if (gameState === "running") {
      pauseGame();
    } else if (gameState === "paused") {
      resumeGame();
    } else {
      startGame();
    }
  }

  if (event.key === "Enter") {
    startGame();
  }

  if (event.key === "Escape") {
    pauseGame();
  }

  if (key === "r") {
    resetGame();
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();

  if (event.key === "ArrowLeft" || key === "a") {
    keys.left = false;
  }

  if (event.key === "ArrowRight" || key === "d") {
    keys.right = false;
  }
});

window.addEventListener("blur", () => {
  keys.left = false;
  keys.right = false;

  if (gameState === "running") {
    pauseGame();
  }
});
