import { ExamType, SubjectType, DifficultyLevel, Question } from "../types";

/**
 * Procedural Question Generation & Deduplication Engine
 * Generates mathematically sound, scientifically accurate, randomized English questions
 * across Physics, Chemistry, Mathematics, and Biology.
 *
 * STRICT ZERO-DUPLICATE GUARANTEE:
 * 1. Normalized signature hashing
 * 2. Multi-tier pool selection (Exact chapter -> Subject-wide -> Dynamic Procedural)
 * 3. Dynamic mathematical and conceptual parameterization across 30 distinct templates
 */

export interface GeneratorTemplate {
  subject: SubjectType;
  chapter: string;
  topic: string;
  difficulty: DifficultyLevel;
  generate: (index: number, exam: ExamType) => RawQuestionData;
}

export interface RawQuestionData {
  idPrefix: string;
  chapter: string;
  topic: string;
  difficulty: DifficultyLevel;
  questionText: string;
  correctAnswer: string;
  wrongAnswers: [string, string, string];
  formula?: string;
  explanation: string;
  pyqYear?: string;
}

export function normalizeQuestionSignature(text: string): string {
  const combined = `${text || ""}`.toLowerCase();
  const cleaned = combined.replace(/[^\p{L}\p{N}]/gu, "");
  if (cleaned.length >= 10) {
    return cleaned.slice(0, 350);
  }
  return combined.trim().replace(/\s+/g, " ").slice(0, 350);
}

export function getQuestionSignature(q: Question): string {
  return normalizeQuestionSignature(q.questionText);
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildFinalQuestion(
  raw: RawQuestionData,
  index: number,
  exam: ExamType,
  subject: SubjectType
): Question {
  const rawOptions = [raw.correctAnswer, ...raw.wrongAnswers];

  const indices = [0, 1, 2, 3];
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const shuffledOptions = indices.map((idx) => rawOptions[idx]) as [string, string, string, string];
  const correctOptionIndex = indices.indexOf(0);

  return {
    id: `${raw.idPrefix}_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 7)}`,
    exam,
    subject,
    chapter: raw.chapter,
    topic: raw.topic,
    difficulty: raw.difficulty,
    questionText: raw.questionText,
    options: shuffledOptions,
    correctOption: correctOptionIndex,
    formula: raw.formula,
    explanation: raw.explanation,
    pyqYear: raw.pyqYear || "MHT-CET / NEET Special",
  };
}

/**
 * Deduplicates any question array strictly by ID and normalized text signature.
 */
export function deduplicateQuestionsList(questions: Question[]): Question[] {
  const seenIds = new Set<string>();
  const seenSigs = new Set<string>();
  const seenTexts = new Set<string>();
  const clean: Question[] = [];

  for (const q of questions) {
    if (!q || !q.questionText) continue;

    const cleanText = (q.questionText || "")
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, "");

    const sig = normalizeQuestionSignature(q.questionText);

    if (
      (q.id && seenIds.has(q.id)) ||
      seenSigs.has(sig) ||
      (cleanText.length >= 10 && seenTexts.has(cleanText))
    ) {
      continue;
    }

    if (q.id) seenIds.add(q.id);
    seenSigs.add(sig);
    if (cleanText.length >= 10) seenTexts.add(cleanText);
    clean.push(q);
  }
  return clean;
}

