const tableEl = document.querySelector("#periodicTable");
const legendEl = document.querySelector("#legend");
const searchEl = document.querySelector("#elementSearch");
const modeButtons = Array.from(document.querySelectorAll(".mode-button"));
const selectedNumber = document.querySelector("#selectedNumber");
const selectedSymbol = document.querySelector("#selectedSymbol");
const selectedName = document.querySelector("#selectedName");
const detailNumber = document.querySelector("#detailNumber");
const detailSymbol = document.querySelector("#detailSymbol");
const detailName = document.querySelector("#detailName");
const detailCategory = document.querySelector("#detailCategory");
const detailSubtitle = document.querySelector("#detailSubtitle");
const atomicNumber = document.querySelector("#atomicNumber");
const atomicMass = document.querySelector("#atomicMass");
const elementState = document.querySelector("#elementState");
const shellText = document.querySelector("#shellText");
const learningTitle = document.querySelector("#learningTitle");
const learningText = document.querySelector("#learningText");
const quizQuestion = document.querySelector("#quizQuestion");
const quizOptions = document.querySelector("#quizOptions");
const quizFeedback = document.querySelector("#quizFeedback");
const canvas = document.querySelector("#atomCanvas");
const ctx = canvas.getContext("2d");

const CATEGORY_LABELS = {
  "alkali-metal": "Alkali metal",
  "alkaline-earth-metal": "Alkaline earth",
  "transition-metal": "Transition metal",
  "post-transition-metal": "Post-transition metal",
  metalloid: "Metalloid",
  "reactive-nonmetal": "Reactive nonmetal",
  halogen: "Halogen",
  "noble-gas": "Noble gas",
  lanthanide: "Lanthanide",
  actinide: "Actinide",
  unknown: "Unknown properties",
};

const CATEGORY_COLORS = {
  "alkali-metal": "#e46f55",
  "alkaline-earth-metal": "#9a7b35",
  "transition-metal": "#4d7fb8",
  "post-transition-metal": "#6a8c57",
  metalloid: "#8b6bb0",
  "reactive-nonmetal": "#2f9b83",
  halogen: "#c05f96",
  "noble-gas": "#4f6fd0",
  lanthanide: "#b9784f",
  actinide: "#8c5d66",
  unknown: "#7d8589",
};

