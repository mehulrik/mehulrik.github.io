const REACTIONS = [
  { name: "Make water", equation: ["H2", "O2", "H2O"], split: 2, hint: "Balance oxygen first: one O₂ molecule gives two oxygen atoms, so place 2 before H₂O. Then balance hydrogen.", type: "Combination", meaning: "Hydrogen and oxygen combine to make water. The reaction releases a large amount of energy, which is why a hydrogen–oxygen mixture must be handled with great care.", compounds: [["H2", "hydrogen gas", "reactant"], ["O2", "oxygen gas", "reactant"], ["H2O", "water", "product"]], conditions: "A spark or flame can supply the activation energy. In controlled settings, the gases must be carefully mixed and contained.", fact: "Hydrogen is the most common element in the universe, and water molecules are made from two hydrogen atoms for every oxygen atom." },
  { name: "Rusting iron", equation: ["Fe", "O2", "Fe2O3"], split: 2, hint: "The product has 2 iron and 3 oxygen atoms. Make oxygen a multiple of 2 and 3, then match iron.", type: "Oxidation", meaning: "Iron atoms join with oxygen atoms to make iron oxide, the main ingredient in rust. Real-life rusting usually involves water too and happens gradually.", compounds: [["Fe", "iron", "reactant"], ["O2", "oxygen", "reactant"], ["Fe2O3", "iron(III) oxide", "product"]], conditions: "Oxygen and moisture speed up rusting. Salt water makes it happen much faster, which is why coastal metalwork needs protection.", fact: "A rust layer flakes away instead of protecting the iron underneath, so corrosion can keep spreading." },
  { name: "Burn methane", equation: ["CH4", "O2", "CO2", "H2O"], split: 2, hint: "Start with carbon, then hydrogen. Leave oxygen until last because it appears in two products.", type: "Combustion", meaning: "Methane, the main component of natural gas, reacts with oxygen. Complete combustion turns its carbon into carbon dioxide and its hydrogen into water while releasing heat and light.", compounds: [["CH4", "methane", "fuel"], ["O2", "oxygen", "oxidizer"], ["CO2", "carbon dioxide", "product"], ["H2O", "water", "product"]], conditions: "It needs oxygen and an ignition source such as a spark or flame. With enough oxygen it burns more completely; poor oxygen supply can form harmful carbon monoxide.", fact: "One mole of methane burned completely releases about 890 kJ of heat—enough energy to make a kitchen flame useful." },
  { name: "Make ammonia", equation: ["N2", "H2", "NH3"], split: 2, hint: "Two nitrogen atoms in N₂ means you need 2 NH₃. Count the hydrogen atoms after that.", type: "Industrial synthesis", meaning: "Nitrogen and hydrogen are combined to make ammonia. This is the central reaction in the Haber process, which makes the ammonia used for fertilizers.", compounds: [["N2", "nitrogen", "reactant"], ["H2", "hydrogen", "reactant"], ["NH3", "ammonia", "product"]], conditions: "Industrial plants use high pressure, elevated temperature, and an iron-based catalyst. These conditions make production practical while balancing reaction rate and yield.", fact: "Making ammonia at industrial scale helped make synthetic fertilizers widely available and transformed global food production." },
  { name: "Neutralize acid", equation: ["HCl", "NaOH", "NaCl", "H2O"], split: 2, hint: "This one is already balanced. Check every element to prove it.", type: "Neutralization", meaning: "An acid and a base react to form water and a salt. Here, hydrochloric acid and sodium hydroxide form sodium chloride—the same chemical name as table salt—and water.", compounds: [["HCl", "hydrochloric acid", "acid"], ["NaOH", "sodium hydroxide", "base"], ["NaCl", "sodium chloride", "salt"], ["H2O", "water", "product"]], conditions: "This commonly happens when acid and base solutions are mixed in measured amounts. The reaction can warm the solution, so laboratory safety still matters.", fact: "Neutralization is one reason antacids work: a base can react with some of the acid in the stomach." },
  { name: "Break down hydrogen peroxide", equation: ["H2O2", "H2O", "O2"], split: 1, hint: "Use 2 H₂O₂ to make four oxygen atoms. That lets you form 2 H₂O and one O₂.", type: "Decomposition", meaning: "Hydrogen peroxide breaks apart into water and oxygen gas. It can happen slowly on its own, which is why hydrogen peroxide is often stored in opaque containers.", compounds: [["H2O2", "hydrogen peroxide", "reactant"], ["H2O", "water", "product"], ["O2", "oxygen", "product"]], conditions: "Light and heat can speed it up; catalysts such as manganese dioxide make the decomposition much faster. Concentrated hydrogen peroxide needs specialist handling.", fact: "The foamy ‘elephant toothpaste’ classroom demonstration uses this reaction to rapidly release oxygen gas." },
];

