import { Question } from "../types";

/**
 * 33 Brand-New High-Yield Main-Exam IMP Previous Year Questions
 * Strictly unique across all other question banks:
 * - 11 MHT-CET IMP PYQs (Physics: 3, Chemistry: 3, Mathematics: 3, Biology: 2)
 * - 11 NEET-UG IMP PYQs (Biology: 5, Physics: 3, Chemistry: 3)
 * - 11 JEE Main IMP PYQs (Physics: 4, Chemistry: 3, Mathematics: 4)
 * Total = 33 questions
 */
export const IMP_33_PYQ_QUESTIONS: Question[] = [
  // =========================================================================
  // MHT-CET (11 BRAND-NEW MAIN-EXAM IMP PYQs)
  // =========================================================================
  {
    id: "imp33_cet_phy_01",
    exam: "MHT_CET",
    subject: "Physics",
    chapter: "Rotational Dynamics",
    topic: "Moment of Inertia of Hollow Cylinder",
    difficulty: "Medium",
    questionText:
      "A thin-walled hollow metallic cylinder of mass 2 kg and radius 0.4 m rolls without slipping on a horizontal floor with translational speed 5 m/s. What is its total kinetic energy?",
    options: ["50 J", "25 J", "37.5 J", "75 J"],
    correctOption: 0,
    formula: "KE_total = (1/2)mv²(1 + K²/R²); for thin hollow cylinder K²/R² = 1 => KE_total = mv²",
    explanation:
      "For a thin hollow cylinder, I = MR² (so K²/R² = 1). Total kinetic energy = (1/2)mv²(1 + 1) = mv² = 2 × 5² = 50 J.",
    pyqYear: "MHT-CET IMP PYQ #1",
  },
  {
    id: "imp33_cet_phy_02",
    exam: "MHT_CET",
    subject: "Physics",
    chapter: "Mechanical Properties of Fluids",
    topic: "Excess Pressure in Air Bubble",
    difficulty: "Medium",
    questionText:
      "An air bubble of radius 0.5 mm is formed just beneath the free surface of water (surface tension T = 0.072 N/m). What is the excess pressure inside the air bubble?",
    options: ["288 N/m²", "144 N/m²", "576 N/m²", "72 N/m²"],
    correctOption: 0,
    formula: "ΔP (air bubble in liquid) = 2T / r",
    explanation:
      "An air bubble inside a liquid has only one free liquid-air interface, so ΔP = 2T / r = (2 × 0.072) / (0.5 × 10⁻³) = 288 N/m².",
    pyqYear: "MHT-CET IMP PYQ #2",
  },
  {
    id: "imp33_cet_phy_03",
    exam: "MHT_CET",
    subject: "Physics",
    chapter: "Magnetic Materials & Magnetism",
    topic: "Susceptibility and Relative Permeability",
    difficulty: "Easy",
    questionText:
      "A paramagnetic bar specimen has a magnetic susceptibility χ = 2.4 × 10⁻⁴ at room temperature. If it is kept in a magnetizing field of intensity 5000 A/m, what is its magnetization M?",
    options: ["1.2 A/m", "0.12 A/m", "12 A/m", "2.4 A/m"],
    correctOption: 0,
    formula: "M = χ · H",
    explanation:
      "Intensity of magnetization M = χH = (2.4 × 10⁻⁴) × 5000 = 1.2 A/m.",
    pyqYear: "MHT-CET IMP PYQ #3",
  },
  {
    id: "imp33_cet_chem_04",
    exam: "MHT_CET",
    subject: "Chemistry",
    chapter: "Solid State",
    topic: "FCC Edge Length and Atomic Radius",
    difficulty: "Medium",
    questionText:
      "Nickel crystallizes in a face-centered cubic (FCC) lattice with unit cell edge length 352 pm. Approximately what is the atomic radius of a nickel atom?",
    options: ["124.4 pm", "176.0 pm", "152.4 pm", "88.0 pm"],
    correctOption: 0,
    formula: "For FCC lattice: 4r = √2 · a => r = a / (2√2)",
    explanation:
      "In an FCC unit cell, nearest neighbors touch along the face diagonal: r = 352 / (2 × 1.414) ≈ 124.4 pm.",
    pyqYear: "MHT-CET IMP PYQ #4",
  },
  {
    id: "imp33_cet_chem_05",
    exam: "MHT_CET",
    subject: "Chemistry",
    chapter: "Electrochemistry",
    topic: "Molar Conductivity & Kohlrausch Law",
    difficulty: "Medium",
    questionText:
      "The limiting molar conductivities Λ°m of KCl, NaCl, and NaBr at 298 K are 150, 126, and 128 S·cm²/mol respectively. What is Λ°m for KBr?",
    options: ["152 S·cm²/mol", "148 S·cm²/mol", "254 S·cm²/mol", "104 S·cm²/mol"],
    correctOption: 0,
    formula: "Λ°m(KBr) = Λ°m(KCl) + Λ°m(NaBr) - Λ°m(NaCl)",
    explanation:
      "By Kohlrausch's law of independent migration of ions, Λ°m(KBr) = 150 + 128 - 126 = 152 S·cm²/mol.",
    pyqYear: "MHT-CET IMP PYQ #5",
  },
  {
    id: "imp33_cet_chem_06",
    exam: "MHT_CET",
    subject: "Chemistry",
    chapter: "Halogen Derivatives & Alcohols",
    topic: "Lucas Test Reactivity Order",
    difficulty: "Easy",
    questionText:
      "Which of the following alcohols produces immediate turbidity when treated with Lucas reagent (conc. HCl + anhydrous ZnCl₂) at room temperature?",
    options: [
      "2-Methylpropan-2-ol",
      "Propan-1-ol",
      "Butan-2-ol",
      "2-Methylpropan-1-ol",
    ],
    correctOption: 0,
    formula: "Lucas reactivity via SN1 carbocation stability: 3° > 2° > 1°",
    explanation:
      "2-Methylpropan-2-ol is a tertiary (3°) alcohol, forming a stable 3° carbocation and giving instant turbidity with Lucas reagent.",
    pyqYear: "MHT-CET IMP PYQ #6",
  },
  {
    id: "imp33_cet_math_07",
    exam: "MHT_CET",
    subject: "Mathematics",
    chapter: "Mathematical Logic",
    topic: "Contrapositive of Conditional Statement",
    difficulty: "Easy",
    questionText:
      "Which logical expression represents the contrapositive of the conditional statement (~p → q)?",
    options: ["~q → p", "q → ~p", "p → ~q", "~q → ~p"],
    correctOption: 0,
    formula: "Contrapositive of (A → B) is (~B → ~A)",
    explanation:
      "For A = ~p and B = q, the contrapositive (~B → ~A) is (~q → ~(~p)), which simplifies to (~q → p).",
    pyqYear: "MHT-CET IMP PYQ #7",
  },
  {
    id: "imp33_cet_math_08",
    exam: "MHT_CET",
    subject: "Mathematics",
    chapter: "Differential Equations",
    topic: "Order and Degree of Differential Equation",
    difficulty: "Medium",
    questionText:
      "What are the order and degree respectively of the differential equation [1 + (dy/dx)²]^(3/2) = 5 (d²y/dx²)?",
    options: [
      "Order 2, Degree 2",
      "Order 2, Degree 1",
      "Order 1, Degree 3",
      "Order 2, Degree 3",
    ],
    correctOption: 0,
    formula: "Clear fractional exponents first: [1 + (dy/dx)²]³ = 25 (d²y/dx²)²",
    explanation:
      "Squaring both sides removes the 3/2 fractional power: [1 + (dy/dx)²]³ = 25(d²y/dx²)². Highest derivative is d²y/dx² (order 2) raised to power 2 (degree 2).",
    pyqYear: "MHT-CET IMP PYQ #8",
  },
  {
    id: "imp33_cet_math_09",
    exam: "MHT_CET",
    subject: "Mathematics",
    chapter: "Pair of Straight Lines",
    topic: "Angle Between Pair of Lines",
    difficulty: "Medium",
    questionText:
      "If the homogeneous equation 3x² + kxy - 3y² = 0 represents two mutually perpendicular straight lines passing through the origin, what can be said about k?",
    options: [
      "Perpendicular for every real value of k",
      "k = 0 only",
      "k = 6 only",
      "k = -3 only",
    ],
    correctOption: 0,
    formula: "Lines ax² + 2hxy + by² = 0 are perpendicular iff a + b = 0",
    explanation:
      "Here a = 3 and b = -3, so a + b = 3 + (-3) = 0 holds identically regardless of the value of 2h = k. Hence the lines are perpendicular for any real k.",
    pyqYear: "MHT-CET IMP PYQ #9",
  },
  {
    id: "imp33_cet_bio_10",
    exam: "MHT_CET",
    subject: "Biology",
    chapter: "Plant Water Relations",
    topic: "Water Potential Components",
    difficulty: "Medium",
    questionText:
      "A fully turgid plant cell is placed in pure water at atmospheric pressure. Which condition accurately describes its water potential (Ψw) at equilibrium?",
    options: [
      "Ψw = 0, because Ψs = -Ψp",
      "Ψw = Ψs, because Ψp = 0",
      "Ψw > 0, because turgor pressure is negative",
      "Ψw = -2Ψp",
    ],
    correctOption: 0,
    formula: "Ψw = Ψs + Ψp",
    explanation:
      "In a fully turgid cell, the positive pressure potential (Ψp) balances the negative osmotic potential (Ψs) in magnitude, making net water potential Ψw = 0.",
    pyqYear: "MHT-CET IMP PYQ #10",
  },
  {
    id: "imp33_cet_bio_11",
    exam: "MHT_CET",
    subject: "Biology",
    chapter: "Respiration and Circulation",
    topic: "Bohr Effect & Oxyhaemoglobin",
    difficulty: "Medium",
    questionText:
      "A shift of the oxygen-haemoglobin dissociation curve to the right (Bohr effect) inside actively metabolizing tissues is triggered by:",
    options: [
      "Higher pCO₂, lower pH (higher H⁺), and elevated temperature",
      "Lower pCO₂, higher pH, and lower temperature",
      "Lower 2,3-BPG concentration and higher pO₂",
      "Decreased H⁺ ion concentration in venous blood",
    ],
    correctOption: 0,
    formula: "Right shift => ↓ O₂ affinity => faster O₂ unloading to tissues",
    explanation:
      "Elevated CO₂, acidity (low pH), 2,3-BPG, and temperature promote unloading of oxygen from oxyhaemoglobin (Bohr effect), shifting the sigmoid curve right.",
    pyqYear: "MHT-CET IMP PYQ #11",
  },

  // =========================================================================
  // NEET-UG (11 BRAND-NEW MAIN-EXAM IMP PYQs)
  // =========================================================================
  {
    id: "imp33_neet_bio_01",
    exam: "NEET",
    subject: "Biology",
    chapter: "Molecular Basis of Inheritance",
    topic: "Lac Operon Regulation",
    difficulty: "Medium",
    questionText:
      "In the E. coli lac operon, what is the direct biochemical function of the protein encoded by the lacY gene?",
    options: [
      "Synthesizes permease to increase cell permeability to β-galactosides",
      "Synthesizes β-galactosidase to hydrolyze lactose",
      "Synthesizes transacetylase to transfer an acetyl group",
      "Binds to the operator region as an active repressor",
    ],
    correctOption: 0,
    formula: "lacZ -> β-galactosidase | lacY -> Permease | lacA -> Transacetylase",
    explanation:
      "In Jacob and Monod's lac operon model, lacZ codes for β-galactosidase, lacY codes for permease (transports lactose into the cell), and lacA codes for transacetylase.",
    pyqYear: "NEET IMP PYQ #1",
  },
  {
    id: "imp33_neet_bio_02",
    exam: "NEET",
    subject: "Biology",
    chapter: "Human Reproduction",
    topic: "Hormonal Surge & Ovulation",
    difficulty: "Easy",
    questionText:
      "During a standard 28-day human menstrual cycle, rapid secretion of which pituitary hormone around day 14 directly induces rupture of the Graafian follicle?",
    options: [
      "Luteinizing Hormone (LH surge)",
      "Progesterone from corpus luteum",
      "Inhibin from granulosa cells",
      "Human Chorionic Gonadotropin (hCG)",
    ],
    correctOption: 0,
    formula: "Mid-cycle LH Surge (Day 14) -> Ovulation -> Corpus Luteum Formation",
    explanation:
      "Peak oestrogen exerts positive feedback on the anterior pituitary, triggering the mid-cycle LH surge that causes ovulation of the secondary oocyte.",
    pyqYear: "NEET IMP PYQ #2",
  },
  {
    id: "imp33_neet_bio_03",
    exam: "NEET",
    subject: "Biology",
    chapter: "Biotechnology: Principles & Processes",
    topic: "Insertional Inactivation Selection",
    difficulty: "Medium",
    questionText:
      "When an alien DNA fragment is ligated into the BamHI site of the tetracycline resistance gene of plasmid pBR322, recombinant bacteria will:",
    options: [
      "Grow on ampicillin medium but fail to grow on tetracycline medium",
      "Grow on tetracycline medium but die on ampicillin medium",
      "Become resistant to both ampicillin and tetracycline",
      "Lose their origin of replication (ori)",
    ],
    correctOption: 0,
    formula: "tetR inactivated by insert => AmpR intact, TetR lost",
    explanation:
      "Insertion at the BamHI site disrupts tetR via insertional inactivation while leaving ampR functional, enabling replica-plating selection.",
    pyqYear: "NEET IMP PYQ #3",
  },
  {
    id: "imp33_neet_bio_04",
    exam: "NEET",
    subject: "Biology",
    chapter: "Plant Kingdom",
    topic: "Alternation of Generations in Bryophytes",
    difficulty: "Easy",
    questionText:
      "Which plant group exhibits a dominant, photosynthetic, free-living haploid gametophyte onto which the diploid sporophyte remains nutritionally attached?",
    options: ["Bryophytes", "Pteridophytes", "Gymnosperms", "Angiosperms"],
    correctOption: 0,
    formula: "Bryophytes: Dominant Gametophyte (n) + Dependent Sporophyte (2n)",
    explanation:
      "In mosses and liverworts (Bryophytes), the main plant body is haploid gametophytic, and the sporophyte depends on it for water and nourishment.",
    pyqYear: "NEET IMP PYQ #4",
  },
  {
    id: "imp33_neet_bio_05",
    exam: "NEET",
    subject: "Biology",
    chapter: "Excretory Products and Their Elimination",
    topic: "Juxtaglomerular Apparatus & RAAS",
    difficulty: "Medium",
    questionText:
      "A fall in glomerular filtration rate (GFR) activates juxtaglomerular (JG) cells of the kidney to secrete which factor into blood?",
    options: ["Renin", "Angiotensinogen", "Atrial Natriuretic Factor (ANF)", "Erythropoietin only"],
    correctOption: 0,
    formula: "↓ GFR -> JG cells release Renin -> Angiotensinogen -> Angiotensin I -> II",
    explanation:
      "JG cells release the enzyme renin, initiating the Renin-Angiotensin-Aldosterone System (RAAS) to restore renal blood pressure and GFR.",
    pyqYear: "NEET IMP PYQ #5",
  },
  {
    id: "imp33_neet_phy_06",
    exam: "NEET",
    subject: "Physics",
    chapter: "Semiconductor Electronics",
    topic: "Zener Diode Voltage Regulation",
    difficulty: "Medium",
    questionText:
      "To stabilize a fluctuating DC supply voltage as a voltage regulator, a Zener diode is connected across the load in:",
    options: [
      "Reverse bias operating in the Zener breakdown region",
      "Forward bias operating above knee voltage",
      "Zero bias without a series current-limiting resistor",
      "Series with the load in forward conduction mode",
    ],
    correctOption: 0,
    formula: "V_out = V_Z (constant across parallel load during reverse breakdown)",
    explanation:
      "In reverse breakdown, a large change in Zener current maintains a nearly constant voltage V_Z across the parallel load resistor.",
    pyqYear: "NEET IMP PYQ #6",
  },
  {
    id: "imp33_neet_phy_07",
    exam: "NEET",
    subject: "Physics",
    chapter: "Dual Nature of Radiation and Matter",
    topic: "Einstein Photoelectric Stopping Potential",
    difficulty: "Medium",
    questionText:
      "Light of photon energy 4.8 eV is incident on a clean metal surface having work function 2.3 eV. What is the stopping potential required to halt the fastest photoelectrons?",
    options: ["2.5 V", "7.1 V", "2.3 V", "4.8 V"],
    correctOption: 0,
    formula: "eV₀ = hν - φ₀ => V₀ = (4.8 - 2.3) V = 2.5 V",
    explanation:
      "Maximum kinetic energy of emitted photoelectrons is K_max = 4.8 - 2.3 = 2.5 eV, corresponding to a stopping potential V₀ = 2.5 V.",
    pyqYear: "NEET IMP PYQ #7",
  },
  {
    id: "imp33_neet_phy_08",
    exam: "NEET",
    subject: "Physics",
    chapter: "Ray Optics and Optical Instruments",
    topic: "Prism Minimum Deviation Condition",
    difficulty: "Medium",
    questionText:
      "An equilateral glass prism (A = 60°) produces a minimum deviation δm = 30° for monochromatic yellow light. What is the refractive index of the glass?",
    options: ["√2", "√3", "1.5", "2 / √3"],
    correctOption: 0,
    formula: "μ = sin[(A + δm)/2] / sin(A/2)",
    explanation:
      "μ = sin[(60° + 30°)/2] / sin(30°) = sin(45°) / sin(30°) = (1/√2) / (1/2) = √2 ≈ 1.414.",
    pyqYear: "NEET IMP PYQ #8",
  },
  {
    id: "imp33_neet_chem_09",
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Coordination Compounds",
    topic: "Crystal Field Splitting & Hybridisation",
    difficulty: "Medium",
    questionText:
      "What are the hybridisation and magnetic nature of the hexacyanoferrate(II) complex ion [Fe(CN)₆]⁴⁻?",
    options: [
      "d²sp³, diamagnetic",
      "sp³d², paramagnetic",
      "sp³d², diamagnetic",
      "dsp², paramagnetic",
    ],
    correctOption: 0,
    formula: "Fe²⁺ (3d⁶) + strong field CN⁻ -> pairing -> t₂g⁶ e_g⁰ (0 unpaired e⁻)",
    explanation:
      "Strong-field CN⁻ ligands force pairing of the 6 d-electrons of Fe²⁺ into three t₂g orbitals, leaving two empty inner 3d orbitals for d²sp³ inner-orbital hybridisation (diamagnetic).",
    pyqYear: "NEET IMP PYQ #9",
  },
  {
    id: "imp33_neet_chem_10",
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Chemical Bonding & Molecular Structure",
    topic: "Bond Order Using Molecular Orbital Theory",
    difficulty: "Medium",
    questionText:
      "Arrange the oxygen species O₂⁺, O₂, O₂⁻, and O₂²⁻ in decreasing order of their bond order according to Molecular Orbital Theory:",
    options: [
      "O₂⁺ > O₂ > O₂⁻ > O₂²⁻",
      "O₂²⁻ > O₂⁻ > O₂ > O₂⁺",
      "O₂ > O₂⁺ > O₂⁻ > O₂²⁻",
      "O₂⁺ > O₂⁻ > O₂ > O₂²⁻",
    ],
    correctOption: 0,
    formula: "Bond Orders: O₂⁺ (2.5) > O₂ (2.0) > O₂⁻ (1.5) > O₂²⁻ (1.0)",
    explanation:
      "Adding electrons into antibonding π*2p orbitals progressively lowers the bond order by 0.5 per electron added.",
    pyqYear: "NEET IMP PYQ #10",
  },
  {
    id: "imp33_neet_chem_11",
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Biomolecules",
    topic: "Reducing vs Non-Reducing Disaccharides",
    difficulty: "Easy",
    questionText:
      "Which disaccharide fails to reduce Fehling's solution or Tollens' reagent because both anomeric carbons are locked in the glycosidic linkage?",
    options: ["Sucrose", "Maltose", "Lactose", "Cellobiose"],
    correctOption: 0,
    formula: "Sucrose = α-D-glucose (C1) — β-D-fructose (C2) => Non-reducing sugar",
    explanation:
      "In sucrose, the C1 aldehydic group of α-glucose and the C2 ketonic group of β-fructose form the glycosidic bond, leaving no free hemiacetal group.",
    pyqYear: "NEET IMP PYQ #11",
  },

  // =========================================================================
  // JEE MAIN (11 BRAND-NEW MAIN-EXAM IMP PYQs)
  // =========================================================================
  {
    id: "imp33_jee_phy_01",
    exam: "JEE_MAIN",
    subject: "Physics",
    chapter: "Electrostatics",
    topic: "Gauss Law Electric Flux Through Cube",
    difficulty: "Medium",
    questionText:
      "A point charge +q is placed right at the centre of one face of an imaginary closed cube of side a. What is the net electric flux passing out through the remaining five faces of the cube?",
    options: ["q / (2ε₀)", "q / (6ε₀)", "q / ε₀", "5q / (6ε₀)"],
    correctOption: 0,
    formula: "Symmetry of 2 cubes sharing the face => Φ_cube = (1/2) × (q/ε₀)",
    explanation:
      "Place an identical second cube adjacent to that face so the charge sits at the centre of the combined cuboid. Total flux q/ε₀ divides equally between the two cubes, giving q/(2ε₀) through the other five faces (flux through the coplanar face is zero).",
    pyqYear: "JEE Main IMP PYQ #1",
  },
  {
    id: "imp33_jee_phy_02",
    exam: "JEE_MAIN",
    subject: "Physics",
    chapter: "Thermodynamics",
    topic: "Carnot Efficiency Between Fixed Reservoirs",
    difficulty: "Easy",
    questionText:
      "An ideal Carnot engine absorbs heat from a source at 627°C and rejects waste heat to a sink at 27°C. What is its maximum thermodynamic efficiency?",
    options: ["66.7%", "95.7%", "33.3%", "50.0%"],
    correctOption: 0,
    formula: "η = 1 - T₂/T₁ (Temperatures in Kelvin: T₁ = 900 K, T₂ = 300 K)",
    explanation:
      "Converting to Kelvin: T₁ = 627 + 273 = 900 K and T₂ = 27 + 273 = 300 K. Efficiency η = 1 - (300/900) = 2/3 = 66.7%.",
    pyqYear: "JEE Main IMP PYQ #2",
  },
  {
    id: "imp33_jee_phy_03",
    exam: "JEE_MAIN",
    subject: "Physics",
    chapter: "Alternating Current",
    topic: "Series LCR Quality Factor & Resonance",
    difficulty: "Hard",
    questionText:
      "A series LCR circuit has L = 2 H, C = 32 μF, and R = 10 Ω. What is the resonant angular frequency ω₀ and quality factor Q of the circuit?",
    options: [
      "ω₀ = 125 rad/s, Q = 25",
      "ω₀ = 250 rad/s, Q = 50",
      "ω₀ = 125 rad/s, Q = 12.5",
      "ω₀ = 100 rad/s, Q = 20",
    ],
    correctOption: 0,
    formula: "ω₀ = 1/√(LC); Q = (1/R)√(L/C)",
    explanation:
      "LC = 2 × 32 × 10⁻⁶ = 64 × 10⁻⁶ => √(LC) = 8 × 10⁻³, so ω₀ = 125 rad/s. Q = (ω₀L)/R = (125 × 2)/10 = 25.",
    pyqYear: "JEE Main IMP PYQ #3",
  },
  {
    id: "imp33_jee_phy_04",
    exam: "JEE_MAIN",
    subject: "Physics",
    chapter: "Gravitation",
    topic: "Variation of g Above Earth Surface",
    difficulty: "Medium",
    questionText:
      "At what altitude h above the surface of the Earth (radius R) does the acceleration due to gravity drop to 25% of its surface value?",
    options: ["h = R", "h = R / 2", "h = 3R", "h = 2R"],
    correctOption: 0,
    formula: "g' = g / (1 + h/R)² => 1/4 = 1 / (1 + h/R)²",
    explanation:
      "Setting (1 + h/R)² = 4 gives 1 + h/R = 2, hence altitude h = R.",
    pyqYear: "JEE Main IMP PYQ #4",
  },
  {
    id: "imp33_jee_chem_05",
    exam: "JEE_MAIN",
    subject: "Chemistry",
    chapter: "Chemical Kinetics",
    topic: "First Order Reaction 99.9% Completion Time",
    difficulty: "Medium",
    questionText:
      "For a first-order reaction, how does the time required for 99.9% completion (t₉₉.₉%) compare with its half-life (t₁/₂)?",
    options: [
      "t₉₉.₉% ≈ 10 × t₁/₂",
      "t₉₉.₉% ≈ 3 × t₁/₂",
      "t₉₉.₉% ≈ 100 × t₁/₂",
      "t₉₉.₉% ≈ 6.6 × t₁/₂",
    ],
    correctOption: 0,
    formula: "t₉₉.₉% / t₁/₂ = log₁₀(1000) / log₁₀(2) = 3 / 0.3010 ≈ 10",
    explanation:
      "At 99.9% completion, 0.1% reactant remains (a / (a-x) = 1000). Since log₁₀(1000) = 3 and log₁₀(2) ≈ 0.301, t₉₉.₉% is almost exactly 10 half-lives.",
    pyqYear: "JEE Main IMP PYQ #5",
  },
  {
    id: "imp33_jee_chem_06",
    exam: "JEE_MAIN",
    subject: "Chemistry",
    chapter: "Aldehydes, Ketones & Carboxylic Acids",
    topic: "Aldol vs Cannizzaro Reaction Condition",
    difficulty: "Medium",
    questionText:
      "Which pair of carbonyl compounds undergoes Cannizzaro disproportionation rather than Aldol condensation upon heating with concentrated NaOH?",
    options: [
      "Methanal (HCHO) and Benzaldehyde (C₆H₅CHO)",
      "Ethanal (CH₃CHO) and Propanone (CH₃COCH₃)",
      "Propanal (CH₃CH₂CHO) and Ethanal",
      "Acetophenone and Butan-2-one",
    ],
    correctOption: 0,
    formula: "No α-hydrogen + conc. OH⁻ => Cannizzaro (redox disproportionation)",
    explanation:
      "Aldehydes lacking α-hydrogens (like formaldehyde and benzaldehyde) cannot form enolates for aldol condensation and instead undergo Cannizzaro self-oxidation/reduction.",
    pyqYear: "JEE Main IMP PYQ #6",
  },
  {
    id: "imp33_jee_chem_07",
    exam: "JEE_MAIN",
    subject: "Chemistry",
    chapter: "Solutions",
    topic: "Van't Hoff Factor & Elevation in Boiling Point",
    difficulty: "Medium",
    questionText:
      "Among equimolal 0.1 m aqueous solutions of urea, NaCl, K₂SO₄, and Al₂(SO₄)₃ (assuming complete dissociation), which exhibits the highest boiling point?",
    options: [
      "0.1 m Al₂(SO₄)₃",
      "0.1 m K₂SO₄",
      "0.1 m NaCl",
      "0.1 m Urea",
    ],
    correctOption: 0,
    formula: "ΔTb = i · Kb · m; van't Hoff factor i = 5 for Al₂(SO₄)₃",
    explanation:
      "Complete dissociation of Al₂(SO₄)₃ yields 2 Al³⁺ + 3 SO₄²⁻ = 5 particles (i = 5), higher than K₂SO₄ (i = 3), NaCl (i = 2), and urea (i = 1).",
    pyqYear: "JEE Main IMP PYQ #7",
  },
  {
    id: "imp33_jee_math_08",
    exam: "JEE_MAIN",
    subject: "Mathematics",
    chapter: "Definite & Indefinite Integration",
    topic: "King Property Definite Integral",
    difficulty: "Medium",
    questionText:
      "Evaluate the definite integral I = ∫₀^(π/2) [ √(sin x) / (√(sin x) + √(cos x)) ] dx.",
    options: ["π / 4", "π / 2", "π / 8", "1"],
    correctOption: 0,
    formula: "King Property: ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a-x)dx => 2I = ∫₀^(π/2) 1 dx",
    explanation:
      "Replacing x with (π/2 - x) swaps √(sin x) and √(cos x). Adding the two integrals gives 2I = ∫₀^(π/2) 1 dx = π/2, hence I = π/4.",
    pyqYear: "JEE Main IMP PYQ #8",
  },
  {
    id: "imp33_jee_math_09",
    exam: "JEE_MAIN",
    subject: "Mathematics",
    chapter: "Complex Numbers & Quadratic Equations",
    topic: "Roots of Unity Identity",
    difficulty: "Medium",
    questionText:
      "If ω is a non-real cube root of unity, what is the simplified value of (1 - ω + ω²)⁵ + (1 + ω - ω²)⁵?",
    options: ["32", "-32", "64", "0"],
    correctOption: 0,
    formula: "1 + ω + ω² = 0 and ω³ = 1 => 1 - ω + ω² = -2ω",
    explanation:
      "Using 1 + ω² = -ω and 1 + ω = -ω², expression = (-2ω)⁵ + (-2ω²)⁵ = -32(ω⁵ + ω¹⁰) = -32(ω² + ω) = -32(-1) = 32.",
    pyqYear: "JEE Main IMP PYQ #9",
  },
  {
    id: "imp33_jee_math_10",
    exam: "JEE_MAIN",
    subject: "Mathematics",
    chapter: "Limits, Continuity & Differentiability",
    topic: "Standard Exponential Limit",
    difficulty: "Medium",
    questionText:
      "Evaluate lim(x → ∞) [(x + 6) / (x + 1)]^(x + 4).",
    options: ["e⁵", "e⁴", "e⁶", "e"],
    correctOption: 0,
    formula: "lim(x→∞) (1 + k/x)^(mx) = e^(km)",
    explanation:
      "Rewriting as [1 + 5/(x + 1)]^(x + 4), the exponent of e is lim(x→∞) [5(x + 4)/(x + 1)] = 5, so the limit equals e⁵.",
    pyqYear: "JEE Main IMP PYQ #10",
  },
  {
    id: "imp33_jee_math_11",
    exam: "JEE_MAIN",
    subject: "Mathematics",
    chapter: "Vectors & 3D Geometry",
    topic: "Shortest Distance Between Skew Lines / Cross Magnitude",
    difficulty: "Hard",
    questionText:
      "For any vector a with magnitude |a| = 4, what is the value of |a × i|² + |a × j|² + |a × k|²?",
    options: ["32", "16", "64", "48"],
    correctOption: 0,
    formula: "|a × i|² + |a × j|² + |a × k|² = 2|a|²",
    explanation:
      "If a = a₁i + a₂j + a₃k, then |a × i|² = a₂² + a₃², etc. Summing all three gives 2(a₁² + a₂² + a₃²) = 2|a|² = 2 × 16 = 32.",
    pyqYear: "JEE Main IMP PYQ #11",
  },
];