const ELEMENTS = [
  e(1, "H", "Hydrogen", 1, 1, "reactive-nonmetal", "Gas", "1.008", [1], "Hydrogen is in water and stars. It is the lightest element."),
  e(2, "He", "Helium", 18, 1, "noble-gas", "Gas", "4.0026", [2], "Helium is used in balloons and cooling super-cold science tools."),
  e(3, "Li", "Lithium", 1, 2, "alkali-metal", "Solid", "6.94", [2, 1], "Lithium is used in many rechargeable batteries."),
  e(4, "Be", "Beryllium", 2, 2, "alkaline-earth-metal", "Solid", "9.0122", [2, 2], "Beryllium is light and strong, but its dust is dangerous to breathe."),
  e(5, "B", "Boron", 13, 2, "metalloid", "Solid", "10.81", [2, 3], "Boron is used in borosilicate glass and some detergents."),
  e(6, "C", "Carbon", 14, 2, "reactive-nonmetal", "Solid", "12.011", [2, 4], "Carbon can bond in many shapes, so it is found in living things, diamonds, graphite, fuels, and plastics."),
  e(7, "N", "Nitrogen", 15, 2, "reactive-nonmetal", "Gas", "14.007", [2, 5], "Nitrogen makes up most of the air and helps build proteins and DNA."),
  e(8, "O", "Oxygen", 16, 2, "reactive-nonmetal", "Gas", "15.999", [2, 6], "Oxygen helps animals release energy from food and is part of water."),
  e(9, "F", "Fluorine", 17, 2, "halogen", "Gas", "18.998", [2, 7], "Fluorine compounds help protect teeth in toothpaste."),
  e(10, "Ne", "Neon", 18, 2, "noble-gas", "Gas", "20.180", [2, 8], "Neon glows brightly in signs when electricity passes through it."),
  e(11, "Na", "Sodium", 1, 3, "alkali-metal", "Solid", "22.990", [2, 8, 1], "Sodium forms table salt when it bonds with chlorine."),
  e(12, "Mg", "Magnesium", 2, 3, "alkaline-earth-metal", "Solid", "24.305", [2, 8, 2], "Magnesium burns with a bright white light and is found in chlorophyll."),
  e(13, "Al", "Aluminum", 13, 3, "post-transition-metal", "Solid", "26.982", [2, 8, 3], "Aluminum is light, useful for cans, foil, airplanes, and bikes."),
  e(14, "Si", "Silicon", 14, 3, "metalloid", "Solid", "28.085", [2, 8, 4], "Silicon is used in computer chips and is common in sand and glass."),
  e(15, "P", "Phosphorus", 15, 3, "reactive-nonmetal", "Solid", "30.974", [2, 8, 5], "Phosphorus is part of DNA, bones, and energy molecules in cells."),
  e(16, "S", "Sulfur", 16, 3, "reactive-nonmetal", "Solid", "32.06", [2, 8, 6], "Sulfur is used in fertilizers and is found in some proteins."),
  e(17, "Cl", "Chlorine", 17, 3, "halogen", "Gas", "35.45", [2, 8, 7], "Chlorine helps disinfect water and combines with sodium to make salt."),
  e(18, "Ar", "Argon", 18, 3, "noble-gas", "Gas", "39.948", [2, 8, 8], "Argon is used inside some light bulbs because it reacts very little."),
  e(19, "K", "Potassium", 1, 4, "alkali-metal", "Solid", "39.098", [2, 8, 8, 1], "Potassium helps nerves and muscles work in your body."),
  e(20, "Ca", "Calcium", 2, 4, "alkaline-earth-metal", "Solid", "40.078", [2, 8, 8, 2], "Calcium helps build bones, teeth, shells, and limestone."),
  e(21, "Sc", "Scandium", 3, 4, "transition-metal", "Solid", "44.956", [2, 8, 9, 2], "Scandium can strengthen aluminum alloys."),
  e(22, "Ti", "Titanium", 4, 4, "transition-metal", "Solid", "47.867", [2, 8, 10, 2], "Titanium is strong, light, and used in aircraft and implants."),
  e(23, "V", "Vanadium", 5, 4, "transition-metal", "Solid", "50.942", [2, 8, 11, 2], "Vanadium can make steel stronger."),
  e(24, "Cr", "Chromium", 6, 4, "transition-metal", "Solid", "51.996", [2, 8, 13, 1], "Chromium helps make stainless steel resist rust."),
  e(25, "Mn", "Manganese", 7, 4, "transition-metal", "Solid", "54.938", [2, 8, 13, 2], "Manganese is used in steelmaking and batteries."),
  e(26, "Fe", "Iron", 8, 4, "transition-metal", "Solid", "55.845", [2, 8, 14, 2], "Iron is used in steel and carries oxygen in your blood as part of hemoglobin."),
  e(27, "Co", "Cobalt", 9, 4, "transition-metal", "Solid", "58.933", [2, 8, 15, 2], "Cobalt is used in magnets, pigments, and some batteries."),
  e(28, "Ni", "Nickel", 10, 4, "transition-metal", "Solid", "58.693", [2, 8, 16, 2], "Nickel is used in stainless steel, coins, and rechargeable batteries."),
  e(29, "Cu", "Copper", 11, 4, "transition-metal", "Solid", "63.546", [2, 8, 18, 1], "Copper carries electricity well, so it is used in wires."),
  e(30, "Zn", "Zinc", 12, 4, "transition-metal", "Solid", "65.38", [2, 8, 18, 2], "Zinc helps protect steel from rust and is needed in small amounts by the body."),
  e(31, "Ga", "Gallium", 13, 4, "post-transition-metal", "Solid", "69.723", [2, 8, 18, 3], "Gallium can melt in your hand and is used in some electronics."),
  e(32, "Ge", "Germanium", 14, 4, "metalloid", "Solid", "72.630", [2, 8, 18, 4], "Germanium is used in fiber optics and semiconductors."),
  e(33, "As", "Arsenic", 15, 4, "metalloid", "Solid", "74.922", [2, 8, 18, 5], "Arsenic is poisonous, but tiny controlled uses exist in some materials and medicine."),
  e(34, "Se", "Selenium", 16, 4, "reactive-nonmetal", "Solid", "78.971", [2, 8, 18, 6], "Selenium is needed in tiny amounts by the body and is used in some electronics."),
  e(35, "Br", "Bromine", 17, 4, "halogen", "Liquid", "79.904", [2, 8, 18, 7], "Bromine is the only liquid nonmetal at room temperature."),
  e(36, "Kr", "Krypton", 18, 4, "noble-gas", "Gas", "83.798", [2, 8, 18, 8], "Krypton is a noble gas used in some lights and lasers."),
  e(37, "Rb", "Rubidium", 1, 5, "alkali-metal", "Solid", "85.468", [2, 8, 18, 8, 1], "Rubidium is very reactive and can be used in atomic clocks."),
  e(38, "Sr", "Strontium", 2, 5, "alkaline-earth-metal", "Solid", "87.62", [2, 8, 18, 8, 2], "Strontium compounds can make red colors in fireworks."),
  e(39, "Y", "Yttrium", 3, 5, "transition-metal", "Solid", "88.906", [2, 8, 18, 9, 2], "Yttrium is used in LEDs, lasers, and some ceramics."),
  e(40, "Zr", "Zirconium", 4, 5, "transition-metal", "Solid", "91.224", [2, 8, 18, 10, 2], "Zirconium resists corrosion and is used in nuclear reactors."),
  e(41, "Nb", "Niobium", 5, 5, "transition-metal", "Solid", "92.906", [2, 8, 18, 12, 1], "Niobium helps make strong alloys and superconducting magnets."),
  e(42, "Mo", "Molybdenum", 6, 5, "transition-metal", "Solid", "95.95", [2, 8, 18, 13, 1], "Molybdenum helps make steel stronger at high temperatures."),
  e(43, "Tc", "Technetium", 7, 5, "transition-metal", "Solid", "98", [2, 8, 18, 13, 2], "Technetium is radioactive and useful in medical imaging."),
  e(44, "Ru", "Ruthenium", 8, 5, "transition-metal", "Solid", "101.07", [2, 8, 18, 15, 1], "Ruthenium is used in electronics and catalysts."),
  e(45, "Rh", "Rhodium", 9, 5, "transition-metal", "Solid", "102.91", [2, 8, 18, 16, 1], "Rhodium helps clean car exhaust in catalytic converters."),
  e(46, "Pd", "Palladium", 10, 5, "transition-metal", "Solid", "106.42", [2, 8, 18, 18], "Palladium is used in catalysts, electronics, and jewelry."),
  e(47, "Ag", "Silver", 11, 5, "transition-metal", "Solid", "107.87", [2, 8, 18, 18, 1], "Silver is shiny, conducts electricity well, and is used in jewelry and electronics."),
  e(48, "Cd", "Cadmium", 12, 5, "transition-metal", "Solid", "112.41", [2, 8, 18, 18, 2], "Cadmium is toxic but has been used in batteries and pigments."),
  e(49, "In", "Indium", 13, 5, "post-transition-metal", "Solid", "114.82", [2, 8, 18, 18, 3], "Indium is used in touchscreens and flat-panel displays."),
  e(50, "Sn", "Tin", 14, 5, "post-transition-metal", "Solid", "118.71", [2, 8, 18, 18, 4], "Tin coats steel cans and forms bronze when mixed with copper."),
  e(51, "Sb", "Antimony", 15, 5, "metalloid", "Solid", "121.76", [2, 8, 18, 18, 5], "Antimony is used in flame retardants and alloys."),
  e(52, "Te", "Tellurium", 16, 5, "metalloid", "Solid", "127.60", [2, 8, 18, 18, 6], "Tellurium is used in some solar panels and alloys."),
  e(53, "I", "Iodine", 17, 5, "halogen", "Solid", "126.90", [2, 8, 18, 18, 7], "Iodine is needed by your thyroid and is added to some table salt."),
  e(54, "Xe", "Xenon", 18, 5, "noble-gas", "Gas", "131.29", [2, 8, 18, 18, 8], "Xenon is used in bright lamps and some spacecraft engines."),
  e(55, "Cs", "Cesium", 1, 6, "alkali-metal", "Solid", "132.91", [2, 8, 18, 18, 8, 1], "Cesium is very reactive and helps keep time in atomic clocks."),
  e(56, "Ba", "Barium", 2, 6, "alkaline-earth-metal", "Solid", "137.33", [2, 8, 18, 18, 8, 2], "Barium compounds can help doctors see the digestive system in X-rays."),
  e(57, "La", "Lanthanum", 3, 8, "lanthanide", "Solid", "138.91", [2, 8, 18, 18, 9, 2], "Lanthanum is used in camera lenses, batteries, and catalysts."),
  e(58, "Ce", "Cerium", 4, 8, "lanthanide", "Solid", "140.12", [2, 8, 18, 19, 9, 2], "Cerium is used in lighter flints and polishing powders."),
  e(59, "Pr", "Praseodymium", 5, 8, "lanthanide", "Solid", "140.91", [2, 8, 18, 21, 8, 2], "Praseodymium helps make strong magnets and colored glass."),
  e(60, "Nd", "Neodymium", 6, 8, "lanthanide", "Solid", "144.24", [2, 8, 18, 22, 8, 2], "Neodymium is used in very strong magnets for speakers and motors."),
  e(61, "Pm", "Promethium", 7, 8, "lanthanide", "Solid", "145", [2, 8, 18, 23, 8, 2], "Promethium is radioactive and rare on Earth."),
  e(62, "Sm", "Samarium", 8, 8, "lanthanide", "Solid", "150.36", [2, 8, 18, 24, 8, 2], "Samarium is used in magnets and some cancer treatments."),
  e(63, "Eu", "Europium", 9, 8, "lanthanide", "Solid", "151.96", [2, 8, 18, 25, 8, 2], "Europium helps make red and blue colors in screens."),
  e(64, "Gd", "Gadolinium", 10, 8, "lanthanide", "Solid", "157.25", [2, 8, 18, 25, 9, 2], "Gadolinium is used in MRI contrast agents and magnets."),
  e(65, "Tb", "Terbium", 11, 8, "lanthanide", "Solid", "158.93", [2, 8, 18, 27, 8, 2], "Terbium helps make green light in displays."),
  e(66, "Dy", "Dysprosium", 12, 8, "lanthanide", "Solid", "162.50", [2, 8, 18, 28, 8, 2], "Dysprosium helps magnets work at high temperatures."),
  e(67, "Ho", "Holmium", 13, 8, "lanthanide", "Solid", "164.93", [2, 8, 18, 29, 8, 2], "Holmium is used in some lasers and magnets."),
  e(68, "Er", "Erbium", 14, 8, "lanthanide", "Solid", "167.26", [2, 8, 18, 30, 8, 2], "Erbium is used in fiber-optic communication and pink glass."),
  e(69, "Tm", "Thulium", 15, 8, "lanthanide", "Solid", "168.93", [2, 8, 18, 31, 8, 2], "Thulium is one of the rarest rare-earth elements."),
  e(70, "Yb", "Ytterbium", 16, 8, "lanthanide", "Solid", "173.05", [2, 8, 18, 32, 8, 2], "Ytterbium is used in lasers and atomic clocks."),
  e(71, "Lu", "Lutetium", 17, 8, "lanthanide", "Solid", "174.97", [2, 8, 18, 32, 9, 2], "Lutetium is used in detectors and some medical treatments."),
  e(72, "Hf", "Hafnium", 4, 6, "transition-metal", "Solid", "178.49", [2, 8, 18, 32, 10, 2], "Hafnium is used in nuclear control rods and microchips."),
  e(73, "Ta", "Tantalum", 5, 6, "transition-metal", "Solid", "180.95", [2, 8, 18, 32, 11, 2], "Tantalum resists corrosion and is used in electronics."),
  e(74, "W", "Tungsten", 6, 6, "transition-metal", "Solid", "183.84", [2, 8, 18, 32, 12, 2], "Tungsten has a very high melting point and is used in tough tools."),
  e(75, "Re", "Rhenium", 7, 6, "transition-metal", "Solid", "186.21", [2, 8, 18, 32, 13, 2], "Rhenium helps make high-temperature jet engine parts."),
  e(76, "Os", "Osmium", 8, 6, "transition-metal", "Solid", "190.23", [2, 8, 18, 32, 14, 2], "Osmium is extremely dense and hard."),
  e(77, "Ir", "Iridium", 9, 6, "transition-metal", "Solid", "192.22", [2, 8, 18, 32, 15, 2], "Iridium resists heat and corrosion very well."),
  e(78, "Pt", "Platinum", 10, 6, "transition-metal", "Solid", "195.08", [2, 8, 18, 32, 17, 1], "Platinum is used in jewelry, catalysts, and lab equipment."),
  e(79, "Au", "Gold", 11, 6, "transition-metal", "Solid", "196.97", [2, 8, 18, 32, 18, 1], "Gold does not tarnish easily and is used in jewelry and electronics."),
  e(80, "Hg", "Mercury", 12, 6, "transition-metal", "Liquid", "200.59", [2, 8, 18, 32, 18, 2], "Mercury is a liquid metal at room temperature and is toxic."),
  e(81, "Tl", "Thallium", 13, 6, "post-transition-metal", "Solid", "204.38", [2, 8, 18, 32, 18, 3], "Thallium is toxic and has limited special uses."),
  e(82, "Pb", "Lead", 14, 6, "post-transition-metal", "Solid", "207.2", [2, 8, 18, 32, 18, 4], "Lead is dense and toxic, so its use is now carefully limited."),
  e(83, "Bi", "Bismuth", 15, 6, "post-transition-metal", "Solid", "208.98", [2, 8, 18, 32, 18, 5], "Bismuth forms colorful crystals and is used in some medicines."),
  e(84, "Po", "Polonium", 16, 6, "post-transition-metal", "Solid", "209", [2, 8, 18, 32, 18, 6], "Polonium is highly radioactive."),
  e(85, "At", "Astatine", 17, 6, "halogen", "Solid", "210", [2, 8, 18, 32, 18, 7], "Astatine is extremely rare and radioactive."),
  e(86, "Rn", "Radon", 18, 6, "noble-gas", "Gas", "222", [2, 8, 18, 32, 18, 8], "Radon is a radioactive gas that can collect in some buildings."),
  e(87, "Fr", "Francium", 1, 7, "alkali-metal", "Solid", "223", [2, 8, 18, 32, 18, 8, 1], "Francium is extremely rare and radioactive."),
  e(88, "Ra", "Radium", 2, 7, "alkaline-earth-metal", "Solid", "226", [2, 8, 18, 32, 18, 8, 2], "Radium glows because it is radioactive, but it is dangerous."),
  e(89, "Ac", "Actinium", 3, 9, "actinide", "Solid", "227", [2, 8, 18, 32, 18, 9, 2], "Actinium is radioactive and used in some research and medicine."),
  e(90, "Th", "Thorium", 4, 9, "actinide", "Solid", "232.04", [2, 8, 18, 32, 18, 10, 2], "Thorium is radioactive and has been studied as nuclear fuel."),
  e(91, "Pa", "Protactinium", 5, 9, "actinide", "Solid", "231.04", [2, 8, 18, 32, 20, 9, 2], "Protactinium is rare and radioactive."),
  e(92, "U", "Uranium", 6, 9, "actinide", "Solid", "238.03", [2, 8, 18, 32, 21, 9, 2], "Uranium is used as nuclear fuel and is radioactive."),
  e(93, "Np", "Neptunium", 7, 9, "actinide", "Solid", "237", [2, 8, 18, 32, 22, 9, 2], "Neptunium is radioactive and was named after Neptune."),
  e(94, "Pu", "Plutonium", 8, 9, "actinide", "Solid", "244", [2, 8, 18, 32, 24, 8, 2], "Plutonium is radioactive and used in nuclear technology."),
  e(95, "Am", "Americium", 9, 9, "actinide", "Solid", "243", [2, 8, 18, 32, 25, 8, 2], "Americium is used in some smoke detectors."),
  e(96, "Cm", "Curium", 10, 9, "actinide", "Solid", "247", [2, 8, 18, 32, 25, 9, 2], "Curium is radioactive and used in research."),
  e(97, "Bk", "Berkelium", 11, 9, "actinide", "Solid", "247", [2, 8, 18, 32, 27, 8, 2], "Berkelium is a synthetic radioactive element."),
  e(98, "Cf", "Californium", 12, 9, "actinide", "Solid", "251", [2, 8, 18, 32, 28, 8, 2], "Californium can help start nuclear reactors and find metals in ores."),
  e(99, "Es", "Einsteinium", 13, 9, "actinide", "Solid", "252", [2, 8, 18, 32, 29, 8, 2], "Einsteinium is synthetic and radioactive."),
  e(100, "Fm", "Fermium", 14, 9, "actinide", "Solid", "257", [2, 8, 18, 32, 30, 8, 2], "Fermium is synthetic and exists only in tiny amounts."),
  e(101, "Md", "Mendelevium", 15, 9, "actinide", "Solid", "258", [2, 8, 18, 32, 31, 8, 2], "Mendelevium was named after Dmitri Mendeleev, who helped create the periodic table."),
  e(102, "No", "Nobelium", 16, 9, "actinide", "Solid", "259", [2, 8, 18, 32, 32, 8, 2], "Nobelium is synthetic and radioactive."),
  e(103, "Lr", "Lawrencium", 17, 9, "actinide", "Solid", "266", [2, 8, 18, 32, 32, 8, 3], "Lawrencium is synthetic and named after Ernest Lawrence."),
  e(104, "Rf", "Rutherfordium", 4, 7, "transition-metal", "Solid", "267", [2, 8, 18, 32, 32, 10, 2], "Rutherfordium is synthetic and radioactive."),
  e(105, "Db", "Dubnium", 5, 7, "transition-metal", "Solid", "268", [2, 8, 18, 32, 32, 11, 2], "Dubnium is synthetic and made in particle accelerators."),
  e(106, "Sg", "Seaborgium", 6, 7, "transition-metal", "Solid", "269", [2, 8, 18, 32, 32, 12, 2], "Seaborgium is synthetic and radioactive."),
  e(107, "Bh", "Bohrium", 7, 7, "transition-metal", "Solid", "270", [2, 8, 18, 32, 32, 13, 2], "Bohrium is synthetic and named after Niels Bohr."),
  e(108, "Hs", "Hassium", 8, 7, "transition-metal", "Solid", "277", [2, 8, 18, 32, 32, 14, 2], "Hassium is synthetic and exists for a short time."),
  e(109, "Mt", "Meitnerium", 9, 7, "unknown", "Solid", "278", [2, 8, 18, 32, 32, 15, 2], "Meitnerium is synthetic and named after Lise Meitner."),
  e(110, "Ds", "Darmstadtium", 10, 7, "unknown", "Solid", "281", [2, 8, 18, 32, 32, 17, 1], "Darmstadtium is synthetic and highly unstable."),
  e(111, "Rg", "Roentgenium", 11, 7, "unknown", "Solid", "282", [2, 8, 18, 32, 32, 17, 2], "Roentgenium is synthetic and radioactive."),
  e(112, "Cn", "Copernicium", 12, 7, "unknown", "Liquid", "285", [2, 8, 18, 32, 32, 18, 2], "Copernicium is synthetic and named after Nicolaus Copernicus."),
  e(113, "Nh", "Nihonium", 13, 7, "unknown", "Solid", "286", [2, 8, 18, 32, 32, 18, 3], "Nihonium is synthetic and was first discovered in Japan."),
  e(114, "Fl", "Flerovium", 14, 7, "unknown", "Solid", "289", [2, 8, 18, 32, 32, 18, 4], "Flerovium is synthetic and very unstable."),
  e(115, "Mc", "Moscovium", 15, 7, "unknown", "Solid", "290", [2, 8, 18, 32, 32, 18, 5], "Moscovium is synthetic and named after the Moscow region."),
  e(116, "Lv", "Livermorium", 16, 7, "unknown", "Solid", "293", [2, 8, 18, 32, 32, 18, 6], "Livermorium is synthetic and radioactive."),
  e(117, "Ts", "Tennessine", 17, 7, "unknown", "Solid", "294", [2, 8, 18, 32, 32, 18, 7], "Tennessine is synthetic and probably behaves a bit like a halogen."),
  e(118, "Og", "Oganesson", 18, 7, "unknown", "Gas", "294", [2, 8, 18, 32, 32, 18, 8], "Oganesson is synthetic and currently the heaviest named element."),
];

