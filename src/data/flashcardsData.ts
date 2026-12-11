import { FlashcardItem } from "../types";

export const FLASHCARDS_DATA: FlashcardItem[] = [
  // ==========================================
  // BIOLOGY FLASHCARDS (NEET / MHT-CET)
  // ==========================================
  {
    id: "fc_bio_01",
    exam: ["NEET", "MHT_CET"],
    subject: "Biology",
    chapter: "Cell Biology & Division",
    topic: "Stages of Meiosis Prophase I",
    front: "What is the correct sequence of 5 substages in Prophase I of Meiosis?",
    back: "1. Leptotene\n2. Zygotene (Synapsis / Synaptonemal complex)\n3. Pachytene (Crossing over via Recombinase enzyme)\n4. Diplotene (Chiasmata visible / Dissolution of synaptonemal complex)\n5. Diakinesis (Terminalisation of chiasmata)",
    mnemonic: "Trick: Lata Zara Paani De Do (L-Z-P-D-D)",
    keyFact: "Crossing over occurs specifically in Pachytene stage using enzyme Recombinase.",
    badge: "NEET Repeat Star"
  },
  {
    id: "fc_bio_02",
    exam: ["NEET", "MHT_CET"],
    subject: "Biology",
    chapter: "Human Physiology",
    topic: "Gastrointestinal Hormones",
    front: "What are the key functions of Gastrin, Secretin, and CCK (Cholecystokinin)?",
    back: "• Gastrin: Stimulates gastric glands to secrete HCl & Pepsinogen.\n• Secretin: Stimulates exocrine pancreas to secrete water & bicarbonate ions (neutralizes acid).\n• CCK (Cholecystokinin): Stimulates gall bladder to release bile and pancreas to release pancreatic enzymes.",
    keyFact: "Secretin was the FIRST hormone discovered in history (by Bayliss and Starling, 1902).",
    badge: "High Yield"
  },
  {
    id: "fc_bio_03",
    exam: ["NEET", "MHT_CET"],
    subject: "Biology",
    chapter: "Genetics & Evolution",
    topic: "Stop Codons (Nonsense Codons)",
    front: "What are the 3 Stop Codons in standard genetic code?",
    back: "1. UAA (Ochre)\n2. UAG (Amber)\n3. UGA (Opal)\n\nThey do not code for any amino acid and terminate translation.",
    mnemonic: "Trick: U Are Away (UAA), U Are Gone (UAG), U Go Away (UGA)",
    keyFact: "Initiation codon is AUG (codes for Methionine).",
    badge: "NEET Must Know"
  },
  {
    id: "fc_bio_04",
    exam: ["NEET", "MHT_CET"],
    subject: "Biology",
    chapter: "Plant Physiology",
    topic: "Kranz Anatomy & C4 Pathway",
    front: "What are the characteristics of Kranz anatomy in C4 plants (e.g. Maize, Sugarcane)?",
    back: "• Large bundle sheath cells arranged in a wreath/ring around vascular bundles.\n• Bundle sheath cells have: Many large chloroplasts, thick walls impervious to gases, NO intercellular spaces, and lack grana (agranal).\n• Primary CO2 acceptor in mesophyll is PEP (3C), fixed by PEP carboxylase.",
    keyFact: "C4 plants avoid photorespiration and show higher photosynthetic efficiency at high temperatures.",
    badge: "NCERT Gold"
  },

  // ==========================================
  // CHEMISTRY FLASHCARDS (NEET / JEE / MHT-CET)
  // ==========================================
  {
    id: "fc_chem_01",
    exam: ["NEET", "JEE_MAIN", "MHT_CET"],
    subject: "Chemistry",
    chapter: "Organic Chemistry: Reactions & Mechanisms",
    topic: "Named Reactions: Aldol vs Cannizzaro vs Wurtz",
    front: "Difference between Aldol Condensation, Cannizzaro Reaction & Wurtz Reaction?",
    back: "• Aldol: Aldehydes/Ketones with α-hydrogen + dilute base (NaOH) -> β-hydroxy aldehyde.\n• Cannizzaro: Aldehydes with NO α-hydrogen (HCHO, PhCHO) + 50% conc. NaOH -> Alcohol + Carboxylate salt (Disproportionation).\n• Wurtz: Alkyl halide + Na in dry ether -> Symmetrical higher alkane (R-R).",
    mnemonic: "Trick: Aldol has Alpha-H; Cannizzaro CANNOT have Alpha-H.",
    keyFact: "Methane CANNOT be prepared by Wurtz reaction.",
    badge: "100% Guaranteed Topic"
  },
  {
    id: "fc_chem_02",
    exam: ["NEET", "JEE_MAIN", "MHT_CET"],
    subject: "Chemistry",
    chapter: "Inorganic Chemistry: Periodic Trends & Coordination",
    topic: "Spectrochemical Series (Ligand Field Strength)",
    front: "Order of ligands in Spectrochemical Series (Weak field to Strong field)?",
    back: "I⁻ < Br⁻ < S²⁻ < SCN⁻ < Cl⁻ < F⁻ < OH⁻ < C2O4²⁻ < H2O < NCS⁻ < EDTA⁴⁻ < NH3 < en < NO2⁻ < CN⁻ < CO\n\n• Weak field ligands (up to H2O): Cause low Δo -> High spin complexes (no pairing).\n• Strong field ligands (NH3, CN⁻, CO): Cause large Δo -> Low spin complexes (pairing occurs).",
    keyFact: "CO is the strongest field ligand due to synergistic π-backbonding.",
    badge: "JEE & NEET Core"
  },
  {
    id: "fc_chem_03",
    exam: ["NEET", "JEE_MAIN", "MHT_CET"],
    subject: "Chemistry",
    chapter: "Physical Chemistry: Thermodynamics & Kinetics",
    topic: "First Order Reaction Integrated Rate & Half-Life",
    front: "Formula for First Order Reaction Rate Constant (k) and Half-Life (t1/2)?",
    back: "• k = (2.303 / t) × log10([A]0 / [A]t)\n• t1/2 = 0.693 / k\n• Key Property: Half-life (t1/2) is completely INDEPENDENT of initial concentration [A]0.\n• Unit of k = s⁻¹ or min⁻¹.",
    keyFact: "Radioactive decay is always a first-order kinetics process.",
    badge: "Formula Star"
  },

  // ==========================================
  // PHYSICS FLASHCARDS (NEET / JEE / MHT-CET)
  // ==========================================
  {
    id: "fc_phy_01",
    exam: ["NEET", "JEE_MAIN", "MHT_CET"],
    subject: "Physics",
    chapter: "Rotational Dynamics",
    topic: "Moment of Inertia (I) Values of Common Bodies",
    front: "Moment of Inertia of Ring, Disc, Solid Sphere & Hollow Sphere about central axis?",
    back: "• Ring / Thin Hoop: I = M R²\n• Circular Disc / Solid Cylinder: I = (1/2) M R² = 0.5 M R²\n• Hollow Sphere (Shell): I = (2/3) M R² ≈ 0.67 M R²\n• Solid Sphere: I = (2/5) M R² = 0.4 M R²\n\nOrder of rolling acceleration down incline: Solid Sphere > Disc > Hollow Sphere > Ring.",
    keyFact: "Solid sphere has lowest MI ratio (k²/R² = 0.4) and reaches bottom of incline fastest.",
    badge: "Physics Must Know"
  },
  {
    id: "fc_phy_02",
    exam: ["NEET", "JEE_MAIN", "MHT_CET"],
    subject: "Physics",
    chapter: "Modern Physics & Semiconductors",
    topic: "De Broglie Wavelength & Photoelectric Equation",
    front: "De Broglie Wavelength of electron accelerated through potential V (in Volts)?",
    back: "• λ = h / p = h / √(2 m q V)\n• For Electron: λ = (12.27 / √V) Å = (1.227 / √V) nm\n• Photoelectric Equation: E = hν = φ (Work Function) + KE_max = hν0 + e V0 (Stopping Potential).",
    keyFact: "Stopping potential depends ONLY on incident frequency (ν) and work function (φ), NOT on light intensity.",
    badge: "Formula Shortcut"
  },
  {
    id: "fc_phy_03",
    exam: ["NEET", "JEE_MAIN", "MHT_CET"],
    subject: "Physics",
    chapter: "Electrostatics & Current Electricity",
    topic: "Drift Velocity, Current Density & Resistance with Temperature",
    front: "Relation between Current (I), Drift Velocity (vd), and Temperature coefficient of resistance (α)?",
    back: "• I = n e A vd  =>  Current density j = I/A = n e vd\n• Drift velocity vd = (e E τ) / m\n• Resistance vs Temp: Rt = R0 [1 + α (T - T0)]\n• For Metals: α is positive (R increases with Temp).\n• For Semiconductors: α is negative (R decreases with Temp).",
    keyFact: "In semiconductors like Silicon/Germanium, conductivity INCREASES with temperature.",
    badge: "Core Physics"
  },

  // ==========================================
  // MATHEMATICS FLASHCARDS (JEE / MHT-CET)
  // ==========================================
  {
    id: "fc_math_01",
    exam: ["JEE_MAIN", "MHT_CET"],
    subject: "Mathematics",
    chapter: "Calculus (Limits, Derivatives & Integrals)",
    topic: "Standard Integration Formulas & King's Property",
    front: "King's Rule in Definite Integration and standard derivative of e^(ax) sin(bx)?",
    back: "• King's Property: ∫[a to b] f(x) dx = ∫[a to b] f(a + b - x) dx\n• Special case: ∫[0 to a] f(x) dx = ∫[0 to a] f(a - x) dx\n• Standard integral: ∫ e^x [f(x) + f'(x)] dx = e^x f(x) + C\n• Derivative of inverse trig: d/dx [tan⁻¹(x)] = 1 / (1 + x²).",
    keyFact: "Whenever you see symmetric trigonometric integrands with limits [0, π/2], applying King's rule gives 2I = (b-a) => I = π/4.",
    badge: "JEE Super Shortcut"
  },
  {
    id: "fc_math_02",
    exam: ["JEE_MAIN", "MHT_CET"],
    subject: "Mathematics",
    chapter: "Matrices, Vectors & 3D Geometry",
    topic: "Shortest Distance between two skew lines in 3D",
    front: "Formula for Shortest Distance (d) between two skew lines r = a1 + λ b1 and r = a2 + μ b2?",
    back: "• d = | (a2 - a1) · (b1 × b2) | / | b1 × b2 |\n• If d = 0, the two lines are coplanar (intersecting or parallel).\n• For parallel lines (b1 = b2 = b): d = | (a2 - a1) × b | / | b |.",
    keyFact: "Numerator is the scalar triple product [ (a2 - a1)  b1  b2 ].",
    badge: "CET & JEE Classic"
  },
];
