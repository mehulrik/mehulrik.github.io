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

const STORAGE_KEY = "apple-catcher-best-score";
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GROUND_HEIGHT = 58;
const MAX_APPLES = 2;

const basket = {
  x: WIDTH / 2 - 60,
  y: HEIGHT - GROUND_HEIGHT - 50,
  width: 120,
  height: 58,
  speed: 470,
};

let score = 0;
let bestScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
let apples = [];
let gameState = "ready";
let lastFrameTime = 0;
let spawnTimer = 0;
let keys = {
  left: false,
  right: false,
};

bestScoreEl.textContent = bestScore;
updateButtons();
drawScene();

function startGame() {
  if (gameState === "running") {
    return;
  }

  if (gameState === "ready" || gameState === "gameOver") {
    resetGameData();
  }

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
  showOverlay("Paused", "Take a breath", "Press Space or Start to continue.");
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
  showOverlay("Ready?", "Catch every apple", "Press Enter or Start to begin.");
  updateButtons();
  drawScene();
}

function resetGameData() {
  score = 0;
  apples = [];
  spawnTimer = 0;
  basket.x = WIDTH / 2 - basket.width / 2;
  keys.left = false;
  keys.right = false;
  scoreEl.textContent = score;
}

function endGame() {
  gameState = "gameOver";
  bestScore = Math.max(bestScore, score);
  localStorage.setItem(STORAGE_KEY, String(bestScore));
  bestScoreEl.textContent = bestScore;
  showOverlay("Game Over", `Final score: ${score}`, "Press Enter to play again.");
  updateButtons();
}

function gameLoop(timestamp) {
  if (gameState !== "running") {
    return;
  }

  const delta = Math.min((timestamp - lastFrameTime) / 1000, 0.032);
  lastFrameTime = timestamp;

  updateBasket(delta);
  updateSpawning(delta);
  updateApples(delta);
  drawScene();

  if (gameState === "running") {
    requestAnimationFrame(gameLoop);
  }
}

function updateBasket(delta) {
  const direction = Number(keys.right) - Number(keys.left);
  basket.x += direction * basket.speed * delta;
  basket.x = clamp(basket.x, 14, WIDTH - basket.width - 14);
}

function updateSpawning(delta) {
  spawnTimer -= delta;

  if (spawnTimer > 0 || apples.length >= MAX_APPLES) {
    return;
  }

  apples.push(createFairApple());
  spawnTimer = apples.length === 1 ? random(0.8, 1.12) : random(0.95, 1.4);
}

function createFairApple() {
  const baseSpeed = 145 + Math.min(score * 5.5, 155);
  const activeApple = apples[0];
  const radius = random(18, 23);
  let x = random(radius + 24, WIDTH - radius - 24);
  let y = -radius - random(10, 34);
  let speed = baseSpeed + random(-8, 20);

  if (activeApple) {
    const targetGap = basket.width * 1.1;
    const appleFarLeft = activeApple.x < WIDTH / 2;
    const minX = radius + 24;
    const maxX = WIDTH - radius - 24;

    x = appleFarLeft
      ? random(Math.min(activeApple.x + targetGap, maxX - 120), maxX)
      : random(minX, Math.max(activeApple.x - targetGap, minX + 120));

    speed = Math.max(125, activeApple.speed - random(12, 24));
  }

  return {
    x,
    y,
    radius,
    speed,
    rotation: random(-0.35, 0.35),
    wobble: random(0, Math.PI * 2),
  };
}

function updateApples(delta) {
  for (const apple of apples) {
    apple.y += apple.speed * delta;
    apple.wobble += delta * 3;
    apple.x += Math.sin(apple.wobble) * 10 * delta;
  }

  for (let index = apples.length - 1; index >= 0; index -= 1) {
    const apple = apples[index];

    if (isCaught(apple)) {
      apples.splice(index, 1);
      score += 1;
      scoreEl.textContent = score;
      continue;
    }

    if (apple.y + apple.radius >= HEIGHT - GROUND_HEIGHT + 8) {
      drawScene();
      endGame();
      return;
    }
  }
}

function isCaught(apple) {
  const basketTop = basket.y + 12;
  const basketLeft = basket.x + 12;
  const basketRight = basket.x + basket.width - 12;
  const appleBottom = apple.y + apple.radius;

  return (
    appleBottom >= basketTop &&
    apple.y <= basket.y + basket.height * 0.62 &&
    apple.x >= basketLeft &&
    apple.x <= basketRight
  );
}

function drawScene() {
  drawBackground();
  drawApples();
  drawBasket();
}

