const canvas = document.querySelector("#atomCanvas");
const ctx = canvas.getContext("2d");

const elementSymbolEl = document.querySelector("#elementSymbol");
const elementNameEl = document.querySelector("#elementName");
const chargeReadout = document.querySelector("#chargeReadout");
const massReadout = document.querySelector("#massReadout");
const protonCountEl = document.querySelector("#protonCount");
const neutronCountEl = document.querySelector("#neutronCount");
const electronCountEl = document.querySelector("#electronCount");
const factTitle = document.querySelector("#factTitle");
const factText = document.querySelector("#factText");
const quizFeedback = document.querySelector("#quizFeedback");
const presetButtons = Array.from(document.querySelectorAll(".preset-button"));

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const CENTER = { x: WIDTH / 2, y: HEIGHT / 2 - 8 };

const ELEMENTS = [
  { key: "hydrogen", name: "Hydrogen", symbol: "H", protons: 1, neutrons: 0, electrons: 1 },
  { key: "helium", name: "Helium", symbol: "He", protons: 2, neutrons: 2, electrons: 2 },
  { key: "lithium", name: "Lithium", symbol: "Li", protons: 3, neutrons: 4, electrons: 3 },
  { key: "beryllium", name: "Beryllium", symbol: "Be", protons: 4, neutrons: 5, electrons: 4 },
  { key: "boron", name: "Boron", symbol: "B", protons: 5, neutrons: 6, electrons: 5 },
  { key: "carbon", name: "Carbon", symbol: "C", protons: 6, neutrons: 6, electrons: 6 },
  { key: "nitrogen", name: "Nitrogen", symbol: "N", protons: 7, neutrons: 7, electrons: 7 },
  { key: "oxygen", name: "Oxygen", symbol: "O", protons: 8, neutrons: 8, electrons: 8 },
  { key: "fluorine", name: "Fluorine", symbol: "F", protons: 9, neutrons: 10, electrons: 9 },
  { key: "neon", name: "Neon", symbol: "Ne", protons: 10, neutrons: 10, electrons: 10 },
];

const FACTS = {
  protons: {
    title: "What protons decide",
    text: "The number of protons is the atom's atomic number. Change the protons and you change the element.",
  },
  neutrons: {
    title: "What neutrons change",
    text: "Neutrons add mass. Atoms with the same protons but different neutrons are called isotopes.",
  },
  electrons: {
    title: "What electrons affect",
    text: "Electrons are outside the nucleus. Losing or gaining electrons can make an atom charged.",
  },
};

let atom = {
  protons: 6,
  neutrons: 6,
  electrons: 6,
};

let time = 0;
let lastFrame = performance.now();
let activeFact = "protons";

updateAll();
requestAnimationFrame(animate);

function animate(timestamp) {
  const delta = Math.min((timestamp - lastFrame) / 1000, 0.04);
  lastFrame = timestamp;
  time += delta;
  drawAtom();
  requestAnimationFrame(animate);
}

function updateAll() {
  const element = getElementByProtons(atom.protons);
  const charge = atom.protons - atom.electrons;
  const mass = atom.protons + atom.neutrons;

  elementSymbolEl.textContent = element.symbol;
  elementNameEl.textContent = element.name;
  protonCountEl.textContent = atom.protons;
  neutronCountEl.textContent = atom.neutrons;
  electronCountEl.textContent = atom.electrons;
  massReadout.textContent = `Mass number: ${mass}`;
  chargeReadout.textContent = getChargeText(charge);
  factTitle.textContent = FACTS[activeFact].title;
  factText.textContent = FACTS[activeFact].text;

  presetButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.element === element.key);
  });
}

function getChargeText(charge) {
  if (charge === 0) {
    return "Neutral atom";
  }

  if (charge > 0) {
    return `Positive ion: +${charge}`;
  }

  return `Negative ion: ${charge}`;
}