let selected = ELEMENTS.find((element) => element.symbol === "C");
let mode = "category";
let searchTerm = "";
let spin = 0;

renderTable();
renderLegend();
selectElement(selected);
requestAnimationFrame(animate);

function e(number, symbol, name, group, period, category, state, mass, shells, fact) {
  const displayPeriod = period === 8 ? 6 : period === 9 ? 7 : period;
  return { number, symbol, name, group, period: displayPeriod, row: period, category, state, mass, shells, fact };
}

function renderTable() {
  tableEl.innerHTML = "";

  ELEMENTS.forEach((element) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `element cat-${element.category}`;
    button.dataset.number = element.number;
    button.style.gridColumn = element.group;
    button.style.gridRow = element.row;
    button.setAttribute("aria-label", `${element.name}, atomic number ${element.number}`);
    button.innerHTML = `
      <span class="element-number">${element.number}</span>
      <span class="element-symbol">${element.symbol}</span>
      <span class="element-name">${element.name}</span>
    `;
    tableEl.appendChild(button);
  });
}

function renderLegend() {
  legendEl.innerHTML = "";
  Object.entries(CATEGORY_LABELS).forEach(([key, label]) => {
    const item = document.createElement("span");
    item.className = "legend-item";
    item.innerHTML = `<span class="swatch" style="background:${CATEGORY_COLORS[key]}"></span>${label}`;
    legendEl.appendChild(item);
  });
}