export const PROCEDURAL_TEMPLATES: GeneratorTemplate[] = [
  // =========================================================================
  // PHYSICS TEMPLATES (1 - 11)
  // =========================================================================

  // 1. Rotational Dynamics - Centripetal Acceleration
  {
    subject: "Physics",
    chapter: "Rotational Dynamics",
    topic: "Centripetal Acceleration & Circular Motion",
    difficulty: "Medium",
    generate: () => {
      const radius = getRandomChoice([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 40, 50]);
      const speed = getRandomChoice([3, 4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 30]);
      const acc = (speed * speed) / radius;
      const accFixed = Number.isInteger(acc) ? acc.toString() : acc.toFixed(1);
      return {
        idPrefix: `proc_phy_rot_acc`,
        chapter: "Rotational Dynamics",
        topic: "Centripetal Acceleration & Circular Motion",
        difficulty: "Medium",
        questionText: `An object moves along a circular path of radius ${radius} m with a uniform linear speed of ${speed} m/s. What is its centripetal acceleration?`,
        correctAnswer: `${accFixed} m/s²`,
        wrongAnswers: [
          `${(acc * 2).toFixed(1)} m/s²`,
          `${(acc / 2).toFixed(1)} m/s²`,
          `${(speed / radius).toFixed(1)} m/s²`,
        ],
        formula: `a_c = v² / r = (${speed})² / ${radius} = ${accFixed} m/s²`,
        explanation: `Centripetal acceleration is given by a_c = v² / r. Substituting v = ${speed} m/s and r = ${radius} m gives a_c = ${accFixed} m/s².`,
      };
    },
  },

  // 2. Rotational Dynamics - Moment of Inertia
  {
    subject: "Physics",
    chapter: "Rotational Dynamics",
    topic: "Moment of Inertia",
    difficulty: "Medium",
    generate: () => {
      const mass = getRandomChoice([2, 3, 4, 5, 6, 8, 10, 12]);
      const radius = getRandomChoice([0.5, 1, 1.5, 2, 2.5, 3, 4]);
      const type = getRandomChoice([
        { name: "solid disc about its central transverse axis", factor: 0.5, factorFormula: "1/2 M R²" },
        { name: "thin circular ring about its central transverse axis", factor: 1.0, factorFormula: "M R²" },
        { name: "solid sphere about its central diameter", factor: 0.4, factorFormula: "2/5 M R²" },
        { name: "hollow spherical shell about its diameter", factor: 2 / 3, factorFormula: "2/3 M R²" },
      ]);
      const mi = type.factor * mass * radius * radius;
      const miFixed = mi.toFixed(2);
      return {
        idPrefix: `proc_phy_mi`,
        chapter: "Rotational Dynamics",
        topic: "Moment of Inertia",
        difficulty: "Medium",
        questionText: `Calculate the moment of inertia of a ${type.name} of mass ${mass} kg and radius ${radius} m.`,
        correctAnswer: `${miFixed} kg·m²`,
        wrongAnswers: [
          `${(mi * 2).toFixed(2)} kg·m²`,
          `${(mi * 1.5).toFixed(2)} kg·m²`,
          `${(mi * 0.5).toFixed(2)} kg·m²`,
        ],
        formula: `I = ${type.factorFormula} = ${type.factor.toFixed(2)} × ${mass} × (${radius})² = ${miFixed} kg·m²`,
        explanation: `Using I = ${type.factorFormula} for a ${type.name}, we get I = ${miFixed} kg·m².`,
      };
    },
  },

  // 3. Oscillations - Spring Constant & Time Period
  {
    subject: "Physics",
    chapter: "Oscillations & Waves",
    topic: "Time Period of Spring-Mass System",
    difficulty: "Medium",
    generate: () => {
      const mass = getRandomChoice([1, 2, 4, 9, 16, 25]);
      const k = getRandomChoice([100, 400, 900, 1600, 2500]);
      const freqVal = (Math.sqrt(k) / Math.sqrt(mass)).toFixed(0);
      const ansVal = `(2π / ${freqVal}) s`;
      return {
        idPrefix: `proc_phy_shm`,
        chapter: "Oscillations & Waves",
        topic: "Time Period of Spring-Mass System",
        difficulty: "Medium",
        questionText: `A body of mass ${mass} kg is attached to a light spring of force constant k = ${k} N/m. The time period of its vertical oscillation is:`,
        correctAnswer: ansVal,
        wrongAnswers: [`(2π / ${Math.sqrt(k)}) s`, `(π / ${Math.sqrt(mass)}) s`, `(4π × ${Math.sqrt(k)}) s`],
        formula: `T = 2π √(m/k) = 2π √(${mass}/${k}) = ${ansVal}`,
        explanation: `Period of oscillation for a spring-mass system is T = 2π √(m / k). Substituting m = ${mass} kg and k = ${k} N/m gives T = ${ansVal}.`,
      };
    },
  },

  // 4. Thermodynamics - Carnot Efficiency
  {
    subject: "Physics",
    chapter: "Thermodynamics & Kinetic Theory",
    topic: "Carnot Engine & Efficiency",
    difficulty: "Medium",
    generate: () => {
      const T1_celsius = getRandomChoice([327, 427, 527, 627, 727]);
      const T2_celsius = getRandomChoice([27, 77, 127, 177]);
      const T1 = T1_celsius + 273;
      const T2 = T2_celsius + 273;
      const eff = (1 - T2 / T1) * 100;
      const effFixed = eff.toFixed(1);
      return {
        idPrefix: `proc_phy_carnot`,
        chapter: "Thermodynamics & Kinetic Theory",
        topic: "Carnot Engine & Efficiency",
        difficulty: "Medium",
        questionText: `A Carnot engine operates between source temperature ${T1_celsius}°C and sink temperature ${T2_celsius}°C. What is its percentage efficiency?`,
        correctAnswer: `${effFixed}%`,
        wrongAnswers: [`${(eff * 1.3).toFixed(1)}%`, `${(eff * 0.7).toFixed(1)}%`, `${(100 - eff).toFixed(1)}%`],
        formula: `η = (1 - T₂/T₁) × 100%, where T₁ = ${T1} K, T₂ = ${T2} K`,
        explanation: `Efficiency η = 1 - (T₂/T₁) in Kelvin. T₁ = ${T1_celsius} + 273 = ${T1} K, T₂ = ${T2_celsius} + 273 = ${T2} K. η = 1 - (${T2}/${T1}) = ${effFixed}%.`,
      };
    },
  },

  // 5. Current Electricity - Ohm's Law & Internal Resistance
  {
    subject: "Physics",
    chapter: "Current Electricity",
    topic: "EMF, Internal Resistance and Terminal Voltage",
    difficulty: "Medium",
    generate: () => {
      const emf = getRandomChoice([6, 9, 12, 15, 18, 24]);
      const r = getRandomChoice([0.5, 1, 1.5, 2]);
      const R = getRandomChoice([4, 5, 8, 10, 20]);
      const current = emf / (R + r);
      const vTerminal = current * R;
      return {
        idPrefix: `proc_phy_elec_terminal`,
        chapter: "Current Electricity",
        topic: "EMF and Internal Resistance",
        difficulty: "Medium",
        questionText: `A battery of EMF ${emf} V and internal resistance ${r} Ω is connected across an external resistor of ${R} Ω. What is the terminal potential difference across the battery?`,
        correctAnswer: `${vTerminal.toFixed(2)} V`,
        wrongAnswers: [`${emf.toFixed(2)} V`, `${(vTerminal * 0.75).toFixed(2)} V`, `${current.toFixed(2)} V`],
        formula: `I = E / (R + r) = ${current.toFixed(2)} A, V = I × R = ${vTerminal.toFixed(2)} V`,
        explanation: `Total circuit current I = E / (R + r) = ${emf} / (${R} + ${r}) = ${current.toFixed(2)} A. Terminal voltage V = I × R = ${vTerminal.toFixed(2)} V.`,
      };
    },
  },

  // 6. Optics - Lens Formula
  {
    subject: "Physics",
    chapter: "Ray & Wave Optics",
    topic: "Lens Formula and Magnification",
    difficulty: "Medium",
    generate: () => {
      const f = getRandomChoice([10, 15, 20, 25, 30]);
      const u = getRandomChoice([-20, -30, -40, -50]);
      const inv_v = 1 / f + 1 / u;
      const v = 1 / inv_v;
      return {
        idPrefix: `proc_phy_optics_lens`,
        chapter: "Ray & Wave Optics",
        topic: "Lens Formula",
        difficulty: "Medium",
        questionText: `An object is placed at a distance of ${Math.abs(u)} cm in front of a convex lens of focal length ${f} cm. At what distance from the lens is the real image formed?`,
        correctAnswer: `${v.toFixed(1)} cm`,
        wrongAnswers: [`${(v * 1.5).toFixed(1)} cm`, `${f.toFixed(1)} cm`, `${(Math.abs(u) + f).toFixed(1)} cm`],
        formula: `1/f = 1/v - 1/u => 1/v = 1/${f} - 1/${Math.abs(u)} => v = ${v.toFixed(1)} cm`,
        explanation: `By lens formula 1/f = 1/v - 1/u, substituting f = +${f} cm and u = ${u} cm yields v = +${v.toFixed(1)} cm.`,
      };
    },
  },

  // 7. Electrostatics - Capacitors
  {
    subject: "Physics",
    chapter: "Electrostatics & Current",
    topic: "Capacitance Combinations",
    difficulty: "Easy",
    generate: (idx) => {
      const c1 = getRandomChoice([2, 4, 6, 8, 12]);
      const c2 = getRandomChoice([3, 6, 12, 24]);
      const isParallel = idx % 2 === 0;
      const cEq = isParallel ? c1 + c2 : (c1 * c2) / (c1 + c2);
      const textEn = isParallel
        ? `Two capacitors of capacitance ${c1} µF and ${c2} µF are connected in parallel. What is the equivalent capacitance?`
        : `Two capacitors of capacitance ${c1} µF and ${c2} µF are connected in series. What is the equivalent capacitance?`;
      return {
        idPrefix: `proc_phy_cap_eq`,
        chapter: "Electrostatics & Current",
        topic: "Capacitance Combinations",
        difficulty: "Easy",
        questionText: textEn,
        correctAnswer: `${cEq.toFixed(2)} µF`,
        wrongAnswers: [
          `${(cEq * 2).toFixed(2)} µF`,
          `${(c1 * c2).toFixed(2)} µF`,
          `${Math.abs(c1 - c2).toFixed(2)} µF`,
        ],
        formula: isParallel
          ? `C_eq = C1 + C2 = ${c1} + ${c2} = ${cEq} µF`
          : `1/C_eq = 1/C1 + 1/C2 => C_eq = ${cEq.toFixed(2)} µF`,
        explanation: isParallel
          ? `In parallel combination, equivalent capacitance is C = C1 + C2 = ${cEq} µF.`
          : `In series combination, equivalent capacitance is C = (C1 × C2)/(C1 + C2) = ${cEq.toFixed(2)} µF.`,
      };
    },
  },

  // 8. Modern Physics - De Broglie Wavelength
  {
    subject: "Physics",
    chapter: "Dual Nature of Radiation and Matter",
    topic: "De Broglie Wavelength of Electron",
    difficulty: "Medium",
    generate: () => {
      const vVolt = getRandomChoice([100, 144, 400, 625, 900]);
      const lambda = (12.27 / Math.sqrt(vVolt)).toFixed(3);
      return {
        idPrefix: `proc_phy_debroglie`,
        chapter: "Dual Nature of Radiation and Matter",
        topic: "De Broglie Wavelength",
        difficulty: "Medium",
        questionText: `An electron is accelerated from rest through a potential difference of V = ${vVolt} Volts. What is the de Broglie wavelength associated with it?`,
        correctAnswer: `${lambda} Å`,
        wrongAnswers: [
          `${(parseFloat(lambda) * 2).toFixed(3)} Å`,
          `${(parseFloat(lambda) / 2).toFixed(3)} Å`,
          `${Math.sqrt(vVolt).toFixed(3)} Å`,
        ],
        formula: `λ = 12.27 / √V Å = 12.27 / √${vVolt} = ${lambda} Å`,
        explanation: `For an electron accelerated through V volts, de Broglie wavelength is given by λ = 12.27 / √V Å = ${lambda} Å.`,
      };
    },
  },

  // 9. Gravitation - Escape vs Orbital Speed
  {
    subject: "Physics",
    chapter: "Gravitation",
    topic: "Escape & Orbital Velocity",
    difficulty: "Easy",
    generate: () => {
      const vo = getRandomChoice([5, 7.9, 8, 10, 12]);
      const ve = (vo * Math.SQRT2).toFixed(2);
      return {
        idPrefix: `proc_phy_grav_esc`,
        chapter: "Gravitation",
        topic: "Escape Velocity",
        difficulty: "Easy",
        questionText: `A satellite orbits very close to a planet's surface with an orbital speed of ${vo} km/s. What is the escape velocity from the planet's surface?`,
        correctAnswer: `${ve} km/s`,
        wrongAnswers: [
          `${(vo * 2).toFixed(2)} km/s`,
          `${(vo / Math.SQRT2).toFixed(2)} km/s`,
          `${(vo * 1.732).toFixed(2)} km/s`,
        ],
        formula: `v_e = √2 × v_o = 1.414 × ${vo} = ${ve} km/s`,
        explanation: `Escape velocity from a planet's surface is √2 times the near-surface orbital velocity: v_e = √2 × ${vo} = ${ve} km/s.`,
      };
    },
  },

  // 10. Magnetic Effects of Current - Circular Coil Center Field
  {
    subject: "Physics",
    chapter: "Magnetic Effects of Electric Current",
    topic: "Magnetic Field of Circular Coil",
    difficulty: "Medium",
    generate: () => {
      const turns = getRandomChoice([10, 20, 50, 100]);
      const current = getRandomChoice([1, 2, 4, 5]);
      const radiusCm = getRandomChoice([10, 20, 25]);
      const rMeters = radiusCm / 100;
      const bMicroTesla = ((2 * Math.PI * 1e-7 * turns * current) / rMeters) * 1e6;
      const bFixed = bMicroTesla.toFixed(1);
      return {
        idPrefix: `proc_phy_mag_coil`,
        chapter: "Magnetic Effects of Electric Current",
        topic: "Biot-Savart Law",
        difficulty: "Medium",
        questionText: `A circular coil of ${turns} turns and radius ${radiusCm} cm carries a steady current of ${current} A. Calculate the magnetic field at the centre of the coil (μ₀ = 4π × 10⁻⁷ T·m/A).`,
        correctAnswer: `${bFixed} µT`,
        wrongAnswers: [
          `${(bMicroTesla * 2).toFixed(1)} µT`,
          `${(bMicroTesla / 2).toFixed(1)} µT`,
          `${(bMicroTesla * 0.25).toFixed(1)} µT`,
        ],
        formula: `B = (μ₀ N I) / (2R) = ${bFixed} µT`,
        explanation: `Using Biot-Savart law for the centre of a circular coil, B = (4π×10⁻⁷ × ${turns} × ${current}) / (2 × ${rMeters}) ≈ ${bFixed} µT.`,
      };
    },
  },

  // 11. Wave Optics - YDSE Fringe Width
  {
    subject: "Physics",
    chapter: "Ray & Wave Optics",
    topic: "Young's Double Slit Experiment",
    difficulty: "Medium",
    generate: () => {
      const lambdaNm = getRandomChoice([400, 500, 600, 700]);
      const D = getRandomChoice([1, 1.5, 2]);
      const dMm = getRandomChoice([0.5, 1, 2]);
      const betaMm = ((lambdaNm * 1e-9 * D) / (dMm * 1e-3)) * 1e3;
      const betaFixed = betaMm.toFixed(2);
      return {
        idPrefix: `proc_phy_ydse`,
        chapter: "Ray & Wave Optics",
        topic: "Interference Fringe Width",
        difficulty: "Medium",
        questionText: `In Young's double-slit experiment, light of wavelength ${lambdaNm} nm illuminates slits separated by ${dMm} mm, and the screen is placed ${D} m away. What is the fringe width?`,
        correctAnswer: `${betaFixed} mm`,
        wrongAnswers: [
          `${(betaMm * 2).toFixed(2)} mm`,
          `${(betaMm / 2).toFixed(2)} mm`,
          `${(betaMm * 4).toFixed(2)} mm`,
        ],
        formula: `β = λD / d = (${lambdaNm}×10⁻⁹ × ${D}) / (${dMm}×10⁻³) = ${betaFixed} mm`,
        explanation: `Fringe width in YDSE is β = λD / d. Substituting the given SI values produces β = ${betaFixed} mm.`,
      };
    },
  },

  // =========================================================================
  // CHEMISTRY TEMPLATES (12 - 18)
  // =========================================================================

  // 12. Electrochemistry - Standard Cell Potential
  {
    subject: "Chemistry",
    chapter: "Electrochemistry & Chemical Kinetics",
    topic: "Galvanic Cell & Standard EMF",
    difficulty: "Medium",
    generate: () => {
      const metals = [
        { E_cat: 0.34, E_ano: -0.76, cat: "Cu²⁺/Cu", ano: "Zn²⁺/Zn" },
        { E_cat: 0.8, E_ano: -2.37, cat: "Ag⁺/Ag", ano: "Mg²⁺/Mg" },
        { E_cat: -0.4, E_ano: -0.44, cat: "Cd²⁺/Cd", ano: "Fe²⁺/Fe" },
        { E_cat: 0.34, E_ano: -0.25, cat: "Cu²⁺/Cu", ano: "Ni²⁺/Ni" },
        { E_cat: 0.34, E_ano: -1.66, cat: "Cu²⁺/Cu", ano: "Al³⁺/Al" },
      ];
      const m = getRandomChoice(metals);
      const E_cell = m.E_cat - m.E_ano;
      return {
        idPrefix: `proc_chem_ecell`,
        chapter: "Electrochemistry & Chemical Kinetics",
        topic: "Standard Cell Potential",
        difficulty: "Medium",
        questionText: `For a galvanic cell composed of cathode (${m.cat}, E° = ${m.E_cat > 0 ? "+" : ""}${m.E_cat} V) and anode (${m.ano}, E° = ${m.E_ano > 0 ? "+" : ""}${m.E_ano} V), calculate the standard EMF (E°_cell).`,
        correctAnswer: `${E_cell.toFixed(2)} V`,
        wrongAnswers: [
          `${(E_cell * 0.5).toFixed(2)} V`,
          `${(m.E_cat + m.E_ano).toFixed(2)} V`,
          `${(-E_cell).toFixed(2)} V`,
        ],
        formula: `E°_cell = E°_cathode - E°_anode = (${m.E_cat}) - (${m.E_ano}) = ${E_cell.toFixed(2)} V`,
        explanation: `Standard cell potential E°_cell = E°_cathode - E°_anode. Substituting the reduction potentials gives E°_cell = ${E_cell.toFixed(2)} V.`,
      };
    },
  },

  // 13. Chemical Kinetics - First Order Half Life
  {
    subject: "Chemistry",
    chapter: "Electrochemistry & Chemical Kinetics",
    topic: "First Order Reaction & Half Life",
    difficulty: "Medium",
    generate: () => {
      const k_val = getRandomChoice([0.0693, 0.0231, 0.03465, 0.1386, 0.01155]);
      const t_half = 0.693 / k_val;
      return {
        idPrefix: `proc_chem_kin_t_half`,
        chapter: "Electrochemistry & Chemical Kinetics",
        topic: "First Order Half Life",
        difficulty: "Medium",
        questionText: `The rate constant for a first-order chemical reaction is k = ${k_val} s⁻¹. What is the half-life (t₁/₂) of the reaction?`,
        correctAnswer: `${t_half.toFixed(1)} s`,
        wrongAnswers: [
          `${(t_half * 2).toFixed(1)} s`,
          `${(t_half / 2).toFixed(1)} s`,
          `${(k_val * 100).toFixed(1)} s`,
        ],
        formula: `t₁/₂ = 0.693 / k = 0.693 / ${k_val} = ${t_half.toFixed(1)} s`,
        explanation: `For a first-order reaction, half-life is independent of initial concentration: t₁/₂ = 0.693 / k = ${t_half.toFixed(1)} s.`,
      };
    },
  },

  // 14. Solutions - Osmotic Pressure
  {
    subject: "Chemistry",
    chapter: "Solutions & Colligative Properties",
    topic: "Osmotic Pressure Calculation",
    difficulty: "Medium",
    generate: () => {
      const M = getRandomChoice([0.1, 0.2, 0.25, 0.5, 1.0, 1.5]);
      const T_celsius = getRandomChoice([27, 37, 47, 57]);
      const T_kelvin = T_celsius + 273;
      const R = 0.0821;
      const pi = M * R * T_kelvin;
      return {
        idPrefix: `proc_chem_osmotic`,
        chapter: "Solutions & Colligative Properties",
        topic: "Osmotic Pressure",
        difficulty: "Medium",
        questionText: `What is the osmotic pressure (π) of a ${M} M non-electrolyte aqueous solution at ${T_celsius}°C? (Take R = 0.0821 L·atm/mol·K)`,
        correctAnswer: `${pi.toFixed(2)} atm`,
        wrongAnswers: [
          `${(pi * 1.5).toFixed(2)} atm`,
          `${(pi * 0.5).toFixed(2)} atm`,
          `${(M * T_celsius).toFixed(2)} atm`,
        ],
        formula: `π = C R T = ${M} × 0.0821 × ${T_kelvin} = ${pi.toFixed(2)} atm`,
        explanation: `Osmotic pressure π = CRT. Converting T to Kelvin (${T_celsius} + 273 = ${T_kelvin} K), π = ${M} × 0.0821 × ${T_kelvin} = ${pi.toFixed(2)} atm.`,
      };
    },
  },

  // 15. Structure of Atom - Photon Energy
  {
    subject: "Chemistry",
    chapter: "Structure of Atom",
    topic: "Planck Quantum Theory & Photon Energy",
    difficulty: "Medium",
    generate: () => {
      const wavelengths = [
        { val: 300, energy: "6.626 × 10⁻¹⁹ J", wrong: ["3.313 × 10⁻¹⁹ J", "13.25 × 10⁻¹⁹ J", "1.98 × 10⁻¹⁹ J"] },
        { val: 400, energy: "4.969 × 10⁻¹⁹ J", wrong: ["2.484 × 10⁻¹⁹ J", "9.938 × 10⁻¹⁹ J", "6.626 × 10⁻¹⁹ J"] },
        { val: 600, energy: "3.313 × 10⁻¹⁹ J", wrong: ["6.626 × 10⁻¹⁹ J", "1.656 × 10⁻¹⁹ J", "4.969 × 10⁻¹⁹ J"] },
      ];
      const w = getRandomChoice(wavelengths);
      return {
        idPrefix: `proc_chem_atom_photon`,
        chapter: "Structure of Atom",
        topic: "Photon Energy",
        difficulty: "Medium",
        questionText: `Calculate the energy of a single photon of electromagnetic radiation having a wavelength of λ = ${w.val} nm. (h = 6.626 × 10⁻³⁴ J·s, c = 3 × 10⁸ m/s)`,
        correctAnswer: w.energy,
        wrongAnswers: w.wrong as [string, string, string],
        formula: `E = h c / λ = (6.626 × 10⁻³⁴ × 3 × 10⁸) / (${w.val} × 10⁻⁹) = ${w.energy}`,
        explanation: `Using the Planck-Einstein relation E = hc/λ with λ = ${w.val} × 10⁻⁹ m gives E = ${w.energy}.`,
      };
    },
  },

  // 16. Solid State - Edge Length and Atomic Radius
  {
    subject: "Chemistry",
    chapter: "Solid State",
    topic: "Cubic Unit Cell Packing",
    difficulty: "Easy",
    generate: () => {
      const lattices = [
        { name: "Simple Cubic (SC)", edge: 400, factor: 0.5, wrong: ["141.4 pm", "173.2 pm", "282.8 pm"] },
        { name: "Body-Centred Cubic (BCC)", edge: 400, factor: Math.sqrt(3) / 4, wrong: ["200.0 pm", "141.4 pm", "100.0 pm"] },
        { name: "Face-Centred Cubic (FCC)", edge: 400, factor: 1 / (2 * Math.SQRT2), wrong: ["200.0 pm", "173.2 pm", "282.8 pm"] },
        { name: "Face-Centred Cubic (FCC)", edge: 500, factor: 1 / (2 * Math.SQRT2), wrong: ["250.0 pm", "216.5 pm", "125.0 pm"] },
      ];
      const l = getRandomChoice(lattices);
      const r = (l.edge * l.factor).toFixed(1);
      return {
        idPrefix: `proc_chem_solid_radius`,
        chapter: "Solid State",
        topic: "Atomic Radius in Unit Cell",
        difficulty: "Easy",
        questionText: `A metal crystallizes in a ${l.name} lattice with a unit cell edge length of a = ${l.edge} pm. What is the radius of the metal atom?`,
        correctAnswer: `${r} pm`,
        wrongAnswers: l.wrong as [string, string, string],
        formula: l.name.includes("FCC") ? "r = a / (2√2)" : l.name.includes("BCC") ? "r = (√3 / 4) a" : "r = a / 2",
        explanation: `For a ${l.name} unit cell with edge length ${l.edge} pm, the atomic radius evaluates to ${r} pm.`,
      };
    },
  },

  // 17. Chemical Equilibrium - Kp and Kc relation
  {
    subject: "Chemistry",
    chapter: "Chemical Equilibrium",
    topic: "Relation between Kp and Kc",
    difficulty: "Medium",
    generate: () => {
      const scenarios = [
        { rxn: "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)", dn: -2, ans: "Kp = Kc (RT)⁻²", wrong: ["Kp = Kc (RT)²", "Kp = Kc (RT)⁻¹", "Kp = Kc"] },
        { rxn: "PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)", dn: 1, ans: "Kp = Kc (RT)", wrong: ["Kp = Kc (RT)⁻¹", "Kp = Kc (RT)²", "Kp = Kc"] },
        { rxn: "2SO₃(g) ⇌ 2SO₂(g) + O₂(g)", dn: 1, ans: "Kp = Kc (RT)", wrong: ["Kp = Kc (RT)⁻¹", "Kp = Kc (RT)⁻²", "Kp = Kc"] },
        { rxn: "H₂(g) + I₂(g) ⇌ 2HI(g)", dn: 0, ans: "Kp = Kc", wrong: ["Kp = Kc (RT)", "Kp = Kc (RT)⁻¹", "Kp = Kc (RT)²"] },
      ];
      const s = getRandomChoice(scenarios);
      return {
        idPrefix: `proc_chem_kpkc`,
        chapter: "Chemical Equilibrium",
        topic: "Kp vs Kc",
        difficulty: "Medium",
        questionText: `For the gaseous reversible equilibrium ${s.rxn}, what is the correct relation between Kp and Kc?`,
        correctAnswer: s.ans,
        wrongAnswers: s.wrong as [string, string, string],
        formula: `Kp = Kc (RT)^Δn_g, where Δn_g = ${s.dn}`,
        explanation: `Counting gaseous moles Δn_g = n_products - n_reactants gives Δn_g = ${s.dn}, so ${s.ans}.`,
      };
    },
  },

  // 18. Ionic Equilibrium - Weak Acid pH
  {
    subject: "Chemistry",
    chapter: "Ionic Equilibrium",
    topic: "Ostwald Dilution Law & pH",
    difficulty: "Medium",
    generate: () => {
      const cases = [
        { C: "0.1 M", Ka: "1 × 10⁻⁵", pH: "3.0", wrong: ["2.0", "4.0", "5.0"] },
        { C: "0.01 M", Ka: "1 × 10⁻⁴", pH: "3.0", wrong: ["2.0", "4.0", "6.0"] },
        { C: "0.1 M", Ka: "1 × 10⁻⁷", pH: "4.0", wrong: ["3.0", "5.0", "7.0"] },
        { C: "0.01 M", Ka: "1 × 10⁻⁶", pH: "4.0", wrong: ["3.0", "5.0", "8.0"] },
      ];
      const c = getRandomChoice(cases);
      return {
        idPrefix: `proc_chem_weak_ph`,
        chapter: "Ionic Equilibrium",
        topic: "pH of Weak Acid",
        difficulty: "Medium",
        questionText: `Calculate the pH of a ${c.C} aqueous solution of a weak monobasic acid HA having dissociation constant Ka = ${c.Ka}.`,
        correctAnswer: c.pH,
        wrongAnswers: c.wrong as [string, string, string],
        formula: `[H⁺] = √(Ka × C), pH = -log₁₀[H⁺]`,
        explanation: `Using Ostwald's dilution approximation [H⁺] = √(Ka × C), taking -log₁₀[H⁺] yields pH = ${c.pH}.`,
      };
    },
  },

  // =========================================================================
  // BIOLOGY TEMPLATES (19 - 24)
  // =========================================================================

  // 19. Genetics - Mendelian Cross Ratios
  {
    subject: "Biology",
    chapter: "Principles of Inheritance and Variation (Genetics)",
    topic: "Mendelian Cross Ratios",
    difficulty: "Medium",
    generate: () => {
      const crosses = [
        {
          type: "Mendelian monohybrid cross phenotypic ratio in F2 generation",
          ratio: "3 : 1",
          wrong: ["1 : 2 : 1", "9 : 3 : 3 : 1", "1 : 1"],
        },
        {
          type: "Mendelian monohybrid cross genotypic ratio in F2 generation",
          ratio: "1 : 2 : 1",
          wrong: ["3 : 1", "9 : 3 : 3 : 1", "1 : 1 : 1 : 1"],
        },
        {
          type: "Mendelian dihybrid cross phenotypic ratio in F2 generation",
          ratio: "9 : 3 : 3 : 1",
          wrong: ["9 : 7", "12 : 3 : 1", "1 : 2 : 2 : 4 : 1 : 2 : 1 : 2 : 1"],
        },
        {
          type: "Mendelian dihybrid test cross ratio",
          ratio: "1 : 1 : 1 : 1",
          wrong: ["9 : 3 : 3 : 1", "3 : 1", "1 : 2 : 1"],
        },
      ];
      const c = getRandomChoice(crosses);
      return {
        idPrefix: `proc_bio_genetics_ratio`,
        chapter: "Principles of Inheritance and Variation (Genetics)",
        topic: "Mendel Cross Ratios",
        difficulty: "Medium",
        questionText: `According to classical genetics, what is the ${c.type}?`,
        correctAnswer: c.ratio,
        wrongAnswers: c.wrong as [string, string, string],
        formula: `Mendelian Standard Ratios: Monohybrid (3:1 / 1:2:1), Dihybrid (9:3:3:1 / 1:1:1:1)`,
        explanation: `In standard Mendelian genetics with complete dominance, the ${c.type} is ${c.ratio}.`,
      };
    },
  },

  // 20. Cell Biology - Stages of Meiosis
  {
    subject: "Biology",
    chapter: "Cell Structure and Cell Division",
    topic: "Meiosis Stages & Crossing Over",
    difficulty: "Medium",
    generate: () => {
      const stages = [
        { name: "Pachytene (Prophase I)", event: "Crossing over and recombination nodule formation" },
        { name: "Diplotene (Prophase I)", event: "Dissolution of synaptonemal complex and appearance of X-shaped chiasmata" },
        { name: "Zygotene (Prophase I)", event: "Synapsis of homologous chromosomes and formation of synaptonemal complex" },
        { name: "Metaphase I", event: "Bivalent chromosomes align symmetrically on the equatorial plate" },
        { name: "Anaphase I", event: "Homologous chromosomes segregate to opposite poles while sister chromatids remain united" },
      ];
      const s = getRandomChoice(stages);
      return {
        idPrefix: `proc_bio_meiosis`,
        chapter: "Cell Structure and Cell Division",
        topic: "Meiosis Stages & Events",
        difficulty: "Medium",
        questionText: `During which specific stage of meiotic cell division does '${s.event}' characteristically take place?`,
        correctAnswer: s.name,
        wrongAnswers: ["Leptotene", "Telophase I", "Diakinesis"].filter((st) => !s.name.includes(st)).slice(0, 3) as [
          string,
          string,
          string
        ],
        formula: `Prophase I sequence: Leptotene -> Zygotene -> Pachytene -> Diplotene -> Diakinesis`,
        explanation: `During meiotic cell division, ${s.event.toLowerCase()} occurs specifically during ${s.name}.`,
      };
    },
  },

  // 21. Plant Physiology - Photosynthesis
  {
    subject: "Biology",
    chapter: "Photosynthesis & Respiration in Plants",
    topic: "Light Reaction & Carbon Fixation",
    difficulty: "Easy",
    generate: () => {
      const facts = [
        {
          qEn: "The primary assimilatory power products generated during the light reactions of photosynthesis are:",
          ansEn: "ATP, NADPH and O₂",
          wEn: ["Glucose and Starch", "ADP and NADP⁺", "RuBP and 3-PGA"],
        },
        {
          qEn: "The primary CO₂ acceptor molecule in the C3 cycle (Calvin cycle) is:",
          ansEn: "Ribulose-1,5-bisphosphate (RuBP)",
          wEn: ["Phosphoenolpyruvate (PEP)", "Oxaloacetic acid (OAA)", "Phosphoglyceraldehyde (PGAL)"],
        },
        {
          qEn: "The primary CO₂ acceptor molecule in C4 plant mesophyll cells is:",
          ansEn: "Phosphoenolpyruvate (PEP)",
          wEn: ["RuBP", "Malic acid", "Pyruvic acid"],
        },
      ];
      const f = getRandomChoice(facts);
      return {
        idPrefix: `proc_bio_photosynth`,
        chapter: "Photosynthesis & Respiration in Plants",
        topic: "Photosynthesis Mechanisms",
        difficulty: "Easy",
        questionText: f.qEn,
        correctAnswer: f.ansEn,
        wrongAnswers: f.wEn as [string, string, string],
        formula: `Light Reactions: H₂O + NADP⁺ + ADP + Pi -> O₂ + NADPH + ATP`,
        explanation: `In plant physiology, ${f.ansEn} is the established biochemical product/acceptor in this photosynthetic step.`,
      };
    },
  },

  // 22. Human Physiology - Blood Clotting
  {
    subject: "Biology",
    chapter: "Body Fluids and Circulation",
    topic: "Blood Clotting Mechanism",
    difficulty: "Easy",
    generate: () => {
      const items = [
        { name: "Calcium ion (Ca²⁺)", role: "essential mineral ion required at almost all stages of the blood coagulation cascade" },
        { name: "Thrombin", role: "active enzyme that converts soluble fibrinogen into insoluble fibrin meshwork" },
        { name: "Vitamin K", role: "essential vitamin required for hepatic synthesis of prothrombin and clotting factors" },
      ];
      const item = getRandomChoice(items);
      return {
        idPrefix: `proc_bio_clotting`,
        chapter: "Body Fluids and Circulation",
        topic: "Blood Coagulation Cascade",
        difficulty: "Easy",
        questionText: `Which of the following is the ${item.role}?`,
        correctAnswer: item.name,
        wrongAnswers: ["Sodium ion (Na⁺)", "Potassium ion (K⁺)", "Vitamin D"],
        formula: `Coagulation: Prothrombin --(Thrombokinase + Ca²⁺)--> Thrombin; Fibrinogen --(Thrombin)--> Fibrin Clot`,
        explanation: `${item.name} plays a vital role in hemostasis as the ${item.role}.`,
      };
    },
  },

  // 23. Evolution - Hardy-Weinberg Principle
  {
    subject: "Biology",
    chapter: "Evolution",
    topic: "Hardy-Weinberg Equilibrium",
    difficulty: "Medium",
    generate: () => {
      const pVal = getRandomChoice([0.6, 0.7, 0.8, 0.9]);
      const qVal = Number((1 - pVal).toFixed(1));
      const het = (2 * pVal * qVal).toFixed(2);
      return {
        idPrefix: `proc_bio_hardy`,
        chapter: "Evolution",
        topic: "Allele & Genotype Frequencies",
        difficulty: "Medium",
        questionText: `In a population in Hardy-Weinberg equilibrium, the frequency of the dominant allele (p) is ${pVal}. What is the frequency of heterozygous individuals (2pq)?`,
        correctAnswer: het,
        wrongAnswers: [(pVal * pVal).toFixed(2), (qVal * qVal).toFixed(2), (pVal * qVal).toFixed(2)],
        formula: `p + q = 1; p² + 2pq + q² = 1 => 2pq = 2 × ${pVal} × ${qVal} = ${het}`,
        explanation: `Since p + q = 1, q = 1 - ${pVal} = ${qVal}. Therefore heterozygous frequency 2pq = 2 × ${pVal} × ${qVal} = ${het}.`,
      };
    },
  },

  // 24. Ecology - Lindeman 10% Energy Law
  {
    subject: "Biology",
    chapter: "Ecosystem",
    topic: "Energy Flow Across Trophic Levels",
    difficulty: "Easy",
    generate: () => {
      const sunEnergy = getRandomChoice([10000, 20000, 50000, 100000]);
      const producer = sunEnergy * 0.01;
      const primary = producer * 0.1;
      const secondary = primary * 0.1;
      return {
        idPrefix: `proc_bio_eco10`,
        chapter: "Ecosystem",
        topic: "Lindeman 10% Law",
        difficulty: "Easy",
        questionText: `If ${sunEnergy} J of solar energy is incident on plants, and plants trap 1% into net biomass, how much energy reaches the secondary consumer level (3rd trophic level)?`,
        correctAnswer: `${secondary.toFixed(1)} J`,
        wrongAnswers: [`${producer.toFixed(1)} J`, `${primary.toFixed(1)} J`, `${(secondary / 10).toFixed(2)} J`],
        formula: `Producers = 1% of solar; each subsequent trophic transfer = 10%`,
        explanation: `Plants fix 1% of ${sunEnergy} J = ${producer} J. Primary consumers receive 10% (${primary} J), and secondary consumers receive 10% of that (${secondary.toFixed(1)} J).`,
      };
    },
  },

  // =========================================================================
  // MATHEMATICS TEMPLATES (25 - 30)
  // =========================================================================

  // 25. Integration - Standard Definite Integrals
  {
    subject: "Mathematics",
    chapter: "Definite & Indefinite Integration",
    topic: "Definite Integral of Linear Function",
    difficulty: "Medium",
    generate: () => {
      const a = getRandomInt(1, 4);
      const b = a + getRandomInt(1, 4);
      const m = getRandomChoice([2, 4, 6, 8]);
      const integralVal = (m * (b * b - a * a)) / 2;
      return {
        idPrefix: `proc_math_def_int`,
        chapter: "Definite & Indefinite Integration",
        topic: "Definite Integrals",
        difficulty: "Medium",
        questionText: `Evaluate the definite integral: ∫ from ${a} to ${b} (${m}x) dx.`,
        correctAnswer: `${integralVal}`,
        wrongAnswers: [`${integralVal + m}`, `${integralVal - a}`, `${integralVal * 2}`],
        formula: `∫ (${m}x) dx = [${m} x² / 2] from ${a} to ${b} = ${m / 2} × (${b}² - ${a}²) = ${integralVal}`,
        explanation: `Integrating ${m}x gives (${m}/2)x². Evaluating between [${a}, ${b}] gives (${m}/2) × (${b * b} - ${a * a}) = ${integralVal}.`,
      };
    },
  },

  // 26. Matrices - Determinant of 2x2 Matrix
  {
    subject: "Mathematics",
    chapter: "Matrices & Determinants",
    topic: "Determinant Calculation",
    difficulty: "Easy",
    generate: () => {
      const a11 = getRandomInt(2, 7);
      const a12 = getRandomInt(1, 6);
      const a21 = getRandomInt(1, 5);
      const a22 = getRandomInt(2, 8);
      const det = a11 * a22 - a12 * a21;
      return {
        idPrefix: `proc_math_det`,
        chapter: "Matrices & Determinants",
        topic: "Determinant Calculation",
        difficulty: "Easy",
        questionText: `Find the determinant of the 2×2 matrix A = [[${a11}, ${a12}], [${a21}, ${a22}]].`,
        correctAnswer: `${det}`,
        wrongAnswers: [`${det + 2}`, `${det - 3}`, `${a11 * a22 + a12 * a21}`],
        formula: `|A| = (a₁₁ × a₂₂) - (a₁₂ × a₂₁) = (${a11} × ${a22}) - (${a12} × ${a21}) = ${det}`,
        explanation: `Determinant of a 2×2 matrix is ad - bc = (${a11} × ${a22}) - (${a12} × ${a21}) = ${det}.`,
      };
    },
  },

  // 27. Matrices - Adjoint Determinant |adj A|
  {
    subject: "Mathematics",
    chapter: "Matrices & Determinants",
    topic: "Determinant of Adjoint Matrix",
    difficulty: "Medium",
    generate: () => {
      const detA = getRandomChoice([2, 3, 4, 5, -2, -3]);
      const order = getRandomChoice([3, 4]);
      const adjDet = Math.pow(detA, order - 1);
      return {
        idPrefix: `proc_math_adj_det`,
        chapter: "Matrices & Determinants",
        topic: "Properties of Adjoint",
        difficulty: "Medium",
        questionText: `If A is a square matrix of order ${order} such that |A| = ${detA}, what is the value of |adj(A)|?`,
        correctAnswer: `${adjDet}`,
        wrongAnswers: [`${detA}`, `${Math.pow(detA, order)}`, `${adjDet + 2}`],
        formula: `|adj(A)| = |A|^(n - 1) = (${detA})^(${order - 1}) = ${adjDet}`,
        explanation: `For any non-singular square matrix of order n, |adj(A)| = |A|^(n - 1). Here (${detA})^(${order} - 1) = ${adjDet}.`,
      };
    },
  },

  // 28. Vectors - Dot Product
  {
    subject: "Mathematics",
    chapter: "Vectors & 3D Geometry",
    topic: "Scalar (Dot) Product",
    difficulty: "Easy",
    generate: () => {
      const x1 = getRandomInt(1, 5);
      const y1 = getRandomInt(1, 5);
      const z1 = getRandomInt(1, 5);
      const x2 = getRandomInt(1, 5);
      const y2 = getRandomInt(1, 5);
      const z2 = getRandomInt(1, 5);
      const dot = x1 * x2 + y1 * y2 + z1 * z2;
      return {
        idPrefix: `proc_math_vector_dot`,
        chapter: "Vectors & 3D Geometry",
        topic: "Vector Dot Product",
        difficulty: "Easy",
        questionText: `Find the dot product of vectors a = ${x1}i + ${y1}j + ${z1}k and b = ${x2}i + ${y2}j + ${z2}k.`,
        correctAnswer: `${dot}`,
        wrongAnswers: [`${dot + 4}`, `${dot - 2}`, `${x1 * x2 * y1 * y2}`],
        formula: `a · b = (${x1}×${x2}) + (${y1}×${y2}) + (${z1}×${z2}) = ${dot}`,
        explanation: `The scalar dot product is the sum of products of corresponding components: (${x1}×${x2}) + (${y1}×${y2}) + (${z1}×${z2}) = ${dot}.`,
      };
    },
  },

  // 29. Probability - Conditional Probability
  {
    subject: "Mathematics",
    chapter: "Probability & Statistics",
    topic: "Conditional Probability Formula",
    difficulty: "Easy",
    generate: () => {
      const pB = getRandomChoice([0.4, 0.5, 0.6, 0.8]);
      const pAB = getRandomChoice([0.1, 0.2, 0.24, 0.3]);
      const pAgivenB = (pAB / pB).toFixed(2);
      return {
        idPrefix: `proc_math_prob_cond`,
        chapter: "Probability & Statistics",
        topic: "Conditional Probability",
        difficulty: "Easy",
        questionText: `If P(B) = ${pB} and P(A ∩ B) = ${pAB}, calculate the conditional probability P(A | B).`,
        correctAnswer: `${pAgivenB}`,
        wrongAnswers: [`${(pAB * pB).toFixed(2)}`, `${(pB - pAB).toFixed(2)}`, `0.95`],
        formula: `P(A | B) = P(A ∩ B) / P(B) = ${pAB} / ${pB} = ${pAgivenB}`,
        explanation: `By definition of conditional probability, P(A | B) = P(A ∩ B) / P(B) = ${pAB} / ${pB} = ${pAgivenB}.`,
      };
    },
  },

  // 30. Circle Geometry - Center & Radius
  {
    subject: "Mathematics",
    chapter: "Conic Sections & Circle",
    topic: "General Equation of a Circle",
    difficulty: "Medium",
    generate: () => {
      const h = getRandomInt(1, 5);
      const k = getRandomInt(1, 5);
      const r = getRandomChoice([2, 3, 4, 5]);
      const c = h * h + k * k - r * r;
      return {
        idPrefix: `proc_math_circle_rad`,
        chapter: "Conic Sections & Circle",
        topic: "Radius of Circle",
        difficulty: "Medium",
        questionText: `Find the radius of the circle given by the equation x² + y² - ${2 * h}x - ${2 * k}y ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = 0.`,
        correctAnswer: `${r} units`,
        wrongAnswers: [`${r * 2} units`, `${r + 2} units`, `${Math.max(1, r - 1)} units`],
        formula: `r = √(g² + f² - c) = √(${h}² + ${k}² - (${c})) = ${r}`,
        explanation: `Comparing with x² + y² + 2gx + 2fy + c = 0 gives g = -${h}, f = -${k}. Thus radius r = √(${h * h} + ${k * k} - ${c}) = ${r} units.`,
      };
    },
  },

  // 31. Chemistry - Molarity Calculation
  {
    subject: "Chemistry",
    chapter: "Some Basic Concepts of Chemistry & Solutions",
    topic: "Molarity of Aqueous Solution",
    difficulty: "Easy",
    generate: () => {
      const naohMoles = getRandomChoice([0.2, 0.25, 0.4, 0.5, 0.75, 1.2, 1.5, 2.0]);
      const grams = (naohMoles * 40).toFixed(1).replace(/\.0$/, "");
      const volMl = getRandomChoice([250, 500, 1000, 2000]);
      const M = ((naohMoles * 1000) / volMl).toFixed(2);
      return {
        idPrefix: `proc_chem_molarity`,
        chapter: "Solutions & Colligative Properties",
        topic: "Molarity Calculation",
        difficulty: "Easy",
        questionText: `What is the molarity of a solution prepared by dissolving ${grams} g of NaOH (molar mass = 40 g/mol) in water to make a total volume of ${volMl} mL?`,
        correctAnswer: `${M} M`,
        wrongAnswers: [
          `${(Number(M) * 2).toFixed(2)} M`,
          `${(Number(M) / 2).toFixed(2)} M`,
          `${(naohMoles + 0.1).toFixed(2)} M`,
        ],
        formula: `M = (mass / molar mass) × (1000 / V_mL)`,
        explanation: `Moles of NaOH = ${grams}/40 = ${naohMoles} mol. Volume = ${volMl / 1000} L, so Molarity = ${M} M.`,
      };
    },
  },

  // 32. Chemistry - Strong Base / Acid pH Numerical
  {
    subject: "Chemistry",
    chapter: "Ionic Equilibrium",
    topic: "pH of Strong Acid and Base",
    difficulty: "Easy",
    generate: () => {
      const exp = getRandomChoice([1, 2, 3, 4, 5]);
      const coeff = getRandomChoice([1, 2, 5]);
      const isBase = coeff % 2 === 0;
      const concStr = `${coeff} × 10⁻${exp} M`;
      const logC = Math.log10(coeff);
      const val = Number((exp - logC).toFixed(2));
      const pH = isBase ? Number((14 - val).toFixed(2)) : val;
      return {
        idPrefix: `proc_chem_strong_ph`,
        chapter: "Ionic Equilibrium",
        topic: "pH Scale Numerical",
        difficulty: "Easy",
        questionText: isBase
          ? `Calculate the pH of an aqueous NaOH solution of concentration ${concStr} at 298 K. (Take log₁₀2 = 0.30, log₁₀5 = 0.70)`
          : `Calculate the pH of an aqueous HCl solution of concentration ${concStr} at 298 K. (Take log₁₀2 = 0.30, log₁₀5 = 0.70)`,
        correctAnswer: `${pH.toFixed(1)}`,
        wrongAnswers: [
          `${(14 - pH + 0.5).toFixed(1)}`,
          `${(pH + 1.0).toFixed(1)}`,
          `${Math.max(0.5, pH - 1.5).toFixed(1)}`,
        ],
        formula: isBase ? `pOH = -log₁₀[OH⁻]; pH = 14 - pOH` : `pH = -log₁₀[H⁺]`,
        explanation: isBase
          ? `pOH = ${exp} - log₁₀(${coeff}) ≈ ${val.toFixed(1)}, hence pH = 14 - ${val.toFixed(1)} = ${pH.toFixed(1)}.`
          : `pH = -log₁₀(${coeff} × 10⁻${exp}) = ${exp} - log₁₀(${coeff}) ≈ ${pH.toFixed(1)}.`,
      };
    },
  },

  // 33. Chemistry - Ideal Gas Law Numerical
  {
    subject: "Chemistry",
    chapter: "Thermodynamics & Gaseous State",
    topic: "Ideal Gas Equation PV = nRT",
    difficulty: "Medium",
    generate: () => {
      const n = getRandomChoice([1, 2, 3, 4]);
      const T = getRandomChoice([300, 350, 400, 450, 500]);
      const V = getRandomChoice([4.1, 8.2, 16.4, 24.6]);
      const P = (n * 0.082 * T) / V;
      return {
        idPrefix: `proc_chem_ideal_gas`,
        chapter: "Thermodynamics",
        topic: "Ideal Gas Law",
        difficulty: "Medium",
        questionText: `${n} mol of an ideal gas is confined in a rigid vessel of volume ${V} L at ${T} K. What pressure does it exert? (Take R = 0.082 L·atm/mol·K)`,
        correctAnswer: `${P.toFixed(1)} atm`,
        wrongAnswers: [
          `${(P * 2).toFixed(1)} atm`,
          `${(P / 2).toFixed(1)} atm`,
          `${(P + 1.5).toFixed(1)} atm`,
        ],
        formula: `P = nRT / V = (${n} × 0.082 × ${T}) / ${V}`,
        explanation: `Using the ideal gas equation PV = nRT, P = (${n} × 0.082 × ${T}) / ${V} = ${P.toFixed(1)} atm.`,
      };
    },
  },

  // 34. Chemistry - First Order Rate Constant Time Calculation
  {
    subject: "Chemistry",
    chapter: "Chemical Kinetics",
    topic: "First Order Reaction Fraction Remaining",
    difficulty: "Medium",
    generate: () => {
      const halfLife = getRandomChoice([10, 15, 20, 25, 30, 40]);
      const nHalfLives = getRandomChoice([2, 3, 4]);
      const totalTime = halfLife * nHalfLives;
      const pctRemaining = Number((100 / Math.pow(2, nHalfLives)).toFixed(2));
      return {
        idPrefix: `proc_chem_kin_rem`,
        chapter: "Chemical Kinetics",
        topic: "First Order Half-Life Decay",
        difficulty: "Medium",
        questionText: `A first-order decomposition reaction has a half-life of ${halfLife} minutes. What percentage of the initial reactant remains unreacted after ${totalTime} minutes?`,
        correctAnswer: `${pctRemaining}%`,
        wrongAnswers: [
          `${(pctRemaining * 2).toFixed(2)}%`,
          `${(100 - pctRemaining).toFixed(2)}%`,
          `${(pctRemaining / 2).toFixed(2)}%`,
        ],
        formula: `Fraction remaining = (1/2)^n where n = t / t₁/₂ = ${nHalfLives}`,
        explanation: `Number of half-lives n = ${totalTime}/${halfLife} = ${nHalfLives}. Remaining percentage = 100 × (1/2)^${nHalfLives} = ${pctRemaining}%.`,
      };
    },
  },

  // 35. Biology - Chargaff's Rule DNA Base Composition
  {
    subject: "Biology",
    chapter: "Molecular Basis of Inheritance",
    topic: "Chargaff's Rule Numerical",
    difficulty: "Easy",
    generate: () => {
      const adenPct = getRandomChoice([14, 16, 18, 22, 24, 28, 32, 34]);
      const cytPct = 50 - adenPct;
      return {
        idPrefix: `proc_bio_chargaff`,
        chapter: "Molecular Basis of Inheritance",
        topic: "Chargaff Base Pairing Rule",
        difficulty: "Easy",
        questionText: `In a double-stranded DNA sample obeying Chargaff's rules, Adenine (A) constitutes ${adenPct}% of the total nitrogenous bases. What is the percentage of Cytosine (C) in this DNA?`,
        correctAnswer: `${cytPct}%`,
        wrongAnswers: [`${adenPct}%`, `${100 - adenPct}%`, `${adenPct * 2}%`],
        formula: `A = T and G = C; %A + %C = 50%`,
        explanation: `Since A = T = ${adenPct}%, together A + T = ${2 * adenPct}%. Remaining ${100 - 2 * adenPct}% is shared equally by G and C, giving C = ${cytPct}%.`,
      };
    },
  },

  // 36. Biology - Genetics Gamete Types Numerical
  {
    subject: "Biology",
    chapter: "Principles of Inheritance and Variation (Genetics)",
    topic: "Types of Gametes Formula 2ⁿ",
    difficulty: "Easy",
    generate: () => {
      const genotypes = [
        { geno: "AaBbCc", n: 3 },
        { geno: "AaBbCcDd", n: 4 },
        { geno: "AAbbCcDd", n: 2 },
        { geno: "AaBBCcDdEe", n: 4 },
        { geno: "AaBbCCddEe", n: 3 },
        { geno: "AaBb", n: 2 },
      ];
      const g = getRandomChoice(genotypes);
      const gametes = Math.pow(2, g.n);
      return {
        idPrefix: `proc_bio_gametes`,
        chapter: "Principles of Inheritance and Variation (Genetics)",
        topic: "Gamete Diversity",
        difficulty: "Easy",
        questionText: `How many genetically distinct types of gametes can be produced by an organism with the genotype ${g.geno} assuming independent assortment?`,
        correctAnswer: `${gametes}`,
        wrongAnswers: [`${gametes * 2}`, `${g.n * 2}`, `${Math.max(1, gametes / 2)}`],
        formula: `Number of gamete types = 2ⁿ (n = number of heterozygous loci = ${g.n})`,
        explanation: `Counting the heterozygous gene pairs in ${g.geno} gives n = ${g.n}. Thus distinct gametes = 2^${g.n} = ${gametes}.`,
      };
    },
  },
];