const COLORS = { H: "#4186d1", O: "#d95c4f", C: "#313d43", N: "#7d66a7", Fe: "#b9784f", Na: "#e5af37", Cl: "#389c80", Ca: "#6c8a7d", S: "#ca9d38" };
const MOLECULES = {
  H2: { atoms: [["H", 32, 45], ["H", 78, 45]], bonds: [[0, 1, 1]] },
  O2: { atoms: [["O", 29, 45], ["O", 81, 45]], bonds: [[0, 1, 2]] },
  H2O: { atoms: [["O", 55, 37], ["H", 25, 68], ["H", 85, 68]], bonds: [[0, 1, 1], [0, 2, 1]] },
  H2O2: { atoms: [["H", 16, 45], ["O", 40, 45], ["O", 70, 45], ["H", 94, 45]], bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 1]] },
  CH4: { atoms: [["C", 55, 45], ["H", 55, 12], ["H", 21, 45], ["H", 89, 45], ["H", 55, 78]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
  CO2: { atoms: [["O", 18, 45], ["C", 55, 45], ["O", 92, 45]], bonds: [[0, 1, 2], [1, 2, 2]] },
  N2: { atoms: [["N", 29, 45], ["N", 81, 45]], bonds: [[0, 1, 3]] },
  NH3: { atoms: [["N", 55, 38], ["H", 24, 67], ["H", 86, 67], ["H", 55, 11]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
  HCl: { atoms: [["H", 27, 45], ["Cl", 78, 45]], bonds: [[0, 1, 1]] },
  NaOH: { atoms: [["Na", 18, 45], ["O", 58, 45], ["H", 88, 45]], bonds: [[0, 1, 0], [1, 2, 1]] },
  NaCl: { atoms: [["Na", 29, 45], ["Cl", 80, 45]], bonds: [[0, 1, 0]] },
  Fe: { atoms: [["Fe", 55, 45]], bonds: [] },
  Fe2O3: { atoms: [["Fe", 27, 25], ["Fe", 80, 25], ["O", 18, 68], ["O", 55, 68], ["O", 92, 68]], bonds: [[0, 2, 1], [0, 3, 1], [1, 3, 1], [1, 4, 1]] },
};
const equationEl = document.querySelector("#equation");
const countsEl = document.querySelector("#atomCounts");
const stageEl = document.querySelector("#moleculeStage");
const feedbackEl = document.querySelector("#feedback");
const hintEl = document.querySelector("#hintText");
const scoreEl = document.querySelector("#score");
const customForm = document.querySelector("#customEquationForm");
const customInput = document.querySelector("#customEquation");
const customError = document.querySelector("#customError");
const reactionSuggestions = document.querySelector("#reactionSuggestions");
const loadQuestionButton = document.querySelector("#loadQuestionButton");
const predictButton = document.querySelector("#predictButton");
const reactionTypeEl = document.querySelector("#reactionType");
const reactionMeaningEl = document.querySelector("#reactionMeaning");
const compoundListEl = document.querySelector("#compoundList");
const reactionConditionsEl = document.querySelector("#reactionConditions");
const reactionFactEl = document.querySelector("#reactionFact");
const researchStatusEl = document.querySelector("#researchStatus");
const externalResearchEl = document.querySelector("#externalResearch");
let current = 0;
let activeReaction = REACTIONS[0];
let coefficients = [];
const solved = new Set(JSON.parse(localStorage.getItem("reactionLabSolved") || "[]"));

REACTIONS.forEach((reaction) => reactionSuggestions.append(new Option(reaction.name)));
customInput.addEventListener("input", updateEntryActions);
document.querySelector("#resetButton").addEventListener("click", startReaction);
document.querySelector("#hintButton").addEventListener("click", () => { hintEl.textContent = activeReaction.hint; });
document.querySelector("#solveButton").addEventListener("click", showSolution);
predictButton.addEventListener("click", predictProducts);
customForm.addEventListener("submit", loadCustomEquation);

function updateEntryActions() {
  const value = customInput.value.trim();
  const selectedLesson = REACTIONS.some((reaction) => reaction.name.toLowerCase() === value.toLowerCase());
  loadQuestionButton.disabled = !value;
  predictButton.disabled = !value || selectedLesson;
}

function startReaction() {
  coefficients = activeReaction.initialCoefficients ? [...activeReaction.initialCoefficients] : activeReaction.equation.map(() => 1);
  hintEl.textContent = activeReaction.custom ? "Use the atom inventory to decide which coefficient to change next." : "Try the reaction, then ask for a hint if you get stuck.";
  render();
}

function loadCustomEquation(event) {
  event.preventDefault();
  try {
    const chosenLesson = REACTIONS.find((reaction) => reaction.name.toLowerCase() === customInput.value.trim().toLowerCase());
    if (chosenLesson) {
      activeReaction = chosenLesson;
      current = REACTIONS.indexOf(chosenLesson);
      customError.textContent = "";
      startReaction();
      return;
    }
    activeReaction = parseEquation(customInput.value);
    applyReactionInsight(activeReaction);
    current = null;
    customError.textContent = "";
    startReaction();
    enrichCustomStory();
  } catch (error) {
    customError.textContent = error.message;
  }
}

function showSolution() {
  const solution = solveEquation(activeReaction.equation, activeReaction.split);
  if (!solution) {
    hintEl.textContent = "I could not find a small whole-number balance for this equation. Check the formulas or try a simpler equation.";
    return;
  }
  coefficients = solution;
  hintEl.textContent = `Worked solution shown: ${solution.join(" : ")}. Compare it with the atom inventory, then try to explain why each number is needed.`;
  render();
}

function predictProducts() {
  try {
    const reactants = customInput.value.replace(/\s+/g, "").replace(/->|=|→/g, "").split("+").filter(Boolean).map(parseTerm).map((term) => term.formula);
    const prediction = predictReaction(reactants);
    if (!prediction) throw new Error("I do not recognise this as a supported school-level pattern yet. Try a full equation, or use a known pattern such as CH4 + O2, H2 + O2, N2 + H2, Fe + O2, HCl + NaOH, or H2O2.");
    customInput.value = `${reactants.join(" + ")} → ${prediction.products.join(" + ")}`;
    activeReaction = parseEquation(customInput.value);
    activeReaction.type = prediction.type;
    activeReaction.meaning = prediction.meaning;
    activeReaction.conditions = prediction.conditions;
    activeReaction.fact = prediction.fact;
    activeReaction.predicted = true;
    activeReaction.hint = "The products were predicted from a common reaction pattern. Now balance the equation using coefficients.";
    activeReaction.researchStatus = "Predicted from a school-level reaction pattern. Compound names will be looked up in PubChem.";
    current = null; customError.textContent = "Products predicted—treat this as a learning hypothesis and verify it with your teacher or a trusted source.";
    startReaction(); enrichCustomStory();
  } catch (error) {
    customError.textContent = error.message;
  }
}

function parseEquation(rawEquation) {
  const cleaned = rawEquation.replace(/\s+/g, "").replace(/->|=/g, "→");
  const halves = cleaned.split("→");
  if (halves.length !== 2 || !halves[0] || !halves[1]) throw new Error("Use one arrow, for example: H2 + O2 → H2O.");
  const parseSide = (side) => side.split("+").map(parseTerm);
  const left = parseSide(halves[0]);
  const right = parseSide(halves[1]);
  if ([...left, ...right].some((term) => !term)) throw new Error("Put a chemical formula on each side of every + sign.");
  return {
    name: "Your experiment",
    equation: [...left, ...right].map((term) => term.formula),
    initialCoefficients: [...left, ...right].map((term) => term.coefficient),
    split: left.length,
    custom: true,
    hint: "Count one element at a time. Change only the large coefficient boxes, never the formula itself.",
    type: "Student experiment",
    meaning: "This equation is now a balancing experiment. The app can verify that atoms are conserved, but a formula alone does not reliably identify the real-world reaction, its safety considerations, or its conditions.",
    compounds: [...left, ...right].map((term, index) => [term.formula, "formula entered by you", index < left.length ? "reactant" : "product"]),
    conditions: "Look up the specific reaction in a trusted chemistry source or ask a teacher before attempting it. Do not mix chemicals based only on an equation.",
    fact: "Balancing tells you the ratio of particles, not whether a reaction will happen or how quickly it will happen.",
    researchStatus: "Compound names will be looked up in PubChem.",
  };
}

function applyReactionInsight(reaction) {
  const reactants = reaction.equation.slice(0, reaction.split);
  const actualProducts = reaction.equation.slice(reaction.split).slice().sort().join("+");
  const prediction = predictReaction(reactants);
  if (prediction && prediction.products.slice().sort().join("+") === actualProducts) {
    reaction.type = prediction.type;
    reaction.meaning = prediction.meaning;
    reaction.conditions = prediction.conditions;
    reaction.fact = prediction.fact;
    reaction.identified = true;
    reaction.researchStatus = "This matches a recognised school-level reaction pattern. Compound names will be looked up in PubChem.";
  }
}

function parseTerm(term) {
  const match = term.match(/^(\d+)?([A-Z][A-Za-z0-9()[\]]*)$/);
  if (!match) throw new Error(`“${term}” is not a formula I can read. Use symbols like H2O, Fe2O3, or Ca(OH)2.`);
  const formula = match[2].replace(/\[/g, "(").replace(/\]/g, ")");
  parseFormula(formula);
  return { coefficient: Number(match[1] || 1), formula };
}

function parseFormula(formula) {
  const stack = [{}];
  let index = 0;
  while (index < formula.length) {
    const char = formula[index];
    if (char === "(") { stack.push({}); index += 1; continue; }
    if (char === ")") {
      if (stack.length === 1) throw new Error(`Check the parentheses in ${formula}.`);
      index += 1;
      const [multiplier, next] = readNumber(formula, index); index = next;
      const group = stack.pop();
      Object.entries(group).forEach(([element, amount]) => { stack.at(-1)[element] = (stack.at(-1)[element] || 0) + amount * multiplier; });
      continue;
    }
    if (!/[A-Z]/.test(char)) throw new Error(`“${formula}” contains a part I cannot read.`);
    let element = char; index += 1;
    if (/[a-z]/.test(formula[index] || "")) { element += formula[index]; index += 1; }
    const [amount, next] = readNumber(formula, index); index = next;
    stack.at(-1)[element] = (stack.at(-1)[element] || 0) + amount;
  }
  if (stack.length !== 1) throw new Error(`Check the parentheses in ${formula}.`);
  return stack[0];
}

function readNumber(text, start) {
  let index = start;
  while (/\d/.test(text[index] || "")) index += 1;
  return [Number(text.slice(start, index) || 1), index];
}

function solveEquation(formulas, split) {
  const elementList = [...new Set(formulas.flatMap((formula) => Object.keys(parseFormula(formula))))];
  const matrix = elementList.map((element) => formulas.map((formula, index) => (parseFormula(formula)[element] || 0) * (index < split ? 1 : -1)));
  const rref = matrix.map((row) => [...row]); const pivots = []; let row = 0;
  for (let column = 0; column < formulas.length && row < rref.length; column += 1) {
    const pivot = rref.findIndex((candidate, index) => index >= row && Math.abs(candidate[column]) > 1e-9);
    if (pivot === -1) continue;
    [rref[row], rref[pivot]] = [rref[pivot], rref[row]];
    const divisor = rref[row][column]; rref[row] = rref[row].map((value) => value / divisor);
    rref.forEach((candidate, index) => { if (index !== row) { const factor = candidate[column]; rref[index] = candidate.map((value, col) => value - factor * rref[row][col]); } });
    pivots.push(column); row += 1;
  }
  const free = formulas.map((_, index) => index).filter((index) => !pivots.includes(index));
  if (!free.length) return null;
  const tries = coefficientChoices(free.length, 8);
  for (const values of tries) {
    const result = Array(formulas.length).fill(0); free.forEach((column, index) => { result[column] = values[index]; });
    pivots.forEach((column, index) => { result[column] = -rref[index].reduce((sum, value, col) => sum + (free.includes(col) ? value * result[col] : 0), 0); });
    if (result.every((value) => value > 1e-7)) return normalizeIntegers(result);
  }
  return null;
}

function coefficientChoices(size, maximum) {
  if (size === 0) return [[]];
  const smaller = coefficientChoices(size - 1, maximum); const choices = [];
  for (let value = 1; value <= maximum; value += 1) smaller.forEach((tail) => choices.push([value, ...tail]));
  return choices;
}

function normalizeIntegers(values) {
  const denominators = values.map((value) => {
    for (let denominator = 1; denominator <= 240; denominator += 1) if (Math.abs(value * denominator - Math.round(value * denominator)) < 1e-7) return denominator;
    return 1;
  });
  const common = denominators.reduce(lcm, 1);
  const integers = values.map((value) => Math.round(value * common));
  const divisor = integers.reduce(gcd);
  return integers.map((value) => value / divisor);
}

function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }

function predictReaction(reactants) {
  const key = [...reactants].sort().join("+");
  const known = {
    "H2+O2": { products: ["H2O"], type: "Combination", meaning: "Hydrogen and oxygen combine to form water.", conditions: "Needs carefully controlled ignition; do not attempt this experiment outside an appropriate laboratory setting.", fact: "This is a combination reaction: simpler substances join to make one product." },
    "CH4+O2": { products: ["CO2", "H2O"], type: "Combustion", meaning: "Methane is predicted to combust in oxygen, producing carbon dioxide and water when oxygen is sufficient.", conditions: "Combustion requires oxygen and an ignition source; incomplete combustion can form carbon monoxide.", fact: "For complete combustion, carbon becomes carbon dioxide and hydrogen becomes water." },
    "H2+N2": { products: ["NH3"], type: "Industrial synthesis", meaning: "Nitrogen and hydrogen are predicted to combine into ammonia.", conditions: "The industrial Haber process uses high pressure, heat, and an iron-based catalyst.", fact: "The triple bond in nitrogen makes it unusually stable." },
    "Fe+O2": { products: ["Fe2O3"], type: "Oxidation", meaning: "Iron is predicted to form iron(III) oxide when oxidised.", conditions: "Rusting is normally gradual and is accelerated by oxygen, water, and salt.", fact: "This is a simplified rusting equation; real corrosion involves several steps." },
    "HCl+NaOH": { products: ["NaCl", "H2O"], type: "Neutralization", meaning: "An acid and base are predicted to form a salt and water.", conditions: "Typically occurs when aqueous acid and base are mixed in controlled amounts.", fact: "The key neutralization step pairs hydrogen ions with hydroxide ions to form water." },
    "H2O2": { products: ["H2O", "O2"], type: "Decomposition", meaning: "Hydrogen peroxide is predicted to decompose into water and oxygen.", conditions: "Light, heat, or catalysts can speed decomposition; concentrated solutions require specialist handling.", fact: "Decomposition reactions turn one compound into simpler products." },
  };
  return known[key] || null;
}

function htmlFormula(formula) { return formula.replace(/(\d+)/g, "<sub>$1</sub>"); }
function reactionCounts() {
  const sides = [{}, {}];
  activeReaction.equation.forEach((formula, index) => {
    const side = index < activeReaction.split ? 0 : 1;
    Object.entries(parseFormula(formula)).forEach(([element, amount]) => {
      sides[side][element] = (sides[side][element] || 0) + amount * coefficients[index];
    });
  });
  return sides;
}

function render() {
  equationEl.innerHTML = "";
  activeReaction.equation.forEach((formula, index) => {
    if (index === activeReaction.split) equationEl.append(operator("→"));
    else if (index > 0) equationEl.append(operator("+"));
    const term = document.createElement("div"); term.className = "term";
    const input = document.createElement("input");
    input.className = "coefficient"; input.type = "number"; input.min = "1"; input.max = "99"; input.value = coefficients[index];
    input.setAttribute("aria-label", `Coefficient for ${formula}`);
    input.addEventListener("input", () => { coefficients[index] = Math.max(1, Math.min(99, Number(input.value) || 1)); render(); });
    term.append(input, Object.assign(document.createElement("span"), { className: "formula", innerHTML: htmlFormula(formula) }));
    equationEl.append(term);
  });
  renderCounts(); renderStage(); renderStory(); checkSolved();
}

function operator(text) { const el = document.createElement("span"); el.className = "operator"; el.textContent = text; return el; }
function renderCounts() {
  const [left, right] = reactionCounts(); const elements = [...new Set([...Object.keys(left), ...Object.keys(right)])];
  countsEl.innerHTML = "";
  elements.forEach((element) => {
    const same = left[element] === right[element]; const row = document.createElement("div"); row.className = `count-row${same ? " match" : ""}`;
    row.innerHTML = `<span class="element-chip" style="background:${COLORS[element] || "#216b72"}">${element}</span><span><span class="count-label">Left</span><span class="count-number">${left[element] || 0}</span></span><span class="count-label">Right</span><span class="count-number">${right[element] || 0}</span>`;
    countsEl.append(row);
  });
}

function renderStage() {
  const group = (start, end) => activeReaction.equation.slice(start, end).map((formula, offset) => Array.from({ length: Math.min(coefficients[start + offset], 6) }, (_, moleculeIndex) => moleculeModel(formula, moleculeIndex)).join("")).join("");
  stageEl.innerHTML = `<div class="molecule-group">${group(0, activeReaction.split)}</div><div class="stage-arrow">→</div><div class="molecule-group">${group(activeReaction.split, activeReaction.equation.length)}</div>`;
}

function moleculeModel(formula, index) {
  const model = MOLECULES[formula];
  if (!model) return `<span class="molecule formula-only" title="A structure model is not available for this formula yet">${htmlFormula(formula)}</span>`;
  const bonds = model.bonds.map(([from, to, order]) => bondSvg(model.atoms[from], model.atoms[to], order)).join("");
  const gradientId = `${formula.replace(/[^A-Za-z0-9]/g, "")}-${index}`;
  const elements = [...new Set(model.atoms.map(([element]) => element))];
  const gradients = elements.map((element) => `<radialGradient id="${gradientId}-${element}" cx="30%" cy="25%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".18" stop-color="${COLORS[element] || "#216b72"}"/><stop offset=".72" stop-color="${COLORS[element] || "#216b72"}"/><stop offset="1" stop-color="#17242b"/></radialGradient>`).join("");
  const atoms = model.atoms.map(([element, x, y]) => `<g class="atom-node"><circle cx="${x}" cy="${y}" r="${element.length > 1 ? 15 : 13}" fill="url(#${gradientId}-${element})"/><text x="${x}" y="${y + 4}">${element}</text></g>`).join("");
  return `<span class="molecule model" style="--delay:${index * -0.45}s" title="Animated ball-and-stick model of ${formula}"><svg viewBox="0 0 110 90" role="img" aria-label="Molecular model of ${formula}"><defs>${gradients}</defs>${bonds}${atoms}</svg></span>`;
}

function bondSvg(from, to, order) {
  const [, x1, y1] = from; const [, x2, y2] = to;
  if (order === 0) return `<line class="bond ionic" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const dx = x2 - x1; const dy = y2 - y1; const length = Math.hypot(dx, dy) || 1; const offsetX = (-dy / length) * 3.4; const offsetY = (dx / length) * 3.4;
  return Array.from({ length: order }, (_, index) => {
    const shift = (index - (order - 1) / 2) * 2;
    return `<line class="bond" x1="${x1 + offsetX * shift}" y1="${y1 + offsetY * shift}" x2="${x2 + offsetX * shift}" y2="${y2 + offsetY * shift}"/>`;
  }).join("");
}

function renderStory() {
  reactionTypeEl.textContent = activeReaction.type;
  reactionMeaningEl.textContent = activeReaction.meaning;
  reactionConditionsEl.textContent = activeReaction.conditions;
  reactionFactEl.textContent = activeReaction.fact;
  compoundListEl.innerHTML = activeReaction.compounds.map(([formula, name, role, url]) => `<li><strong>${htmlFormula(formula)}</strong><span>${url ? `<a href="${url}" target="_blank" rel="noopener">${name}</a>` : name} <em>(${role})</em></span></li>`).join("");
  const query = `${activeReaction.equation.slice(0, activeReaction.split).join(" + ")} reaction ${activeReaction.equation.slice(activeReaction.split).join(" + ")}`;
  externalResearchEl.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  externalResearchEl.hidden = !activeReaction.custom;
  researchStatusEl.textContent = activeReaction.researchStatus || (activeReaction.custom ? "Compound names are looked up in PubChem; use the search link for reaction-specific sources." : "This lesson has teacher-written context. Use Google to explore further.");
}

async function enrichCustomStory() {
  const reaction = activeReaction;
  const formulas = [...new Set(reaction.equation)];
  reaction.researchStatus = "Looking up compounds in PubChem…";
  renderStory();
  const matches = await Promise.all(formulas.map(lookupPubChem));
  if (activeReaction !== reaction) return;
  const byFormula = new Map(matches.map((match) => [match.formula, match]));
  reaction.compounds = reaction.compounds.map(([formula, name, role]) => {
    const match = byFormula.get(formula);
    return match?.name ? [formula, match.name, role, match.url] : [formula, name, role];
  });
  const named = reaction.compounds.map(([formula, name]) => `${name} (${formula})`).join(", ");
  if (reaction.identified || reaction.predicted) {
    reaction.meaning += ` PubChem identified the formulas as: ${named}.`;
  } else {
    reaction.meaning = `PubChem identified these formulas: ${named}. The equation says the substances on the left are reactants and those on the right are products, in the ratio set by your coefficients.`;
    reaction.fact = "A balanced equation is a particle ratio. It does not by itself tell you the reaction rate, safety, yield, or whether the reaction will happen under ordinary conditions.";
  }
  reaction.researchStatus = matches.some((match) => match.name) ? "Compound names loaded from PubChem. Open a linked name to see its record." : "No exact PubChem names were found. Try the Google search link with this equation.";
  renderStory();
}

async function lookupPubChem(formula) {
  const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/fastformula/${encodeURIComponent(formula)}/property/Title,IUPACName/JSON?MaxRecords=1`;
  try {
    const response = await fetch(url);
    if (!response.ok) return { formula };
    const compound = (await response.json()).PropertyTable?.Properties?.[0];
    return { formula, name: compound?.Title || compound?.IUPACName, url: compound?.CID ? `https://pubchem.ncbi.nlm.nih.gov/compound/${compound.CID}` : null };
  } catch {
    return { formula };
  }
}

function checkSolved() {
  const [left, right] = reactionCounts();
  const elements = [...new Set([...Object.keys(left), ...Object.keys(right)])];
  const balanced = elements.every((element) => left[element] === right[element]);
  stageEl.classList.toggle("balanced", balanced);
  if (balanced) {
    feedbackEl.textContent = "Balanced! Every kind of atom is conserved. Great work."; feedbackEl.className = "feedback solved";
    if (current !== null) { solved.add(current); localStorage.setItem("reactionLabSolved", JSON.stringify([...solved])); }
  } else { feedbackEl.textContent = "Not balanced yet — compare the atom inventory below."; feedbackEl.className = "feedback"; }
  scoreEl.textContent = `${solved.size} reaction${solved.size === 1 ? "" : "s"} solved`;
}

startReaction();