function selectElement(element) {
  selected = element;
  const label = CATEGORY_LABELS[element.category];

  selectedNumber.textContent = element.number;
  selectedSymbol.textContent = element.symbol;
  selectedName.textContent = element.name;
  detailNumber.textContent = element.number;
  detailSymbol.textContent = element.symbol;
  detailName.textContent = element.name;
  detailCategory.textContent = label;
  detailSubtitle.textContent = `Period ${element.period}, group ${element.group}`;
  atomicNumber.textContent = `${element.number} protons`;
  atomicMass.textContent = element.mass;
  elementState.textContent = element.state;
  shellText.textContent = element.shells.join(", ");
  learningTitle.textContent = `Why ${element.name.toLowerCase()} matters`;
  learningText.textContent = element.fact;
  quizQuestion.textContent = `What number tells you how many protons ${element.name.toLowerCase()} has?`;

  buildQuiz(element);
  updateTableState();
}

function buildQuiz(element) {
  const options = makeNumberOptions(element.number);
  quizOptions.innerHTML = "";
  quizFeedback.textContent = "";
  quizFeedback.className = "quiz-feedback";

  options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option;
    button.dataset.quiz = option;
    quizOptions.appendChild(button);
  });
}

function makeNumberOptions(correct) {
  const values = new Set([correct]);
  values.add(Math.max(1, correct - 2));
  values.add(Math.min(118, correct + 3));
  return Array.from(values).sort(() => Math.random() - 0.5).slice(0, 3);
}