function drawBackground() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  const skyGradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  skyGradient.addColorStop(0, "#bfe8f7");
  skyGradient.addColorStop(1, "#e8f8ec");
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  drawCloud(90, 74, 1);
  drawCloud(735, 92, 0.82);
  drawTreeLine();

  ctx.fillStyle = "#76bd67";
  ctx.fillRect(0, HEIGHT - GROUND_HEIGHT, WIDTH, GROUND_HEIGHT);

  ctx.fillStyle = "rgba(31, 69, 42, 0.12)";
  for (let x = 14; x < WIDTH; x += 34) {
    ctx.beginPath();
    ctx.ellipse(x, HEIGHT - 18, 18, 5, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCloud(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.arc(0, 12, 24, 0, Math.PI * 2);
  ctx.arc(26, 4, 30, 0, Math.PI * 2);
  ctx.arc(58, 14, 22, 0, Math.PI * 2);
  ctx.rect(-2, 12, 68, 25);
  ctx.fill();
  ctx.restore();
}

function drawTreeLine() {
  for (let x = -30; x < WIDTH + 60; x += 76) {
    ctx.fillStyle = "#5fae61";
    ctx.beginPath();
    ctx.arc(x + 28, HEIGHT - GROUND_HEIGHT - 18, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#4a8e4d";
    ctx.beginPath();
    ctx.arc(x + 58, HEIGHT - GROUND_HEIGHT - 10, 38, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawApples() {
  for (const apple of apples) {
    ctx.save();
    ctx.translate(apple.x, apple.y);
    ctx.rotate(apple.rotation);

    ctx.fillStyle = "rgba(35, 42, 38, 0.18)";
    ctx.beginPath();
    ctx.ellipse(4, apple.radius + 8, apple.radius * 0.86, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#af272c";
    ctx.beginPath();
    ctx.arc(-apple.radius * 0.32, 2, apple.radius * 0.72, 0, Math.PI * 2);
    ctx.arc(apple.radius * 0.32, 2, apple.radius * 0.72, 0, Math.PI * 2);
    ctx.arc(0, apple.radius * 0.12, apple.radius * 0.78, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e4493e";
    ctx.beginPath();
    ctx.arc(-apple.radius * 0.34, -1, apple.radius * 0.62, 0, Math.PI * 2);
    ctx.arc(apple.radius * 0.28, 0, apple.radius * 0.62, 0, Math.PI * 2);
    ctx.arc(0, apple.radius * 0.14, apple.radius * 0.66, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#6a3f24";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-2, -apple.radius * 0.7);
    ctx.quadraticCurveTo(4, -apple.radius - 2, 10, -apple.radius * 1.2);
    ctx.stroke();

    ctx.fillStyle = "#4f9d58";
    ctx.beginPath();
    ctx.ellipse(18, -apple.radius * 0.86, 12, 6, -0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
    ctx.beginPath();
    ctx.ellipse(-apple.radius * 0.34, -apple.radius * 0.22, 6, 10, -0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawBasket() {
  const lipHeight = 16;

  ctx.save();
  ctx.translate(basket.x, basket.y);

  ctx.fillStyle = "rgba(35, 42, 38, 0.2)";
  ctx.beginPath();
  ctx.ellipse(basket.width / 2, basket.height + 7, basket.width * 0.45, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#9b5d35";
  ctx.beginPath();
  ctx.moveTo(12, lipHeight);
  ctx.lineTo(basket.width - 12, lipHeight);
  ctx.lineTo(basket.width - 28, basket.height);
  ctx.lineTo(28, basket.height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#6b3f24";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = "#d28a48";
  for (let x = 26; x < basket.width - 16; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, lipHeight + 3);
    ctx.lineTo(x - 8, basket.height - 2);
    ctx.lineTo(x + 4, basket.height - 2);
    ctx.lineTo(x + 12, lipHeight + 3);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "#f0ad5b";
  ctx.fillRect(8, 4, basket.width - 16, 18);
  ctx.strokeStyle = "#6b3f24";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 4, basket.width - 16, 18);

  ctx.strokeStyle = "#6b3f24";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(20, lipHeight + 30);
  ctx.lineTo(basket.width - 20, lipHeight + 30);
  ctx.stroke();

  ctx.restore();

  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  ctx.fillRect(basket.x + 12, basket.y + 6, basket.width - 24, lipHeight - 2);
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

  if ([" ", "arrowleft", "arrowright"].includes(event.key.toLowerCase())) {
    event.preventDefault();
  }

  if (event.key === "ArrowLeft" || key === "a") {
    keys.left = true;
  }

  if (event.key === "ArrowRight" || key === "d") {
    keys.right = true;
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