const RECENT_Q_STORAGE_KEY = "mm_recent_q_sigs_v1";

export function getRecentQuestionSignatures(): Set<string> {
  try {
    if (typeof localStorage === "undefined") return new Set();
    const raw = localStorage.getItem(RECENT_Q_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set<string>(arr) : new Set();
  } catch {
    return new Set();
  }
}

export function markQuestionsAsSeen(questions: Array<{ questionText?: string }>): void {
  try {
    if (typeof localStorage === "undefined") return;
    const prev = getRecentQuestionSignatures();
    for (const q of questions) {
      if (q?.questionText) {
        prev.add(normalizeQuestionSignature(q.questionText));
      }
    }
    const merged = Array.from(prev).slice(-450);
    localStorage.setItem(RECENT_Q_STORAGE_KEY, JSON.stringify(merged));
  } catch {}
}

/**
 * Generate a batch of dynamic procedural questions with strict zero-duplicate enforcement.
 */
export function generateProceduralQuestions(
  exam: ExamType,
  subject: SubjectType | "All",
  count: number = 20,
  chapterFilter: string = "All",
  existingSignatures?: Set<string>
): Question[] {
  const seenSignatures = existingSignatures || new Set<string>();

  let matchingTemplates = PROCEDURAL_TEMPLATES.filter((t) => {
    if (subject !== "All" && t.subject !== subject) return false;
    if (chapterFilter !== "All" && t.chapter.toLowerCase() !== chapterFilter.toLowerCase()) return false;
    return true;
  });

  if (matchingTemplates.length === 0) {
    matchingTemplates = PROCEDURAL_TEMPLATES.filter((t) => {
      if (subject !== "All" && t.subject !== subject) return false;
      return true;
    });
  }

  const templatesToUse = matchingTemplates.length > 0 ? matchingTemplates : PROCEDURAL_TEMPLATES;
  const questions: Question[] = [];

  let attempts = 0;
  let templateIndex = 0;

  while (questions.length < count && attempts < count * 50) {
    attempts++;
    const template = templatesToUse[templateIndex % templatesToUse.length];
    templateIndex++;

    const raw = template.generate(questions.length + 1 + attempts, exam);
    const sig = normalizeQuestionSignature(raw.questionText);

    if (!seenSignatures.has(sig)) {
      seenSignatures.add(sig);
      const q = buildFinalQuestion(raw, questions.length + 1, exam, template.subject);
      questions.push(q);
    }
  }

  return questions;
}

/**
 * Master Question Assembler for Guaranteed Non-Repeating Mock Tests
 */
export function buildGuaranteedNonRepeatingMock(
  exam: ExamType,
  subject: SubjectType | "All",
  chapterFilter: string,
  targetCount: number,
  staticQuestions: Question[],
  existingSeenSignatures?: Set<string>
): Question[] {
  const seen = existingSeenSignatures || new Set<string>();
  const result: Question[] = [];

  const cleanStatic = deduplicateQuestionsList(staticQuestions);

  if (subject === "All") {
    const subjectsForExam: SubjectType[] =
      exam === "NEET"
        ? ["Biology", "Physics", "Chemistry"]
        : exam === "JEE_MAIN"
        ? ["Physics", "Chemistry", "Mathematics"]
        : ["Physics", "Chemistry", "Mathematics", "Biology"];

    if (exam === "NEET") {
      const bioCount = Math.round(targetCount * 0.5);
      const phyCount = Math.round(targetCount * 0.25);
      const chemCount = targetCount - bioCount - phyCount;

      const bioQs = buildGuaranteedNonRepeatingMock(exam, "Biology", chapterFilter, bioCount, cleanStatic, seen);
      const phyQs = buildGuaranteedNonRepeatingMock(exam, "Physics", chapterFilter, phyCount, cleanStatic, seen);
      const chemQs = buildGuaranteedNonRepeatingMock(exam, "Chemistry", chapterFilter, chemCount, cleanStatic, seen);

      result.push(...bioQs, ...phyQs, ...chemQs);
      return shuffleArray(result);
    }

    const perSubjectCount = Math.floor(targetCount / subjectsForExam.length);
    const remainder = targetCount % subjectsForExam.length;

    subjectsForExam.forEach((sub, subIdx) => {
      const countForSub = perSubjectCount + (subIdx < remainder ? 1 : 0);
      if (countForSub <= 0) return;

      const subQuestions = buildGuaranteedNonRepeatingMock(
        exam,
        sub,
        chapterFilter,
        countForSub,
        cleanStatic,
        seen
      );
      result.push(...subQuestions);
    });

    return shuffleArray(result);
  }

  if (exam === "NEET" && subject === "Mathematics") {
    return [];
  }

  let recentAttemptedIds = new Set<string>();
  try {
    const rawHistory = localStorage.getItem("mcq_test_history_v1");
    if (rawHistory) {
      const parsed = JSON.parse(rawHistory);
      if (Array.isArray(parsed)) {
        parsed.slice(0, 5).forEach((t: { questions?: { id?: string }[] }) => {
          if (t && Array.isArray(t.questions)) {
            t.questions.forEach((q) => {
              if (q?.id) recentAttemptedIds.add(q.id);
            });
          }
        });
      }
    }
  } catch {
    // Safe fallback if localStorage is inaccessible
  }

  const recentSigs = getRecentQuestionSignatures();

  const scoreExamRelevance = (q: Question): number => {
    let score = 0;
    const qSig = normalizeQuestionSignature(q.questionText);
    if (!recentAttemptedIds.has(q.id) && !recentSigs.has(qSig)) {
      score += 80;
    }
    if (q.exam === exam) score += 20;
    if (exam === "NEET") {
      if (q.pyqYear && q.pyqYear.toLowerCase().includes("neet")) score += 15;
      if (q.id && q.id.toLowerCase().includes("neet")) score += 10;
    } else if (exam === "MHT_CET") {
      if (q.pyqYear && q.pyqYear.toLowerCase().includes("cet")) score += 15;
      if (q.id && q.id.toLowerCase().includes("cet")) score += 10;
    } else if (exam === "JEE_MAIN") {
      if (q.pyqYear && q.pyqYear.toLowerCase().includes("jee")) score += 15;
      if (q.id && q.id.toLowerCase().includes("jee")) score += 10;
    }
    score += Math.random() * 12;
    return score;
  };

  // Tier 1: Exact Match (Subject + Chapter)
  const tier1Pool = shuffleArray(
    cleanStatic.filter((q) => {
      if (q.subject !== subject) return false;
      if (chapterFilter !== "All" && q.chapter.toLowerCase() !== chapterFilter.toLowerCase()) return false;
      return true;
    })
  ).sort((a, b) => scoreExamRelevance(b) - scoreExamRelevance(a));

  for (const q of tier1Pool) {
    if (result.length >= targetCount) break;
    const sig = normalizeQuestionSignature(q.questionText);
    if (!seen.has(sig)) {
      seen.add(sig);
      result.push(q);
    }
  }

  // Tier 2: Same subject fallback
  if (result.length < targetCount && chapterFilter !== "All") {
    const tier2SubjectPool = shuffleArray(
      cleanStatic.filter((q) => q.subject === subject)
    ).sort((a, b) => scoreExamRelevance(b) - scoreExamRelevance(a));

    for (const q of tier2SubjectPool) {
      if (result.length >= targetCount) break;
      const sig = normalizeQuestionSignature(q.questionText);
      if (!seen.has(sig)) {
        seen.add(sig);
        result.push(q);
      }
    }
  }

  // Tier 3: Procedural generation fallback
  const deficit = targetCount - result.length;
  if (deficit > 0) {
    const procedural = generateProceduralQuestions(
      exam,
      subject,
      deficit,
      chapterFilter,
      seen
    );
    for (const pq of procedural) {
      if (result.length >= targetCount) break;
      const sig = normalizeQuestionSignature(pq.questionText);
      if (!seen.has(sig)) {
        seen.add(sig);
        result.push(pq);
      }
    }
  }

  // Final uniqueness verification
  const finalCleanQuestions: Question[] = [];
  const finalSeen = new Set<string>();

  for (const q of result) {
    const sig = normalizeQuestionSignature(q.questionText);
    if (!finalSeen.has(sig)) {
      finalSeen.add(sig);
      finalCleanQuestions.push(q);
    }
  }

  return shuffleArray(finalCleanQuestions);
}