function getElementByProtons(protons) {
  return ELEMENTS.find((element) => element.protons === protons) || {
    key: "custom",
    name: `Element ${protons}`,
    symbol: "?",
    protons,
    neutrons: atom.neutrons,
    electrons: atom.electrons,
  };
}

function drawAtom() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawBackground();
  drawElectronShells();
  drawElectrons();
  drawNucleus();
  drawLabels();
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  gradient.addColorStop(0, "#f9fcff");
  gradient.addColorStop(0.56, "#e8f4f4");
  gradient.addColorStop(1, "#f6f0dc");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "rgba(41, 120, 181, 0.08)";
  for (let i = 0; i < 28; i += 1) {
    const x = (i * 97 + 43) % WIDTH;
    const y = (i * 151 + 71) % HEIGHT;
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawElectronShells() {
  const shells = getShells(atom.electrons);
  const radii = [132, 210, 284];

  ctx.save();
  ctx.translate(CENTER.x, CENTER.y);

  shells.forEach((count, index) => {
    if (count === 0) {
      return;
    }

    ctx.strokeStyle = "rgba(41, 120, 181, 0.28)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, radii[index], radii[index] * 0.5, index * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(45, 139, 114, 0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, radii[index], radii[index] * 0.5, index * -0.72, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.restore();
}

function drawElectrons() {
  const shells = getShells(atom.electrons);
  const radii = [132, 210, 284];
  let electronIndex = 0;

  ctx.save();
  ctx.translate(CENTER.x, CENTER.y);

  shells.forEach((count, shellIndex) => {
    for (let i = 0; i < count; i += 1) {
      const angle = time * (1.25 - shellIndex * 0.22) + (i / count) * Math.PI * 2;
      const tilt = shellIndex % 2 === 0 ? 0.55 : -0.55;
      const radius = radii[shellIndex];
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius * 0.5;
      const rotated = rotatePoint(x, y, tilt + shellIndex * 0.24);

      drawElectron(rotated.x, rotated.y, electronIndex);
      electronIndex += 1;
    }
  });

  ctx.restore();
}

function drawElectron(x, y, index) {
  ctx.fillStyle = "rgba(23, 35, 44, 0.16)";
  ctx.beginPath();
  ctx.ellipse(x + 5, y + 8, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const glow = ctx.createRadialGradient(x, y, 2, x, y, 22);
  glow.addColorStop(0, "#8fd0ff");
  glow.addColorStop(0.52, "#2978b5");
  glow.addColorStop(1, "rgba(41, 120, 181, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 23, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1d5d8c";
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 16px Segoe UI, Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("-", x, y - 1);

  if (index === 0) {
    ctx.fillStyle = "rgba(29, 93, 140, 0.78)";
    ctx.font = "bold 17px Segoe UI, Arial";
    ctx.fillText("electron", x + 58, y - 20);
  }
}

function drawNucleus() {
  const particles = buildNucleusParticles();
  const nucleusRadius = Math.max(58, Math.min(116, 45 + particles.length * 4.5));

  ctx.save();
  ctx.translate(CENTER.x, CENTER.y);

  const glow = ctx.createRadialGradient(0, 0, 18, 0, 0, nucleusRadius + 52);
  glow.addColorStop(0, "rgba(243, 193, 75, 0.38)");
  glow.addColorStop(0.58, "rgba(217, 75, 75, 0.18)");
  glow.addColorStop(1, "rgba(217, 75, 75, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, nucleusRadius + 54, 0, Math.PI * 2);
  ctx.fill();

  particles.forEach((particle, index) => {
    const ring = Math.floor(Math.sqrt(index));
    const angle = index * 2.399 + time * 0.14;
    const spread = ring * 15 + (index % 3) * 4;
    const x = Math.cos(angle) * spread;
    const y = Math.sin(angle) * spread;

    drawNucleusParticle(x, y, particle);
  });

  ctx.restore();
}

function buildNucleusParticles() {
  const particles = [];

  for (let i = 0; i < atom.protons; i += 1) {
    particles.push("proton");
  }

  for (let i = 0; i < atom.neutrons; i += 1) {
    particles.push("neutron");
  }

  return particles.sort((a, b) => a.localeCompare(b));
}

function drawNucleusParticle(x, y, kind) {
  const color = kind === "proton" ? "#d94b4b" : "#f3c14b";
  const dark = kind === "proton" ? "#a63434" : "#b9851f";
  const mark = kind === "proton" ? "+" : "n";

  ctx.fillStyle = "rgba(23, 35, 44, 0.18)";
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 8, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = dark;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = kind === "proton" ? "#ffffff" : "#44320f";
  ctx.font = "bold 18px Segoe UI, Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(mark, x, y - 1);
}

function drawLabels() {
  const element = getElementByProtons(atom.protons);

  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  roundRect(ctx, 28, 28, 236, 104, 8);
  ctx.fill();

  ctx.fillStyle = "#17232c";
  ctx.font = "900 46px Segoe UI, Arial";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(element.symbol, 48, 82);

  ctx.font = "800 18px Segoe UI, Arial";
  ctx.fillText(element.name, 108, 62);

  ctx.fillStyle = "#5c6970";
  ctx.font = "700 15px Segoe UI, Arial";
  ctx.fillText(`Atomic number: ${atom.protons}`, 108, 88);
  ctx.fillText("Nucleus: protons + neutrons", 48, 114);
}

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function getShells(electrons) {
  const first = Math.min(electrons, 2);
  const second = Math.min(Math.max(electrons - first, 0), 8);
  const third = Math.max(electrons - first - second, 0);

  return [first, second, third];
}

function rotatePoint(x, y, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return {
    x: x * cos - y * sin,
    y: x * sin + y * cos,
  };
}

function setAtom(nextAtom, nextFact = activeFact) {
  atom = {
    protons: clamp(nextAtom.protons, 1, 10),
    neutrons: clamp(nextAtom.neutrons, 0, 14),
    electrons: clamp(nextAtom.electrons, 0, 10),
  };
  activeFact = nextFact;
  quizFeedback.textContent = "";
  quizFeedback.className = "quiz-feedback";
  updateAll();
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

document.addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  const elementKey = event.target.dataset.element;
  const answer = event.target.dataset.answer;

  if (elementKey) {
    const element = ELEMENTS.find((item) => item.key === elementKey);
    setAtom(element, "protons");
  }

  if (action === "protons-down") {
    setAtom({ ...atom, protons: atom.protons - 1 }, "protons");
  }

  if (action === "protons-up") {
    const nextProtons = atom.protons + 1;
    const matchingElement = getElementByProtons(nextProtons);
    setAtom({ protons: nextProtons, neutrons: matchingElement.neutrons ?? atom.neutrons, electrons: atom.electrons }, "protons");
  }

  if (action === "neutrons-down") {
    setAtom({ ...atom, neutrons: atom.neutrons - 1 }, "neutrons");
  }

  if (action === "neutrons-up") {
    setAtom({ ...atom, neutrons: atom.neutrons + 1 }, "neutrons");
  }

  if (action === "electrons-down") {
    setAtom({ ...atom, electrons: atom.electrons - 1 }, "electrons");
  }

  if (action === "electrons-up") {
    setAtom({ ...atom, electrons: atom.electrons + 1 }, "electrons");
  }

  if (answer) {
    checkAnswer(answer);
  }
});

function checkAnswer(answer) {
  const correct = answer === "protons";

  quizFeedback.textContent = correct
    ? "Correct. Protons decide which element an atom is."
    : "Try again. Look for the particle that changes the atomic number.";
  quizFeedback.className = `quiz-feedback ${correct ? "correct" : "try-again"}`;
}