function updateTableState() {
  const normalized = searchTerm.trim().toLowerCase();

  tableEl.querySelectorAll(".element").forEach((button) => {
    const element = ELEMENTS.find((item) => item.number === Number(button.dataset.number));
    const matchesSearch =
      !normalized ||
      element.name.toLowerCase().includes(normalized) ||
      element.symbol.toLowerCase() === normalized ||
      String(element.number) === normalized;
    const matchesMode =
      mode === "category"
        ? element.category === selected.category
        : mode === "state"
          ? element.state === selected.state
          : element.shells.length === selected.shells.length;

    button.classList.toggle("active", element.number === selected.number);
    button.classList.toggle("dimmed", !matchesSearch || !matchesMode);
  });

  modeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
}

function animate() {
  spin += 0.012;
  drawAtom(selected);
  requestAnimationFrame(animate);
}

function drawAtom(element) {
  const width = canvas.width;
  const height = canvas.height;
  const centerX = width / 2;
  const centerY = height / 2 + 4;
  const maxRadius = Math.min(134, 42 + element.shells.length * 17);

  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#fbfefd");
  gradient.addColorStop(1, "#e8f1f2");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(23, 36, 43, 0.08)";
  ctx.beginPath();
  ctx.arc(centerX, centerY, maxRadius + 36, 0, Math.PI * 2);
  ctx.fill();

  element.shells.forEach((count, shellIndex) => {
    const radius = 48 + shellIndex * 22;
    ctx.strokeStyle = "rgba(33, 107, 114, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();

    const shown = Math.min(count, 18);
    for (let i = 0; i < shown; i += 1) {
      const angle = spin * (1.15 - shellIndex * 0.08) + (i / shown) * Math.PI * 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      drawElectron(x, y);
    }
  });

  const nucleusRadius = Math.min(44, 24 + Math.sqrt(element.number) * 2.2);
  ctx.fillStyle = "rgba(23, 36, 43, 0.18)";
  ctx.beginPath();
  ctx.ellipse(centerX + 4, centerY + nucleusRadius + 8, nucleusRadius, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = CATEGORY_COLORS[element.category];
  ctx.beginPath();
  ctx.arc(centerX, centerY, nucleusRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(23, 36, 43, 0.26)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 32px Segoe UI, Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(element.symbol, centerX, centerY - 2);

  ctx.fillStyle = "#17242b";
  ctx.font = "800 15px Segoe UI, Arial";
  ctx.fillText(`${element.number} protons`, centerX, 30);
  ctx.fillText(`${element.shells.reduce((sum, count) => sum + count, 0)} electrons shown in shells`, centerX, height - 24);
}

function drawElectron(x, y) {
  ctx.fillStyle = "#216b72";
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 10px Segoe UI, Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("-", x, y - 1);
}

tableEl.addEventListener("click", (event) => {
  const button = event.target.closest(".element");
  if (!button) {
    return;
  }

  const element = ELEMENTS.find((item) => item.number === Number(button.dataset.number));
  selectElement(element);
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
    updateTableState();
  });
});

searchEl.addEventListener("input", () => {
  searchTerm = searchEl.value;
  updateTableState();
});

quizOptions.addEventListener("click", (event) => {
  const answer = event.target.dataset.quiz;
  if (!answer) {
    return;
  }

  const correct = Number(answer) === selected.number;
  quizFeedback.textContent = correct
    ? `Correct. Atomic number ${selected.number} means ${selected.name} has ${selected.number} protons.`
    : "Try again. The atomic number is the proton count.";
  quizFeedback.className = `quiz-feedback ${correct ? "correct" : "try-again"}`;
});
