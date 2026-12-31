import { TopicNote } from "../../types";

export const MISSING_SYLLABUS_NOTES: TopicNote[] = [
  // ===================== CHEMISTRY (3 NEW CHAPTERS) =====================
  {
    id: "note_chem_green_nanochemistry",
    chapter: "Green Chemistry & Nanochemistry",
    subject: "Chemistry",
    exams: ["MHT_CET", "JEE_MAIN", "NEET"],
    title: "12 Principles of Green Chemistry, Atom Economy & Nanomaterials",
    summary:
      "Complete MHT-CET HSC Class 12 coverage of sustainable chemistry, atom economy calculations, green solvents/catalysts (ZSM-5, supercritical CO₂), classification of nanomaterials (0D/1D/2D), synthesis (sol-gel), and applications.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Green chemistry aims to design chemical products and processes that eliminate or reduce the use and generation of hazardous substances at the source.",
      "Atom economy = (Formula weight of desired product / Sum of formula weights of all reactants) × 100. Higher atom economy means less chemical waste.",
      "Nanochemistry deals with materials having at least one dimension in the range 1–100 nm, where high surface-to-volume ratio gives enhanced catalytic, optical, and electrical properties.",
    ],
    sections: [
      {
        title: "1. 12 Principles of Green Chemistry & Atom Economy",
        points: [
          "Key principles: Prevention of waste, Atom economy, Less hazardous synthesis, Designing safer chemicals, Safer solvents & auxiliaries, Design for energy efficiency, Use of renewable feedstocks, Reduce derivatives, Catalysis, Design for degradation, Real-time pollution analysis, Inherently safer chemistry.",
          "Addition and rearrangement reactions (e.g., hydrogenation of ethene, Diels-Alder) generally exhibit 100% atom economy.",
          "Substitution and elimination reactions produce byproducts and have atom economy less than 100%.",
          "ZSM-5 zeolite catalyst is used for converting methanol to gasoline (MTG process) with minimal waste.",
          "Supercritical CO₂ and water are widely used green solvents replacing toxic chlorinated solvents like CCl₄ and CHCl₃.",
        ],
        keyFormula: "% Atom Economy = (Molar mass of desired product / Σ Molar masses of reactants) × 100",
        examTip: "In MHT-CET, questions directly ask for the % atom economy of simple reactions or identify which catalyst/solvent belongs to green chemistry.",
      },
      {
        title: "2. Nanochemistry: Dimensions, Synthesis & Characterization",
        points: [
          "0D nanomaterials: All three dimensions < 100 nm (Quantum dots, nanoparticles, fullerenes).",
          "1D nanomaterials: Two dimensions < 100 nm (Nanowires, nanorods, carbon nanotubes - CNTs).",
          "2D nanomaterials: One dimension < 100 nm (Graphene sheets, thin films, nanoplates).",
          "Bottom-up approach: Atoms/molecules assemble into nanostructures (Sol-gel method, Chemical Vapor Deposition - CVD, self-assembly).",
          "Top-down approach: Bulk solid broken down to nanoscale (Ball milling, photolithography, laser ablation).",
          "Characterization tools: UV-Vis (optical), FTIR (functional groups), XRD (crystal structure), SEM (surface morphology), TEM (particle size/internal structure).",
        ],
        keyFormula: "Surface-to-Volume Ratio (sphere) = 3 / r (increases sharply as radius r drops to nm)",
        keyMnemonic: "0D = Dots (3 small), 1D = Wires/Tubes (2 small), 2D = Sheets (1 small).",
      },
      {
        title: "3. Real-World Applications of Nanomaterials",
        points: [
          "Gold nanoparticles exhibit ruby-red color at nanoscale (surface plasmon resonance) and are used in biosensors and targeted cancer therapy.",
          "TiO₂ and ZnO nanoparticles provide UV protection in sunscreens and self-cleaning coatings (photocatalysis).",
          "Silver nanoparticles (AgNPs) have strong antibacterial properties used in wound dressings and water purifiers.",
          "Gadolinium-based nanoparticles serve as MRI contrast agents; Iron oxide nanoparticles help in drug delivery.",
        ],
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example: Atom Economy Calculation",
        problem: "Calculate the % atom economy for the formation of ethylene oxide from ethene and oxygen: 2C₂H₄ + O₂ → 2C₂H₄O (Molar mass: C₂H₄ = 28, O₂ = 32, C₂H₄O = 44).",
        solutionSteps: [
          "Total molar mass of desired product = 2 × 44 = 88 g.",
          "Total molar mass of all reactants = (2 × 28) + 32 = 56 + 32 = 88 g.",
          "% Atom Economy = (88 / 88) × 100 = 100%.",
        ],
        answer: "100%",
      },
    ],
    keyFormulasTable: [
      { name: "Atom Economy", formula: "(M_desired / Σ M_reactants) × 100", description: "Efficiency of atom utilization in synthesis" },
      { name: "Nanoscale Range", formula: "1 nm to 100 nm", description: "1 nm = 10⁻⁹ m" },
      { name: "Sphere S/V Ratio", formula: "3 / r", description: "Inversely proportional to radius" },
    ],
    commonMistakesToAvoid: [
      { mistake: "Confusing % yield with % atom economy.", correction: "Atom economy is theoretical based on balanced equation; % yield depends on experimental recovery." },
      { mistake: "Classifying carbon nanotubes as 0D.", correction: "CNTs are 1D because two dimensions are nanoscale while length can be micrometers." },
    ],
  },
  {
    id: "note_chem_practical_salt_analysis",
    chapter: "Practical Chemistry & Salt Analysis",
    subject: "Chemistry",
    exams: ["JEE_MAIN", "NEET", "MHT_CET"],
    title: "Qualitative Salt Analysis, Cation Groups, Anion Tests & Functional Group Tests",
    summary:
      "High-yield practical chemistry pack covering dry tests (flame, borax bead), systematic Group I–VI cation analysis, key anion confirmatory tests (chromyl chloride, brown ring), and organic functional group tests.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Systematic cation analysis relies on the common ion effect and selective precipitation using solubility product (K_sp) differences.",
      "Group II sulphides precipitate in acidic medium (low [S²⁻]) due to lower K_sp, while Group IV sulphides require alkaline medium (high [S²⁻]).",
      "Anion detection separates dilute H₂SO₄ group (CO₃²⁻, S²⁻, SO₃²⁻, NO₂⁻) from concentrated H₂SO₄ group (Cl⁻, Br⁻, I⁻, NO₃⁻, C₂O₄²⁻).",
    ],
    sections: [
      {
        title: "1. Systematic Cation Analysis Groups (0 to VI)",
        points: [
          "Group 0 (NH₄⁺): Heated with NaOH gives NH₃ gas; turns Nessler's reagent (K₂HgI₄ in KOH) brown.",
          "Group I (Pb²⁺, Ag⁺, Hg₂²⁺): Precipitated as chlorides by dilute HCl.",
          "Group II (Cu²⁺, Pb²⁺, Bi³⁺, Cd²⁺, Hg²⁺, As³⁺, Sb³⁺, Sn²⁺): Precipitated as sulphides by H₂S in dilute HCl.",
          "Group III (Fe³⁺, Al³⁺, Cr³⁺): Precipitated as hydroxides by NH₄OH in presence of NH₄Cl (suppresses OH⁻ via common ion effect).",
          "Group IV (Zn²⁺, Mn²⁺, Co²⁺, Ni²⁺): Precipitated as sulphides by H₂S in presence of NH₄OH + NH₄Cl.",
          "Group V (Ba²⁺, Sr²⁺, Ca²⁺): Precipitated as carbonates by (NH₄)₂CO₃ in presence of NH₄Cl + NH₄OH.",
        ],
      },
      {
        title: "2. Confirmatory Anion & Flame Tests",
        points: [
          "Chromyl chloride test (for Cl⁻): Gives red vapors of CrO₂Cl₂; forms yellow PbCrO₄ precipitate with lead acetate. Covalent chlorides (HgCl₂, AgCl, PbCl₂) do NOT respond.",
          "Brown ring test (for NO₃⁻): Freshly prepared FeSO₄ + conc. H₂SO₄ forms [Fe(H₂O)₅(NO)]²⁺ complex at junction.",
          "Flame colors: Na⁺ (Golden yellow), K⁺ (Lilac/Violet), Ca²⁺ (Brick red), Sr²⁺ (Crimson red), Ba²⁺ (Apple green), Cu²⁺ (Bluish green).",
        ],
      },
      {
        title: "3. Organic Functional Group Tests",
        points: [
          "Lucas test (conc. HCl + anhy. ZnCl₂): 3° alcohol (immediate turbidity), 2° (5 min), 1° (no turbidity at room temp).",
          "Tollens' reagent (ammoniacal AgNO₃): Aldehydes give silver mirror (ketones negative).",
          "Fehling's solution: Aliphatic aldehydes give red Cu₂O precipitate (aromatic aldehydes like benzaldehyde do NOT).",
          "Iodoform test (I₂ + NaOH): Positive for CH₃CO− and CH₃CH(OH)− groups (yellow CHI₃ crystals).",
        ],
      },
    ],
    keyFormulasTable: [
      { name: "Brown Ring Complex", formula: "[Fe(H₂O)₅(NO)]²⁺", description: "Oxidation state of Fe is +1" },
      { name: "Chromyl Chloride", formula: "CrO₂Cl₂", description: "Red-orange vapors confirming Cl⁻" },
    ],
    commonMistakesToAvoid: [
      { mistake: "Writing Fe oxidation state as +2 in brown ring complex.", correction: "NO acts as NO⁺ (nitrosyl), so iron has formal oxidation state +1." },
      { mistake: "Assuming AgCl gives chromyl chloride test.", correction: "Insoluble covalent chlorides like AgCl, PbCl₂, HgCl₂, SnCl₂ fail the test." },
    ],
  },
  {
    id: "note_chem_env_sblock_hydrogen",
    chapter: "Environmental Chemistry, s-Block & Hydrogen",
    subject: "Chemistry",
    exams: ["NEET", "JEE_MAIN", "MHT_CET"],
    title: "s-Block Elements, Hydrogen, Water Hardness & Environmental Chemistry",
    summary:
      "Concise high-yield revision of alkali/alkaline earth trends (solubility, thermal stability, liquid NH₃ solutions), H₂O₂ volume strength, water hardness, photochemical smog, acid rain, and BOD.",
    highYieldWeightage: "Medium",
    coreTheoryOverview: [
      "Group 1 (Li–Cs) and Group 2 (Be–Ba) show diagonal relationships (Li–Mg, Be–Al) driven by comparable charge/radius ratios.",
      "Deep blue color of alkali metals in liquid ammonia arises from ammoniated (solvated) electrons.",
      "Clean drinking water has BOD < 5 ppm, whereas polluted sewage has BOD ≥ 17 ppm.",
    ],
    sections: [
      {
        title: "1. Hydrogen & s-Block High-Yield Trends",
        points: [
          "Volume strength of H₂O₂: V = 11.2 × Molarity (M) = 5.6 × Normality (N).",
          "Temporary hardness of water: Ca(HCO₃)₂ and Mg(HCO₃)₂ (removed by boiling or Clark's method with Ca(OH)₂).",
          "Permanent hardness: Chlorides & sulphates of Ca²⁺/Mg²⁺ (removed by washing soda, Calgon, ion-exchange/zeolite).",
          "Group 2 hydroxide solubility increases down the group (Be(OH)₂ < Mg(OH)₂ < ... < Ba(OH)₂); sulphate solubility decreases down the group.",
          "Thermal stability of carbonates and nitrates increases down Group 1 and Group 2.",
        ],
        keyFormula: "Volume Strength of H₂O₂ = 11.2 × M = 5.6 × N",
      },
      {
        title: "2. Environmental Chemistry Essentials",
        points: [
          "Classical smog (London smog): Cool humid climate, SO₂ + smoke + fog (reducing nature).",
          "Photochemical smog (Los Angeles smog): Warm dry sunny climate, NOₓ + hydrocarbons + O₃ + PAN + acrolein (oxidizing nature).",
          "Acid rain: Rainwater with pH < 5.6 caused mainly by SO₂ (→ H₂SO₄) and NO₂ (→ HNO₃).",
          "Ozone depletion: CFCs release Cl• radicals converting O₃ → O₂ in stratosphere.",
        ],
      },
    ],
    keyFormulasTable: [
      { name: "H₂O₂ Strength", formula: "V = 11.2 × M", description: "10 V H₂O₂ ≈ 0.89 M ≈ 3% w/v" },
      { name: "Acid Rain Cutoff", formula: "pH < 5.6", description: "Normal rain is slightly acidic due to H₂CO₃" },
    ],
    commonMistakesToAvoid: [
      { mistake: "Mixing classical vs photochemical smog.", correction: "Classical is reducing (SO₂, winter); photochemical is oxidizing (O₃, PAN, sunny)." },
    ],
  },

  // ===================== BIOLOGY (5 NEW CHAPTERS) =====================
  {
    id: "note_bio_enhancement_food_production",
    chapter: "Enhancement of Food Production",
    subject: "Biology",
    exams: ["MHT_CET", "NEET"],
    title: "Plant Breeding, Tissue Culture, Biofortification, Animal Husbandry & Apiculture",
    summary:
      "Essential MHT-CET HSC Class 12 chapter covering mutation breeding, hybrid varieties (Sonalika, Kalyan Sona, Jaya, Ratna), biofortification (Atlas-66), single-cell protein (Spirulina), animal husbandry, apiculture, sericulture, and fisheries.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Plant breeding enhances yield, disease resistance, and nutritional quality (biofortification).",
      "Totipotency allows a single plant cell/explant to regenerate into an entire plant via micropropagation (tissue culture).",
      "Apiculture (Apis indica/mellifera), Sericulture (Bombyx mori), and Pisciculture (Catla, Rohu, Mrigal) provide major economic food outputs.",
    ],
    sections: [
      {
        title: "1. Plant Breeding & High-Yield Varieties",
        points: [
          "Wheat semi-dwarf varieties: Sonalika and Kalyan Sona (developed using Norin-10 genes).",
          "Rice semi-dwarf varieties: Jaya and Ratna (derived from IR-8 & Taichung Native-1).",
          "Biofortification examples: Atlas-66 (protein-rich wheat), Golden Rice (beta-carotene/Vitamin A), Iron-fortified rice.",
          "Disease resistance: Himgiri (wheat - leaf/stripe rust), Pusa Swarnim (Brassica - white rust), Pusa Shubhra (cauliflower - black rot), Pusa Sadabahar (chilli - mosaic virus).",
          "Single Cell Protein (SCP): Spirulina (cyanobacterium) and Methylophilus methylotrophus grown on cheap substrates.",
        ],
      },
      {
        title: "2. Tissue Culture & Animal Husbandry",
        points: [
          "Virus-free plants are regenerated by culturing the apical/axillary meristem (meristem culture).",
          "Somatic hybridization: Fusion of protoplasts (cells without cell walls) using PEG (polyethylene glycol), e.g., Pomato (potato + tomato).",
          "MOET (Multiple Ovulation Embryo Transfer): FSH induces superovulation (6–8 eggs/cycle) in cattle to boost herd genetics.",
          "Honeybees: Apis dorsata (rock bee), Apis indica (Indian bee), Apis mellifera (European bee - highest commercial yield).",
        ],
      },
    ],
    keyFormulasTable: [
      { name: "Biofortification", formula: "Golden Rice = Vit A", description: "Atlas-66 = High protein wheat" },
      { name: "MOET Hormone", formula: "FSH-like hormone", description: "Induces superovulation (6–8 eggs)" },
    ],
    commonMistakesToAvoid: [
      { mistake: "Selecting leaf explant for virus-free plants.", correction: "Always use apical/axillary meristem because rapidly dividing meristems stay virus-free." },
    ],
  },
  {
    id: "note_bio_microbes_human_welfare",
    chapter: "Microbes in Human Welfare",
    subject: "Biology",
    exams: ["NEET", "MHT_CET"],
    title: "Industrial Microbes, Sewage Treatment, Biogas & Biofertilizers",
    summary:
      "Complete NCERT & HSC notes on Lactobacillus, Saccharomyces, Aspergillus, Trichoderma, Monascus, Statins, Cyclosporin A, primary/secondary sewage treatment (BOD), methanogens, and biocontrol agents.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Microbes produce organic acids, enzymes, antibiotics, and bioactive molecules critical in medicine and industry.",
      "Sewage treatment uses physical filtration/sedimentation (primary) followed by aerobic flocs and anaerobic sludge digesters (secondary).",
      "Biofertilizers (Rhizobium, Azospirillum, Azotobacter, Anabaena, Nostoc, Mycorrhiza) enrich soil nutrients sustainably.",
    ],
    sections: [
      {
        title: "1. Microbes in Industrial Products (Direct PYQ Table)",
        points: [
          "Aspergillus niger (fungus) → Citric acid.",
          "Acetobacter aceti (bacterium) → Acetic acid.",
          "Clostridium butylicum (bacterium) → Butyric acid.",
          "Lactobacillus (bacterium) → Lactic acid & curd (increases Vitamin B₁₂).",
          "Trichoderma polysporum (fungus) → Cyclosporin A (immunosuppressant for organ transplant).",
          "Monascus purpureus (yeast) → Statins (blood-cholesterol lowering agent; inhibits HMG-CoA reductase).",
          "Streptococcus → Streptokinase (clot buster in myocardial infarction).",
        ],
      },
      {
        title: "2. Sewage Treatment, Biogas & Biocontrol",
        points: [
          "Secondary sewage treatment: Aerobic bacteria + fungal filaments form 'flocs' that drastically reduce BOD (Biochemical Oxygen Demand).",
          "Anaerobic sludge digesters produce biogas rich in CH₄ (50–70%), CO₂, and H₂S via Methanobacterium.",
          "Biocontrol: Bacillus thuringiensis (Bt) targets caterpillar pests; Trichoderma fights root pathogens; Baculoviruses (Nucleopolyhedrovirus) are species-specific IPM agents.",
          "Mycorrhiza (Glomus genus): Symbiotic fungus helps plants absorb phosphorus and resist root pathogens/drought.",
        ],
      },
    ],
    keyFormulasTable: [
      { name: "Statin Source", formula: "Monascus purpureus", description: "Lowers blood cholesterol" },
      { name: "Cyclosporin A", formula: "Trichoderma polysporum", description: "Immunosuppressant" },
    ],
    commonMistakesToAvoid: [
      { mistake: "Confusing Aspergillus niger and Acetobacter aceti.", correction: "Aspergillus niger = Citric acid; Acetobacter aceti = Acetic acid." },
    ],
  },
  {
    id: "note_bio_plant_growth_development",
    chapter: "Plant Growth and Development",
    subject: "Biology",
    exams: ["NEET", "MHT_CET"],
    title: "Plant Growth Regulators (Auxins, GA, Cytokinins, Ethylene, ABA) & Photoperiodism",
    summary:
      "Detailed exam notes on arithmetic vs geometric growth, plasticity, physiological roles and commercial uses of all 5 PGRs, photoperiodism (SDP/LDP/DNP), and vernalization.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Auxins, Gibberellins, and Cytokinins act mainly as growth promoters; Abscisic acid (ABA) is an inhibitor; Ethylene is largely gaseous inhibitor with some promoter roles.",
      "Sigmoid growth curve shows Lag → Log (Exponential) → Stationary phases (W₁ = W₀ eʳᵗ).",
    ],
    sections: [
      {
        title: "1. Five Major Plant Growth Regulators (PGRs)",
        points: [
          "Auxins (IAA, IBA, NAA, 2,4-D): Apical dominance, rooting in stem cuttings, parthenocarpy (tomatoes), xylem differentiation, 2,4-D kills dicot weeds.",
          "Gibberellins (GA₃): Bolting (internode elongation in rosette crops like cabbage/beet), increases grape stalk length, delays senescence, promotes malting in brewing.",
          "Cytokinins (Zeatin, Kinetin): Promotes cytokinesis, overcomes apical dominance (lateral shoot growth), delays leaf senescence (Richmond-Lang effect).",
          "Ethylene (Gaseous, Ethephon): Fruit ripening, triple response, induces flowering in pineapple/mango, promotes female flowers in cucumbers (increases yield).",
          "Abscisic Acid (ABA - Stress Hormone): Stomatal closure during water stress, promotes seed dormancy, inhibits germination (antagonist to GA).",
        ],
      },
      {
        title: "2. Growth Equations & Photoperiodism",
        points: [
          "Arithmetic growth: L_t = L₀ + r·t (linear curve; only one daughter cell keeps dividing).",
          "Geometric growth: W₁ = W₀ eʳᵗ (sigmoid curve; both daughter cells keep dividing).",
          "Plasticity: Heterophylly in cotton/coriander/larkspur (developmental) and buttercup (environmental).",
          "Vernalization: Low-temperature treatment inducing earlier flowering in winter crops (wheat, barley, rye).",
        ],
        keyFormula: "W₁ = W₀ eʳᵗ | L_t = L₀ + r t",
      },
    ],
    keyFormulasTable: [
      { name: "Arithmetic Growth", formula: "L_t = L₀ + r t", description: "Constant rate, straight line" },
      { name: "Geometric Growth", formula: "W₁ = W₀ eʳᵗ", description: "Exponential / Sigmoid curve" },
    ],
    commonMistakesToAvoid: [
      { mistake: "Calling ABA a gibberellin helper.", correction: "ABA acts strictly antagonistically to Gibberellins in seed dormancy and germination." },
    ],
  },
  {
    id: "note_bio_locomotion_movement",
    chapter: "Locomotion and Movement",
    subject: "Biology",
    exams: ["NEET", "MHT_CET"],
    title: "Sarcomere Structure, Sliding Filament Theory, Skeletal System & Joints",
    summary:
      "Concise NEET-focused notes on muscle types, sarcomere bands (A, I, H-zone, Z-line), role of Ca²⁺ & ATP in contraction, human axial/appendicular bones (206), synovial joints, and disorders.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "The sarcomere (distance between two successive Z-lines) is the functional unit of contraction in striated muscle.",
      "During contraction, the A-band length stays CONSTANT while the I-band and H-zone shorten.",
    ],
    sections: [
      {
        title: "1. Sliding Filament Theory & Bands",
        points: [
          "Thin filament: F-actin, Tropomyosin, and Troponin (TpC binds Ca²⁺ to unmask active sites on actin).",
          "Thick filament: Meromyosin (HMM globular head has ATPase + actin-binding site).",
          "On contraction: Actin slides inward over myosin; Z-lines move closer; I-band and H-zone narrow/disappear; A-band remains unchanged.",
          "ATP hydrolysis energizes cross-bridge cocking; binding of NEW ATP breaks the cross-bridge (relaxation). Lack of ATP causes rigor mortis.",
        ],
      },
      {
        title: "2. Bones, Joints & Disorders",
        points: [
          "Human skeleton: 206 bones = Axial (80: skull 29, vertebral column 26, sternum 1, ribs 24) + Appendicular (126).",
          "Ribs: 1–7 true ribs, 8–10 false (vertebrochondral) ribs, 11–12 floating ribs.",
          "Synovial joints: Ball & socket (shoulder/hip), Hinge (knee/elbow), Pivot (atlas-axis), Gliding (carpals), Saddle (thumb carpal-metacarpal).",
          "Disorders: Myasthenia gravis (autoimmune NMJ disorder), Muscular dystrophy (genetic progressive degeneration), Tetany (rapid spasms due to low Ca²⁺), Osteoporosis (low estrogen/bone mass).",
        ],
      },
    ],
    keyFormulasTable: [
      { name: "Total Human Bones", formula: "206 (80 Axial + 126 App.)", description: "12 pairs of ribs" },
      { name: "Contracting Band Rule", formula: "A = Constant; I & H ↓", description: "Always tested in NEET" },
    ],
    commonMistakesToAvoid: [
      { mistake: "Saying thick filaments shorten during contraction.", correction: "Neither actin nor myosin filaments shorten — they only slide past each other." },
    ],
  },
  {
    id: "note_bio_digestion_biomolecules",
    chapter: "Digestion, Absorption & Biomolecules",
    subject: "Biology",
    exams: ["NEET", "MHT_CET"],
    title: "Digestive Enzymes, GI Hormones, Proteins, Nucleic Acids & Enzyme Kinetics",
    summary:
      "High-yield biology notes integrating alimentary canal glands, digestive enzyme pH optima, absorption pathways, essential amino acids, Watson-Crick DNA model, and competitive vs non-competitive enzyme inhibition.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Salivary amylase works at pH 6.8, gastric pepsin at pH 1.8, and pancreatic enzymes at alkaline pH 7.8.",
      "Enzymes lower activation energy without shifting equilibrium; competitive inhibitors increase apparent K_m while keeping V_max constant.",
    ],
    sections: [
      {
        title: "1. Digestive Enzymes & GI Cells",
        points: [
          "Gastric glands: Mucus neck cells (mucus), Peptic/Chief cells (pepsinogen), Parietal/Oxyntic cells (HCl + Castle's Intrinsic Factor for Vit B₁₂ absorption).",
          "Bile contains NO digestive enzymes, only bile salts (emulsification of fats) and bile pigments (bilirubin/biliverdin).",
          "Brush border enzymes (succus entericus): Maltase, sucrase, lactase, dipeptidases, nucleosidases.",
          "Chylomicrons transport absorbed fatty acids & glycerol into lacteals (lymph vessels).",
        ],
      },
      {
        title: "2. Biomolecules & Enzyme Kinetics",
        points: [
          "Most abundant protein in animal world: Collagen. Most abundant protein in whole biosphere: RuBisCO.",
          "Amino acid peptide bond forms by dehydration (−H₂O); glycosidic bond links monosaccharides; phosphodiester bond forms nucleic acid backbone.",
          "Competitive inhibition (e.g., malonate inhibiting succinate dehydrogenase): K_m increases, V_max unchanged.",
          "Chargaff's rule for dsDNA: A = T, G = C, (A + G) / (T + C) = 1.",
        ],
        keyFormula: "v = (V_max · [S]) / (K_m + [S])",
      },
    ],
    keyFormulasTable: [
      { name: "Adult Dental Formula", formula: "2123 / 2123", description: "Total 32 teeth" },
      { name: "Competitive Inhibitor", formula: "K_m ↑, V_max constant", description: "Resembles substrate shape" },
    ],
    commonMistakesToAvoid: [
      { mistake: "Listing trypsin or lipase as part of bile.", correction: "Bile contains zero enzymes — only bile salts for fat emulsification." },
    ],
  },

  // ===================== PHYSICS (2 NEW CHAPTERS) =====================
  {
    id: "note_phy_sound_doppler",
    chapter: "Sound, Doppler Effect & Acoustic Waves",
    subject: "Physics",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Speed of Sound, Laplace Correction, Organ Pipes, Beats & Doppler Effect",
    summary:
      "Complete 11th HSC + NEET/JEE acoustics notes covering Newton-Laplace formula, temperature/humidity effects, open vs closed organ pipes, resonance tube end correction, beats, and Doppler shift.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Sound waves in air are longitudinal mechanical waves; Laplace proved compression/rarefaction is adiabatic (γ = C_p/C_v).",
      "Open organ pipes produce all harmonics (1, 2, 3...), whereas closed organ pipes produce only odd harmonics (1, 3, 5...).",
    ],
    sections: [
      {
        title: "1. Speed of Sound & Factors Affecting It",
        points: [
          "Laplace formula: v = √(γ P / ρ) = √(γ R T / M). For air (diatomic), γ = 1.4 ⇒ v ≈ 332 m/s at 0°C.",
          "Speed is independent of pressure at constant temperature (since P/ρ stays constant).",
          "Speed increases with temperature (v ∝ √T, roughly +0.61 m/s per °C) and increases with humidity (humid air has lower density).",
          "Intensity level (decibels): β = 10 log₁₀(I / I₀), where I₀ = 10⁻¹² W/m².",
        ],
        keyFormula: "v = √(γ R T / M) | β = 10 log₁₀(I / I₀)",
      },
      {
        title: "2. Organ Pipes, Beats & Doppler Effect",
        points: [
          "Closed pipe (length L, end correction e = 0.3 d): Fundamental n₁ = v / [4(L + e)]; harmonics n = (2p−1) n₁.",
          "Open pipe: Fundamental n₁ = v / [2(L + 2e)]; harmonics n = p n₁.",
          "Beats frequency: n_beat = |n₁ − n₂| (human ear resolves up to 10 beats/s).",
          "Doppler apparent frequency: n' = n [ (v ± v_o) / (v ∓ v_s) ] (numerator + when observer approaches; denominator − when source approaches).",
        ],
        keyFormula: "n' = n · (v ± v_o) / (v ∓ v_s) | n_beat = |n₁ − n₂|",
      },
    ],
    keyFormulasTable: [
      { name: "Closed Pipe Fundamental", formula: "v / 4(L + e)", description: "Only odd harmonics present" },
      { name: "Open Pipe Fundamental", formula: "v / 2(L + 2e)", description: "All harmonics present" },
      { name: "Doppler Shift", formula: "n(v ± v_o)/(v ∓ v_s)", description: "Higher pitch on approach" },
    ],
    commonMistakesToAvoid: [
      { mistake: "Using even harmonics for a closed organ pipe.", correction: "Closed pipe has node at closed end and antinode at open end → strictly odd harmonics (1:3:5)." },
    ],
  },
  {
    id: "note_phy_experimental_skills",
    chapter: "Experimental Skills, Vernier Callipers & Screw Gauge",
    subject: "Physics",
    exams: ["JEE_MAIN", "NEET", "MHT_CET"],
    title: "Vernier Callipers, Screw Gauge, Zero Error & Meter Bridge Practicals",
    summary:
      "Guaranteed 1–2 question experimental physics pack covering least count formulas, positive/negative zero error corrections, percentage error propagation, simple pendulum, and resonance column.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Every measurement corrected for zero error obeys: True Reading = Observed Reading − Zero Error (keeping sign).",
      "For vernier callipers, LC = 1 MSD − 1 VSD; for screw gauge, LC = Pitch / Total circular scale divisions.",
    ],
    sections: [
      {
        title: "1. Vernier Callipers & Screw Gauge",
        points: [
          "Vernier Least Count: LC = 1 MSD − 1 VSD = (1 − m/n) MSD when n VSD = m MSD.",
          "Standard Vernier reading: MSR + (VSR × LC) − Zero Error.",
          "Screw Gauge Least Count: LC = Pitch / Number of circular scale divisions (usually 1 mm / 100 = 0.01 mm).",
          "Positive zero error: zero mark lies right of reference (subtract it). Negative zero error: lies left (subtract negative = add magnitude).",
        ],
        keyFormula: "LC_vernier = 1 MSD − 1 VSD | LC_screw = Pitch / N",
      },
      {
        title: "2. Error Propagation & Practical Circuits",
        points: [
          "If Z = Aᵃ Bᵇ / Cᶜ, max fractional error: ΔZ/Z = a(ΔA/A) + b(ΔB/B) + c(ΔC/C).",
          "Significant figures: In addition/subtraction match least decimal places; in multiplication/division match least significant figures.",
          "Meter bridge balancing condition: R / S = l / (100 − l); minimize error by balancing near l = 50 cm.",
        ],
      },
    ],
    keyFormulasTable: [
      { name: "True Reading", formula: "Observed − Zero Error", description: "Always preserve sign of zero error" },
      { name: "Screw Gauge LC", formula: "Pitch / N", description: "Typically 0.01 mm = 0.001 cm" },
    ],
    commonMistakesToAvoid: [
      { mistake: "Forgetting to add magnitude for negative zero error.", correction: "Reading = Observed − (−e) = Observed + |e|." },
    ],
  },
];
