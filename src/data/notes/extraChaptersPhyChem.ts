import { TopicNote } from "../../types";

export const EXTRA_CHAPTERS_PHY_CHEM: TopicNote[] = [
  // ================= PHYSICS (5 NEW COMPREHENSIVE CHAPTERS) =================
  {
    id: "note_phy_capacitors_dielectrics",
    chapter: "Capacitors & Dielectrics",
    subject: "Physics",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Parallel Plate Capacitor, Dielectrics, Series/Parallel & Energy Density",
    summary:
      "Complete study pack on capacitance, parallel plate capacitors with conducting/dielectric slabs, series-parallel combinations, energy sharing, common potential, and battery connected vs disconnected cases.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Capacitance C = Q / V is a purely geometrical property (depends on plate size, separation d, and dielectric medium ε), independent of charge Q or potential V.",
      "Dielectric polarization induces bound surface charges σ_b = σ(1 − 1/K), reducing net internal electric field by a factor of K.",
      "When a battery stays connected, potential difference V remains constant while Q, C, and stored energy U scale with dielectric constant K.",
      "When a battery is disconnected, stored charge Q remains constant while V, E, and stored energy U decrease by a factor of K.",
    ],
    sections: [
      {
        title: "1. Capacitance & Parallel Plate Formulae",
        points: [
          "Isolated sphere of radius R: C = 4 π ε₀ R (for Earth R = 6400 km, C ≈ 711 μF).",
          "Parallel plate capacitor (vacuum/air): C₀ = ε₀ A / d, where ε₀ = 8.854 × 10⁻¹² C²/(N·m²).",
          "Force of attraction between two plates carrying charge +Q and −Q: F = Q² / (2 ε₀ A) = (1/2) ε₀ E² A = C V² / (2 d).",
          "Energy stored in capacitor: U = (1/2) C V² = Q² / (2 C) = (1/2) Q V.",
          "Electrostatic energy density in electric field: u = (1/2) ε₀ K E² (J/m³).",
        ],
        keyFormula: "C = ε₀ A / d | U = Q² / (2C) = 1/2 CV² | F = Q² / (2ε₀A)",
        keyMnemonic: "Battery Connected = V Constant (U = 1/2 CV² rises); Battery Disconnected = Q Constant (U = Q²/2C drops).",
      },
      {
        title: "2. Dielectric & Conducting Slabs",
        points: [
          "With dielectric slab of thickness t (< d) and constant K: C = ε₀ A / [ d − t + (t / K) ].",
          "If fully filled (t = d): C = K ε₀ A / d = K C₀.",
          "With conducting slab of thickness t (< d, K = ∞): C = ε₀ A / (d − t).",
          "Slabs stacked side-by-side (different areas A₁, A₂, same d): Equivalent to PARALLEL combination, C = (ε₀ / d)(K₁A₁ + K₂A₂).",
          "Slabs stacked one over another (different thicknesses d₁, d₂, same A): Equivalent to SERIES combination, 1/C = [d₁/K₁ + d₂/K₂] / (ε₀A).",
        ],
        keyFormula: "C = ε₀ A / (d − t + t/K) | K_eff(series) = 2K₁K₂/(K₁+K₂) | K_eff(parallel) = (K₁+K₂)/2",
        examTip: "In MHT-CET & JEE Main, always check whether the dividing boundary between two dielectrics is parallel to the plates (series) or perpendicular to the plates (parallel).",
      },
      {
        title: "3. Series-Parallel Grouping & Redistribution of Charge",
        points: [
          "Series combination: Charge Q is identical on every capacitor; 1/C_eq = 1/C₁ + 1/C₂ + ...; potential divides inversely as capacitance: V₁/V₂ = C₂/C₁.",
          "Parallel combination: Potential difference V is identical across all; C_eq = C₁ + C₂ + ...; charge divides directly as capacitance: Q₁/Q₂ = C₁/C₂.",
          "Connecting two charged capacitors (C₁, V₁) and (C₂, V₂) together: Common potential V_c = (C₁V₁ ± C₂V₂) / (C₁ + C₂) (+ for same polarity, − for opposite polarity).",
          "Energy lost as heat during redistribution: ΔU = [ C₁ C₂ / 2(C₁ + C₂) ] (V₁ ∓ V₂)².",
          "When n identical drops each of capacitance c, potential v, charge q coalesce into 1 big drop: R = n^(1/3) r, C_big = n^(1/3) c, Q_big = n q, V_big = n^(2/3) v, U_big = n^(5/3) u.",
        ],
        keyFormula: "V_c = (C₁V₁ + C₂V₂)/(C₁+C₂) | ΔU_loss = 1/2 [C₁C₂/(C₁+C₂)] (V₁ − V₂)²",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Dielectric Insertion After Disconnecting Battery",
        problem: "A parallel plate capacitor of 10 μF is charged to 100 V. The battery is disconnected and a dielectric slab of K = 4 is completely inserted. Find the new stored energy.",
        solutionSteps: [
          "Initial charge Q = C₀ V₀ = 10 × 10⁻⁶ × 100 = 10⁻³ C (remains constant after battery removal).",
          "New capacitance C = K C₀ = 4 × 10 = 40 μF.",
          "New energy U = Q² / (2C) = (10⁻³)² / (2 × 40 × 10⁻⁶) = 10⁻⁶ / (80 × 10⁻⁶) = 0.0125 J = 12.5 mJ.",
        ],
        answer: "12.5 mJ (Energy decreases to 1/4th of initial 50 mJ)",
      },
    ],
    keyFormulasTable: [
      { name: "Parallel Plate Capacitance", formula: "C = ε₀ A / d", description: "Vacuum parallel plate capacitor" },
      { name: "Partial Dielectric Slab", formula: "C = ε₀ A / (d − t + t/K)", description: "Slab thickness t with dielectric constant K" },
      { name: "Common Potential", formula: "V_c = (C₁V₁ + C₂V₂) / (C₁ + C₂)", description: "Final potential when like-charged plates connect" },
      { name: "Heat Loss on Sharing", formula: "ΔU = [C₁C₂ / 2(C₁+C₂)] (V₁ − V₂)²", description: "Energy dissipated in connecting wires" },
      { name: "Plate Attraction Force", formula: "F = Q² / (2 ε₀ A)", description: "Mutual attractive force between capacitor plates" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Using F = Q²/(ε₀A) instead of Q²/(2ε₀A) for force between plates.",
        correction: "Electric field produced by ONE plate alone is σ/(2ε₀), so the force on the second plate is Q × E_one = Q²/(2ε₀A)."
      },
      {
        mistake: "Using V_c = (C₁V₁ + C₂V₂)/(C₁+C₂) when opposite polarity plates are joined.",
        correction: "When positive plate connects to negative plate, net charge subtracts: V_c = |C₁V₁ − C₂V₂| / (C₁ + C₂)."
      },
    ],
  },
  {
    id: "note_phy_thermal_heat_transfer",
    chapter: "Thermal Properties of Matter & Heat Transfer",
    subject: "Physics",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Thermal Expansion, Calorimetry, Conduction & Radiation Laws",
    summary:
      "Complete revision of linear/areal/volume expansion, calorimetry & latent heat, thermal conduction, Newton's Law of Cooling, Wien's Displacement Law, and Stefan-Boltzmann Law.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Thermal expansion increases all linear dimensions of a solid identically (even cavities expand as if filled with solid material), obeying α : β : γ = 1 : 2 : 3.",
      "Thermal stress develops only when expansion/contraction is mechanically prevented: Stress = Y α ΔT.",
      "In steady-state heat conduction through composite rods, heat current H = dQ/dt stays constant across series sections (Thermal Resistance R_th = L / (K A)).",
      "Every body above 0 K radiates thermal energy per Stefan-Boltzmann Law (E = e σ T⁴), with peak emission wavelength shifting inversely with T per Wien's Law (λ_m T = b).",
    ],
    sections: [
      {
        title: "1. Thermal Expansion & Thermal Stress",
        points: [
          "Linear expansion: ΔL = L₀ α ΔT; Areal: ΔA = A₀ β ΔT (β = 2α); Volume: ΔV = V₀ γ ΔT (γ = 3α).",
          "Variation of density with temperature: ρ' ≈ ρ₀ (1 − γ ΔT).",
          "Time lost/gained per day by simple pendulum clock: Δt / t = (1/2) α ΔT (86,400 s per day).",
          "Thermal stress on clamped rod: F / A = Y α ΔT (independent of cross-section area for stress, Force F = Y A α ΔT).",
          "Bimetallic strip condition for equal difference in length at all temperatures: L₁ α₁ = L₂ α₂.",
        ],
        keyFormula: "α : β : γ = 1 : 2 : 3 | Stress = YαΔT | Δt = (1/2) α ΔT × 86400 s/day",
      },
      {
        title: "2. Calorimetry & Heat Conduction",
        points: [
          "Sensible heat: Q = m s ΔT; Latent heat: Q = m L (Ice L_f = 80 cal/g, Steam L_v = 540 cal/g, c_water = 1 cal/g°C, c_ice = 0.5 cal/g°C).",
          "Principle of Calorimetry: Heat lost by hot body = Heat gained by cold body (provided no chemical reaction or heat loss).",
          "Fourier's Law of Heat Conduction: H = dQ / dt = K A (T₁ − T₂) / L = ΔT / R_th, where thermal resistance R_th = L / (K A).",
          "Series rods (same area, equal lengths): K_eq = 2 K₁ K₂ / (K₁ + K₂); Parallel rods (equal lengths): K_eq = (K₁ A₁ + K₂ A₂) / (A₁ + A₂).",
          "Ingenhausz experiment: Thermal conductivity K ∝ l² (square of length of wax melted).",
        ],
        keyFormula: "R_th = L/(KA) | H = ΔT / R_th | K_series(eq) = 2K₁K₂/(K₁+K₂)",
      },
      {
        title: "3. Thermal Radiation: Kirchhoff, Stefan & Wien",
        points: [
          "Kirchhoff's Law: Good absorbers are good emitters (a_λ = e_λ); ratio e_λ / a_λ = E_λ (blackbody emissive power).",
          "Stefan-Boltzmann Law: Total power radiated by surface area A and emissivity e: P = e σ A T⁴ (σ = 5.67 × 10⁻⁸ W m⁻² K⁻⁴).",
          "Net rate of cooling in surrounding temperature T₀: P_net = e σ A (T⁴ − T₀⁴).",
          "Newton's Law of Cooling (valid when T − T₀ is small): −dT/dt = k (T − T₀); average form: (T₁ − T₂)/t = K [ (T₁ + T₂)/2 − T₀ ].",
          "Wien's Displacement Law: λ_m T = b ≈ 2.898 × 10⁻³ m·K (Blue star is hotter than Red star!).",
        ],
        keyFormula: "P = e σ A T⁴ | λ_m T = b | (T₁ − T₂)/t = K[(T₁+T₂)/2 − T₀]",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Ice-Water Mixing Calorimetry",
        problem: "20 g of ice at 0°C is mixed with 50 g of water at 40°C. Find the final equilibrium temperature.",
        solutionSteps: [
          "Heat required to melt 20 g ice at 0°C = m_ice × L_f = 20 × 80 = 1600 cal.",
          "Maximum heat 50 g water at 40°C can release down to 0°C = 50 × 1 × 40 = 2000 cal.",
          "Since 2000 cal > 1600 cal, all ice melts and remaining heat = 400 cal heats total 70 g water: ΔT = 400 / 70 ≈ 5.71°C.",
        ],
        answer: "5.71°C",
      },
    ],
    keyFormulasTable: [
      { name: "Volume Expansion", formula: "γ = 3 α", description: "Relation between linear and cubic expansivity" },
      { name: "Thermal Resistance", formula: "R_th = L / (K A)", description: "Analogue of electrical resistance in conduction" },
      { name: "Stefan-Boltzmann Law", formula: "P = e σ A (T⁴ − T₀⁴)", description: "Net radiative heat loss rate" },
      { name: "Wien's Law", formula: "λ_m T = 2.898 × 10⁻³ m·K", description: "Peak spectral wavelength vs Kelvin temperature" },
      { name: "Pendulum Error", formula: "Δt = (1/2) α ΔT × 86400 s", description: "Seconds lost or gained per day" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Using °C instead of Kelvin in Stefan's Law or Wien's Law.",
        correction: "Always convert temperature to Kelvin (T = t°C + 273) in radiation equations."
      },
      {
        mistake: "Confusing heat capacity of water (1 cal/g°C) with ice/steam (0.5 cal/g°C).",
        correction: "Remember specific heat of ice and steam is half of liquid water (0.5 cal/g°C)."
      },
    ],
  },
  {
    id: "note_phy_elasticity",
    chapter: "Elasticity & Mechanical Properties of Solids",
    subject: "Physics",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Stress, Strain, Hooke's Law, Moduli of Elasticity & Elastic Potential Energy",
    summary:
      "Master tensile/volumetric/shearing stress-strain curves, Young's Modulus, Bulk Modulus, Modulus of Rigidity, Poisson's Ratio, breaking stress, and stored elastic strain energy.",
    highYieldWeightage: "Medium",
    coreTheoryOverview: [
      "Elasticity is the property of restoring original shape after deforming forces are removed; steel is MORE elastic than rubber because its Young's modulus Y is far larger.",
      "Within the proportionality limit, Hooke's Law holds: Stress / Strain = Modulus of Elasticity (SI unit: N/m² or Pa).",
      "Breaking stress depends solely on material and temperature—never on wire length or cross-sectional area.",
      "Work done in stretching a wire is stored as elastic potential energy: U = (1/2) × Stress × Strain × Volume.",
    ],
    sections: [
      {
        title: "1. Stress, Strain & Moduli of Elasticity",
        points: [
          "Longitudinal Stress = F / A; Longitudinal Strain = ΔL / L.",
          "Young's Modulus Y = (F / A) / (ΔL / L) = (F L) / (A ΔL).",
          "Elongation under own weight Mg: ΔL = M g L / (2 A Y) = ρ g L² / (2 Y) (half of load at end!).",
          "Bulk Modulus B = − ΔP / (ΔV / V); Compressibility β = 1 / B. For isothermal gas B_iso = P; for adiabatic gas B_adi = γ P.",
          "Modulus of Rigidity (Shear Modulus) η = Shearing Stress / Shearing Strain = (F / A) / θ.",
        ],
        keyFormula: "Y = FL / (AΔL) | ΔL_own_weight = ρgL² / (2Y) | B = −ΔP / (ΔV/V)",
      },
      {
        title: "2. Elastic Energy, Poisson's Ratio & Interrelations",
        points: [
          "Poisson's Ratio σ = Lateral Strain / Longitudinal Strain = − (ΔD / D) / (ΔL / L). Theoretical range: −1 to +0.5; practical range for metals: 0 to 0.5.",
          "Exact relations between Y, B, η, σ: Y = 3 B (1 − 2σ), Y = 2 η (1 + σ), and 9/Y = 1/B + 3/η.",
          "Elastic Potential Energy stored: U = (1/2) F ΔL = (1/2) (Y A / L) ΔL².",
          "Elastic Energy Density (per unit volume): u = (1/2) × Stress × Strain = (Stress)² / (2 Y) = (1/2) Y (Strain)².",
          "Wire as a spring: Effective spring constant k_eff = Y A / L.",
        ],
        keyFormula: "u = (Stress)² / (2Y) = 1/2 Y (Strain)² | 9/Y = 1/B + 3/η | k = YA/L",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Ratio of Elongations",
        problem: "Two wires of same material have lengths in ratio 1:2 and radii in ratio 2:1. If stretched by equal forces, find the ratio of their extensions.",
        solutionSteps: [
          "Extension ΔL = (F L) / (π r² Y). Since F and Y are same, ΔL ∝ L / r².",
          "ΔL₁ / ΔL₂ = (L₁ / L₂) × (r₂ / r₁)² = (1 / 2) × (1 / 2)² = 1 / 8.",
        ],
        answer: "1 : 8",
      },
    ],
    keyFormulasTable: [
      { name: "Young's Modulus", formula: "Y = (F L) / (A ΔL)", description: "Tensile modulus of wire" },
      { name: "Strain Energy Density", formula: "u = (1/2) Stress × Strain", description: "Energy stored per unit volume" },
      { name: "Elongation by Self-Weight", formula: "ΔL = ρ g L² / (2 Y)", description: "Vertical hanging uniform bar" },
      { name: "Moduli Relation", formula: "9 / Y = 1 / B + 3 / η", description: "Links Young's, Bulk, and Shear moduli" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Thinking rubber is more elastic than steel because rubber stretches more.",
        correction: "Elasticity measures resistance to deformation (Y = Stress / Strain). Steel needs much more stress for equal strain, so Y_steel >> Y_rubber."
      },
      {
        mistake: "Assuming breaking force is constant when wire radius doubles.",
        correction: "Breaking STRESS is constant for a material, so Breaking Force (Stress × πr²) increases 4 times when radius doubles."
      },
    ],
  },
  {
    id: "note_phy_com_momentum",
    chapter: "Centre of Mass, Impulse & Linear Momentum",
    subject: "Physics",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Centre of Mass Coordinates, Motion of COM, Impulse & Rocket Propulsion",
    summary:
      "Covers COM positions for standard bodies, cavity problems, conservation of linear momentum, recoil velocity, impulse-momentum theorem, and variable-mass rocket thrust.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "The Centre of Mass (COM) moves as if total mass were concentrated there and all external forces acted on it: M a_cm = F_ext.",
      "Internal forces (explosions, springs, mutual attraction) NEVER change the velocity or path of the COM.",
      "Linear momentum P = Σ m_i v_i is conserved whenever net external force along an axis is zero.",
      "Impulse J = F_avg Δt = ∫ F dt = ΔP equals the area under the Force-Time (F–t) graph.",
    ],
    sections: [
      {
        title: "1. Centre of Mass of Standard Geometries",
        points: [
          "Discrete system: r_cm = (Σ m_i r_i) / (Σ m_i).",
          "Uniform semicircular wire ring of radius R: y_cm = 2R / π from centre.",
          "Uniform semicircular disc of radius R: y_cm = 4R / (3π).",
          "Hollow hemisphere shell of radius R: y_cm = R / 2; Solid hemisphere: y_cm = 3R / 8.",
          "Solid cone / Hollow cone of height h from base: Solid cone = h / 4; Hollow cone = h / 3.",
          "Cavity method: Subtract removed mass with negative sign: x_cm = (m₁x₁ − m₂x₂) / (m₁ − m₂).",
        ],
        keyFormula: "Ring: 2R/π | Disc: 4R/3π | Hollow hemi: R/2 | Solid hemi: 3R/8 | Solid cone: h/4",
      },
      {
        title: "2. Momentum Conservation, Impulse & Variable Mass",
        points: [
          "If net F_ext = 0 and system starts from rest: Σ m_i Δx_i = 0 (useful for man-boat/plank problems: m Δx_man = −M Δx_boat).",
          "Bomb explosion at rest into two fragments: p₁ = −p₂ => m₁v₁ = m₂v₂, so KE₁ / KE₂ = m₂ / m₁ (lighter piece gets more kinetic energy!).",
          "Rocket propulsion: Thrust force F_thrust = v_rel (−dm / dt); instantaneous velocity v = v₀ + v_rel ln(m₀ / m).",
          "Man jumping / Gun recoil: v_recoil = − (m v_bullet) / M_gun; KE_bullet / KE_gun = M_gun / m_bullet.",
        ],
        keyFormula: "F_thrust = v_rel |dm/dt| | KE₁/KE₂ = m₂/m₁ | Δx_cm = 0",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Explosion Kinetic Energy Ratio",
        problem: "A shell at rest explodes into two fragments of mass 1 kg and 3 kg. If total KE released is 800 J, find the kinetic energy of the lighter fragment.",
        solutionSteps: [
          "By conservation of momentum from rest, |p₁| = |p₂| = p.",
          "Since KE = p² / (2m), KE₁ : KE₂ = m₂ : m₁ = 3 : 1.",
          "KE₁ (1 kg) = (3 / 4) × 800 = 600 J.",
        ],
        answer: "600 J",
      },
    ],
    keyFormulasTable: [
      { name: "COM Position", formula: "r_cm = Σ(m_i r_i) / Σ m_i", description: "Mass-weighted average position" },
      { name: "Impulse-Momentum", formula: "J = ∫ F dt = ΔP", description: "Area under F-t curve" },
      { name: "Rocket Thrust", formula: "F_th = v_rel (−dm/dt)", description: "Upward thrust from exhaust gases" },
      { name: "Momentum-KE Split", formula: "KE₁ / KE₂ = m₂ / m₁", description: "Equal magnitude momenta split KE inversely" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Assuming heavier explosion fragment moves with more kinetic energy.",
        correction: "Since momenta are equal in magnitude (p₁ = p₂), KE = p²/(2m) means the LIGHTER piece always receives higher kinetic energy."
      },
      {
        mistake: "Mixing solid hemisphere (3R/8) with hollow hemisphere (R/2).",
        correction: "Hollow spherical shell half has COM at R/2, whereas solid hemisphere is denser near base so COM is lower at 3R/8."
      },
    ],
  },
  {
    id: "note_phy_em_waves",
    chapter: "Electromagnetic Waves & Communication Systems",
    subject: "Physics",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Displacement Current, Maxwell Equations, EM Spectrum & Modulation",
    summary:
      "Concise high-yield revision on displacement current, transverse nature of EM waves, Poynting vector, radiation pressure, EM spectrum order, and AM/FM basics.",
    highYieldWeightage: "Medium",
    coreTheoryOverview: [
      "Time-varying electric flux creates Displacement Current I_d = ε₀ (dΦ_E / dt), preserving continuity inside charging capacitors.",
      "Electromagnetic waves are transverse, non-mechanical waves propagating along E × B with speed c = 1 / √(μ₀ ε₀) ≈ 3 × 10⁸ m/s.",
      "Electric and magnetic field amplitudes are in phase and linked by E₀ / B₀ = c, sharing average energy density equally (<u>_E = <u>_B).",
      "EM spectrum in increasing frequency (decreasing wavelength): Radio < Microwave < Infrared < Visible < UV < X-rays < Gamma rays.",
    ],
    sections: [
      {
        title: "1. Displacement Current & Wave Properties",
        points: [
          "Ampere-Maxwell Law: ∮ B · dl = μ₀ (I_c + ε₀ dΦ_E / dt).",
          "Inside charging capacitor plates, conduction current I_c = 0, while displacement current I_d = C (dV / dt) = I_c(wire).",
          "Speed in medium of refractive index n: v = c / √(μ_r ε_r) = c / n.",
          "Total average energy density u_avg = (1/2) ε₀ E₀² = B₀² / (2 μ₀); Intensity I = u_avg · c.",
          "Radiation pressure: P = I / c (complete absorption), P = 2 I / c (perfect reflection).",
        ],
        keyFormula: "I_d = ε₀ dΦ_E/dt | E₀ = c B₀ | I = 1/2 ε₀ E₀² c | P_absorb = I/c",
        keyMnemonic: "RMIVUXG (Real Men In Violet Uniforms X-ray Girls) = Radio -> Microwave -> IR -> Visible -> UV -> X-ray -> Gamma (increasing frequency!).",
      },
      {
        title: "2. Modulation & Bandwidth Formulas",
        points: [
          "Amplitude Modulation (AM): Modulation index μ = A_m / A_c = (A_max − A_min) / (A_max + A_min).",
          "AM Sidebands: f_USB = f_c + f_m, f_LSB = f_c − f_m; Bandwidth = 2 f_m.",
          "Total transmitted AM power: P_t = P_c (1 + μ² / 2).",
          "Line-of-sight range with transmitting & receiving antenna heights h_T, h_R: d_max = √(2 R h_T) + √(2 R h_R).",
        ],
        keyFormula: "μ = A_m/A_c | BW_AM = 2 f_m | d_LOS = √(2Rh_T) + √(2Rh_R)",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Magnetic Field Amplitude from Electric Field",
        problem: "The electric field amplitude of an EM wave in vacuum is E₀ = 120 N/C oscillating along y-axis while wave propagates along +x-axis. Find B₀ and its direction.",
        solutionSteps: [
          "Magnitude B₀ = E₀ / c = 120 / (3 × 10⁸) = 4 × 10⁻⁷ T = 400 nT.",
          "Propagation direction = E × B => (+i) = (+j) × (+k), so B is along +z-axis.",
        ],
        answer: "4 × 10⁻⁷ T along +z-axis",
      },
    ],
    keyFormulasTable: [
      { name: "Speed of EM Wave", formula: "c = 1 / √(μ₀ ε₀)", description: "3 × 10⁸ m/s in vacuum" },
      { name: "E-B Amplitude Link", formula: "E₀ / B₀ = c", description: "Fields oscillate in phase perpendicular to each other" },
      { name: "Displacement Current", formula: "I_d = ε₀ dΦ_E / dt", description: "Magnetic field source between capacitor plates" },
      { name: "AM Transmitted Power", formula: "P_t = P_c (1 + μ² / 2)", description: "Total power with modulation index μ" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Thinking electric and magnetic vectors differ by 90° in phase.",
        correction: "In a travelling EM wave, E and B are perpendicular in SPACE (90° geometry), but 0° in PHASE (reach maxima and zero simultaneously)."
      },
      {
        mistake: "Using P = I/c for a perfect mirror.",
        correction: "Perfect reflection doubles momentum transfer, so radiation pressure is 2I/c."
      },
    ],
  },

  // ================= CHEMISTRY (5 NEW COMPREHENSIVE CHAPTERS) =================
  {
    id: "note_chem_atomic_structure",
    chapter: "Structure of Atom & Quantum Mechanics",
    subject: "Chemistry",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Bohr Model, Hydrogen Spectrum, de Broglie, Heisenberg & Quantum Numbers",
    summary:
      "Complete physical chemistry notes covering Planck's quantum theory, Bohr radius/velocity/energy, spectral series (Lyman to Pfund), de Broglie wavelength, uncertainty principle, and quantum numbers.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Bohr's model applies strictly to one-electron species (H, He⁺, Li²⁺, Be³⁺) with angular momentum quantized as m v r = n h / (2π).",
      "Total energy E_n = −13.6 (Z² / n²) eV/atom; remember KE = −E_n and PE = 2 E_n (so |PE| = 2 KE).",
      "Every electron orbital state is uniquely specified by quantum numbers (n, l, m_l, m_s), with n − l − 1 radial nodes and l angular nodes.",
      "Aufbau filling follows (n + l) rule; half-filled (d⁵) and fully filled (d¹⁰) shells gain extra stability due to symmetry and exchange energy (Cr, Cu exceptions).",
    ],
    sections: [
      {
        title: "1. Bohr Model & Spectral Transitions",
        points: [
          "Radius of nth orbit: r_n = 0.529 × (n² / Z) Å.",
          "Velocity of electron in nth orbit: v_n = 2.18 × 10⁶ × (Z / n) m/s.",
          "Energy of nth orbit: E_n = −13.6 × (Z² / n²) eV = −1312 × (Z² / n²) kJ/mol.",
          "Rydberg spectral wavenumber: ν̄ = 1/λ = R_H Z² (1/n₁² − 1/n₂²), where R_H = 109,677 cm⁻¹ ≈ 1.097 × 10⁷ m⁻¹.",
          "Spectral regions: Lyman (n₁=1, UV), Balmer (n₁=2, Visible), Paschen (n₁=3, IR), Brackett (n₁=4, IR), Pfund (n₁=5, Far IR).",
          "Max spectral lines emitted when electron jumps from n₂ to n₁: Δn (Δn + 1) / 2, where Δn = n₂ − n₁.",
        ],
        keyFormula: "r_n = 0.529 n²/Z Å | E_n = −13.6 Z²/n² eV | Lines = Δn(Δn+1)/2",
      },
      {
        title: "2. Wave-Particle Duality & Quantum Numbers",
        points: [
          "de Broglie wavelength: λ = h / (m v) = h / √(2 m KE); for electron accelerated through V volts: λ ≈ 12.27 / √V Å.",
          "Circumference relation in Bohr orbit: 2 π r = n λ (number of de Broglie waves = principal quantum number n).",
          "Heisenberg Uncertainty Principle: Δx · Δp ≥ h / (4π) => Δx · Δv ≥ h / (4π m).",
          "Orbital angular momentum: L = √[l(l+1)] · (h / 2π) (independent of n!).",
          "Spin magnetic moment: μ = √[n(n+2)] BM, where n = number of unpaired electrons.",
          "Total nodes = n − 1; Radial (spherical) nodes = n − l − 1; Angular (nodal planes) = l.",
        ],
        keyFormula: "λ_e = 12.27/√V Å | Radial Nodes = n − l − 1 | μ = √[n(n+2)] BM",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Ionisation Energy of He⁺",
        problem: "Calculate the ionisation energy of He⁺ ion in its ground state (in eV).",
        solutionSteps: [
          "For ground state n = 1, Atomic number Z(He⁺) = 2.",
          "E₁ = −13.6 × (2² / 1²) = −54.4 eV.",
          "Ionisation energy = E_∞ − E₁ = 0 − (−54.4) = 54.4 eV.",
        ],
        answer: "54.4 eV",
      },
    ],
    keyFormulasTable: [
      { name: "Bohr Radius", formula: "r_n = 0.529 n² / Z Å", description: "Orbit radius for 1-electron atom/ion" },
      { name: "Bohr Energy", formula: "E_n = −13.6 Z² / n² eV", description: "Total energy (KE = +13.6 Z²/n²)" },
      { name: "Electron Wavelength", formula: "λ ≈ 12.27 / √V Å", description: "Accelerated across potential V" },
      { name: "Orbital Nodes", formula: "Radial = n−l−1, Angular = l", description: "Total nodes always equal n − 1" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Counting s-orbital angular momentum as 1 × h/(2π).",
        correction: "Since l = 0 for s-orbital, orbital angular momentum √[0(0+1)] h/(2π) is strictly ZERO."
      },
      {
        mistake: "Using Z = 1 for He⁺ or Li²⁺ in Rydberg equation.",
        correction: "Never forget multiplying by Z² (Z=2 for He⁺, Z=3 for Li²⁺)."
      },
    ],
  },
  {
    id: "note_chem_goc_isomerism",
    chapter: "General Organic Chemistry (GOC) & Isomerism",
    subject: "Chemistry",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Electronic Effects (I, R, H), Reactive Intermediates, Acid-Base & Isomerism",
    summary:
      "Essential organic chemistry foundation: Inductive, Resonance/Mesomeric, Hyperconjugation, Carbocation/Carbanion/Radical stability, Aromaticity (Hückel 4n+2), Acid/Base strength, and Geometrical & Optical Isomerism.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Permanent electronic effects operate in ground state molecules: Inductive (σ-bond displacement, distance-dependent), Resonance (π-delocalization), and Hyperconjugation (no-bond σ–π conjugation).",
      "Carbocation & Free Radical stability increases with +I and +H groups: 3° > 2° > 1° > CH₃; Carbanions reverse this: CH₃ > 1° > 2° > 3°.",
      "Hückel Aromaticity requires cyclic, planar, completely conjugated ring containing (4n + 2) π electrons (e.g., 2, 6, 10, 14).",
      "Geometrical isomerism needs restricted rotation (C=C or ring) with two distinct groups on each end; Optical isomerism needs molecular chirality (absence of Plane/Centre of Symmetry).",
    ],
    sections: [
      {
        title: "1. Electronic Effects & Reactive Intermediates",
        points: [
          "Inductive effect order (−I): −NF₃⁺ > −NR₃⁺ > −NO₂ > −CN > −COOH > −F > −Cl > −Br > −I > −OR > −OH.",
          "Hyperconjugation stability of alkenes & carbocations is directly proportional to number of α-hydrogens.",
          "Aromatic (4n+2 π, extra stable) vs Anti-aromatic (4n π, highly unstable, e.g., cyclobutadiene) vs Non-aromatic.",
          "Bredt's rule: Bridgehead double bonds and planar carbocations at small bicyclic bridgeheads are unstable.",
        ],
        keyFormula: "Carbocation stability: Resonance > 3° > 2° > 1° > CH₃⁺ | Aromatic = (4n+2) π e⁻",
      },
      {
        title: "2. Acidity, Basicity & Isomerism Rules",
        points: [
          "Acid strength ∝ Stability of conjugate base (A⁻) ∝ (−I, −M) ∝ 1 / pKa.",
          "Carboxylic acids (pKa ~ 4–5) > Phenols (pKa ~ 10) > Water (15.7) > Alcohols (16–18) > Terminal alkynes (25).",
          "Ortho effect in benzoic acids: Almost ALL ortho-substituted benzoic acids are stronger than benzoic acid itself.",
          "Basicity of aliphatic amines in aqueous medium: Et: 2° > 3° > 1° > NH₃; Me: 2° > 1° > 3° > NH₃.",
          "Maximum optical isomers for unsymmetrical molecule with n chiral centres = 2ⁿ; CIP priority gives E/Z and R/S descriptors.",
        ],
        keyFormula: "Aqueous Amine Basicity: (C₂H₅)₂NH > (C₂H₅)₃N > C₂H₅NH₂ | (CH₃)₂NH > CH₃NH₂ > (CH₃)₃N",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Counting α-Hydrogens for Alkene Stability",
        problem: "Compare stability among: (I) 2-methylbut-2-ene, (II) but-2-ene, and (III) propene.",
        solutionSteps: [
          "Count sp³ C–H bonds attached directly to sp² double-bond carbons (α-H).",
          "2-methylbut-2-ene [(CH₃)₂C=CHCH₃] has 9 α-H; but-2-ene has 6 α-H; propene has 3 α-H.",
          "Higher hyperconjugation (more α-H) yields lower heat of hydrogenation and higher stability: (I) > (II) > (III).",
        ],
        answer: "2-methylbut-2-ene > but-2-ene > propene",
      },
    ],
    keyFormulasTable: [
      { name: "Hückel Rule", formula: "π electrons = 4n + 2", description: "Condition for cyclic planar conjugated aromaticity" },
      { name: "Optical Isomers", formula: "Max = 2ⁿ (unsymmetrical)", description: "For n stereocentres without symmetry plane" },
      { name: "Acid Strength Order", formula: "RCOOH > ArOH > H₂O > ROH", description: "Driven by resonance stabilization of conjugate base" },
      { name: "Degree of Unsaturation", formula: "DU = C + 1 − (H + X − N)/2", description: "Sum of rings + π bonds in formula" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Ranking CH₃ > 1° > 2° > 3° basicity in gas phase.",
        correction: "In GAS PHASE (no solvation), basicity strictly follows +I order: 3° > 2° > 1° > NH₃."
      },
      {
        mistake: "Thinking every molecule with 2 chiral carbons has 4 optical isomers.",
        correction: "If the molecule has an internal plane/centre of symmetry (e.g., meso-tartaric acid), total stereoisomers reduce (e.g., 3 instead of 4)."
      },
    ],
  },
  {
    id: "note_chem_surface_metallurgy",
    chapter: "Surface Chemistry & Principles of Metallurgy",
    subject: "Chemistry",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Adsorption Isotherms, Colloids, Hardy-Schulze Rule & Metal Extraction",
    summary:
      "Covers physisorption vs chemisorption, Freundlich isotherm, lyophilic/lyophobic sols, Tyndall effect, Hardy-Schulze coagulation, ore concentration, Ellingham diagram, and refining.",
    highYieldWeightage: "Medium",
    coreTheoryOverview: [
      "Adsorption is always exothermic (ΔH < 0, ΔS < 0), spontaneous only when |ΔH| > T|ΔS|; physisorption decreases with temperature while chemisorption first increases then drops.",
      "Hardy-Schulze Rule states flocculating power of an ion increases strongly with its valency (e.g., Al³⁺ > Ba²⁺ > Na⁺ for negative As₂S₃ sol).",
      "Froth floatation separates sulphide ores via pine oil (frother) and ethyl xanthate (collector), with NaCN acting as depressant for ZnS vs PbS.",
      "Ellingham diagram (ΔG° vs T) proves a lower metal oxide line reduces an upper metal oxide; C/CO reduces Fe₂O₃ cleanly in the blast furnace.",
    ],
    sections: [
      {
        title: "1. Adsorption & Colloidal Systems",
        points: [
          "Freundlich adsorption isotherm: x / m = k P^(1/n) (0 ≤ 1/n ≤ 1); log(x/m) = log k + (1/n) log P.",
          "As₂S₃, metal sols (Au, Ag), clay are NEGATIVE sols; Fe(OH)₃, TiO₂, haemoglobin are POSITIVE sols.",
          "Peptization converts fresh precipitate into colloid using electrolyte; Gold number inversely measures protective power of lyophilic colloids (Gelatin is best, lowest Gold number!).",
          "CMC (Critical Micelle Concentration) for soap ≈ 10⁻⁴ to 10⁻³ mol/L above Kraft temperature T_k.",
        ],
        keyFormula: "x/m = k P^(1/n) | Protective power ∝ 1 / Gold Number",
      },
      {
        title: "2. Ore Processing, Ellingham & Refining",
        points: [
          "Calcination heats carbonate/hydrated ores in ABSENCE of air (CaCO₃ -> CaO + CO₂); Roasting heats sulphide ores in EXCESS air (2ZnS + 3O₂ -> 2ZnO + 2SO₂).",
          "Hall-Héroult process extracts Al using Al₂O₃ dissolved in molten cryolite (Na₃AlF₆) + fluorspar (CaF₂) at carbon electrodes.",
          "Mond's process refines Ni via volatile Ni(CO)₄; van Arkel method refines Zr/Ti via volatile tetraiodides.",
          "Zone refining yields ultra-pure semiconductors (Si, Ge, Ga) using higher solubility of impurities in melt.",
        ],
        keyFormula: "Ni + 4CO (330–350 K) -> Ni(CO)₄ -> Ni + 4CO (450–470 K)",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Coagulation Efficiency on Positive Ferric Hydroxide Sol",
        problem: "Arrange NaCl, K₂SO₄, and Na₃PO₄ in increasing order of coagulating efficiency for Fe(OH)₃ sol.",
        solutionSteps: [
          "Fe(OH)₃ is a positively charged sol, so negatively charged counter-ions cause coagulation.",
          "Anion charges: Cl⁻ (1−) < SO₄²⁻ (2−) < PO₄³⁻ (3−).",
          "By Hardy-Schulze Rule, higher valency anion requires smallest concentration and has greatest power.",
        ],
        answer: "NaCl < K₂SO₄ < Na₃PO₄",
      },
    ],
    keyFormulasTable: [
      { name: "Freundlich Isotherm", formula: "x/m = k P^(1/n)", description: "Adsorption extent vs equilibrium pressure" },
      { name: "Gold Number", formula: "Protective Power ∝ 1 / Gold No.", description: "mg of lyophilic colloid protecting 10 mL red gold sol" },
      { name: "MacArthur-Forrest", formula: "Ag/Au + CN⁻ + O₂ -> [M(CN)₂]⁻", description: "Cyanide leaching displaced with Zn" },
      { name: "Thermodynamics of Adsorption", formula: "ΔG = ΔH − TΔS < 0", description: "Both ΔH and ΔS are negative" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Thinking higher Gold number means better protective colloid.",
        correction: "Smaller Gold number means less colloid is needed to prevent coagulation—so Gelatin (0.005–0.01) is the strongest protector."
      },
      {
        mistake: "Confusing Calcination (oxygen-free) with Roasting (with O₂).",
        correction: "Remember C-C (Calcination = Carbonates without air); R-S-O (Roasting = Sulphides in Oxygen)."
      },
    ],
  },
  {
    id: "note_chem_df_block",
    chapter: "d & f Block Elements & Lanthanoid Contraction",
    subject: "Chemistry",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Transition Metals, Variable Oxidation States, KMnO₄, K₂Cr₂O₇ & Actinoids",
    summary:
      "Detailed NCERT + State Board coverage of 3d/4d/5d trends, magnetic moments, coloured ions, catalytic action, interstitial alloys, dichromate/permanganate redox reactions, and f-block contraction.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Zn, Cd, Hg have completely filled d¹⁰ configurations in both ground state and common oxidation states, so they are NOT true transition elements.",
      "Lanthanoid contraction (poor shielding by 4f electrons) makes 4d and 5d pairs (Zr/Hf, Nb/Ta) almost identical in atomic size and difficult to separate.",
      "Permanganate (MnO₄⁻, purple) acts as oxidizing agent with different electron gains: +5e⁻ in acidic (to Mn²⁺), +3e⁻ in neutral/faint alkaline (to MnO₂), +1e⁻ in strong base (to MnO₄²⁻).",
      "Cr₂O₇²⁻ (orange in acid) converts reversibly to CrO₄²⁻ (yellow in base) via pH change without oxidation state change (both Cr +6).",
    ],
    sections: [
      {
        title: "1. General Trends of Transition Elements",
        points: [
          "Highest oxidation state in 3d series: Mn shows +7 (Mn₂O₇); Overall highest in d-block: +8 (OsO₄, RuO₄).",
          "Exceptionally negative E°(Cu²⁺/Cu) = +0.34 V is POSITIVE because high atomization/ionization energies of Cu outweigh hydration enthalpy.",
          "Cr²⁺ is a strong reducing agent (d⁴ -> stable half-filled t₂g³ configuration), whereas Mn³⁺ is a strong oxidizing agent (d⁴ -> stable d⁵ Mn²⁺).",
          "Paramagnetic spin-only magnetic moment: μ = √[n(n+2)] BM (Mn²⁺ & Fe³⁺ have max 5 unpaired e⁻ => 5.92 BM).",
          "Interstitial compounds (TiC, Mn₄N, Fe₃H) retain metallic conductivity, become harder, and have higher melting points.",
        ],
        keyFormula: "μ = √[n(n+2)] BM | Cr₂O₇²⁻ (orange, H⁺) ⇌ 2 CrO₄²⁻ (yellow, OH⁻)",
      },
      {
        title: "2. KMnO₄, K₂Cr₂O₇ & f-Block Elements",
        points: [
          "In acidic solution: MnO₄⁻ + 8H⁺ + 5e⁻ -> Mn²⁺ + 4H₂O (Equivalent weight = M / 5). Oxidizes Fe²⁺->Fe³⁺, C₂O₄²⁻->CO₂, I⁻->I₂.",
          "In neutral/weakly alkaline medium: MnO₄⁻ + 2H₂O + 3e⁻ -> MnO₂ + 4OH⁻ (oxidizes I⁻ -> IO₃⁻!).",
          "Chromyl chloride test: Cr₂O₇²⁻ + 4Cl⁻ + 6H⁺ -> 2 CrO₂Cl₂ (red vapours) + 3H₂O.",
          "Common oxidation state of ALL lanthanoids is +3; Ce⁴⁺ (strong oxidant, f⁰) and Eu²⁺ (strong reductant, f⁷) exist due to empty/half-filled stability.",
          "Actinoids show wider oxidation states (+3 to +7) than lanthanoids because 5f, 6d, and 7s levels have comparable energies.",
        ],
        keyFormula: "MnO₄⁻ Eq.Wt (acid) = M/5 | Eq.Wt (neutral) = M/3 | Ce⁴⁺ = 4f⁰ | Eu²⁺ = 4f⁷",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Magnetic Moment Matching",
        problem: "Which pair of 3d ions both exhibit a spin-only magnetic moment of ~4.90 BM?",
        solutionSteps: [
          "μ = √[n(n+2)] = 4.90 BM corresponds to n = 4 unpaired electrons (√24 = 4.899).",
          "Cr²⁺ (3d⁴ -> 4 unpaired e⁻) and Fe²⁺ (3d⁶ -> 4 unpaired e⁻) both have n = 4.",
        ],
        answer: "Cr²⁺ and Fe²⁺",
      },
    ],
    keyFormulasTable: [
      { name: "Spin-Only Moment", formula: "μ = √[n(n+2)] BM", description: "n = unpaired d or f electrons" },
      { name: "Acidic Permanganate", formula: "MnO₄⁻ + 5e⁻ + 8H⁺ -> Mn²⁺", description: "Decolorizes purple KMnO₄" },
      { name: "Acidic Dichromate", formula: "Cr₂O₇²⁻ + 6e⁻ + 14H⁺ -> 2Cr³⁺", description: "Orange solution turns green" },
      { name: "Mischmetal Alloy", formula: "~95% Ln + 5% Fe", description: "Flints and pyrophoric alloys" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Saying colour of KMnO₄ or K₂Cr₂O₇ comes from d–d transitions.",
        correction: "Mn(+7) and Cr(+6) are d⁰ ions! Their intense colour comes from Ligand-to-Metal Charge Transfer (LMCT)."
      },
      {
        mistake: "Assuming MnO₄⁻ oxidizes I⁻ to I₂ in neutral/alkaline medium too.",
        correction: "In acidic medium I⁻ goes to I₂, whereas in neutral/alkaline medium I⁻ is oxidized to iodate (IO₃⁻)."
      },
    ],
  },
  {
    id: "note_chem_redox_hydrogen",
    chapter: "Redox Reactions, Hydrogen & Volumetric Analysis",
    subject: "Chemistry",
    exams: ["MHT_CET", "NEET", "JEE_MAIN"],
    title: "Oxidation Numbers, Disproportionation, H₂O₂ Volume Strength & Normality",
    summary:
      "Covers oxidation number rules (including peroxides CrO₅, H₂SO₅), balancing redox reactions, disproportionation, Hard vs Soft Water, H₂O₂ structure, and volumetric equivalence N₁V₁ = N₂V₂.",
    highYieldWeightage: "Medium",
    coreTheoryOverview: [
      "Oxidation is electron loss (increase in oxidation state); Reduction is electron gain (decrease in oxidation state).",
      "Peroxide exceptions: Oxygen is −1 in H₂O₂, Na₂O₂, CrO₅ (Cr is +6 with 4 peroxide O atoms), H₂SO₅ (S is +6), and H₂S₂O₈.",
      "Law of Chemical Equivalence guarantees at equivalence point: Gram Equivalents of Reductant = Gram Equivalents of Oxidant (N₁ V₁ = N₂ V₂).",
      "For hydrogen peroxide (H₂O₂): Volume Strength (V) = 11.2 × Molarity (M) = 5.6 × Normality (N).",
    ],
    sections: [
      {
        title: "1. Oxidation Number & Disproportionation",
        points: [
          "Disproportionation occurs when an element in an intermediate oxidation state simultaneously oxidizes and reduces (e.g., Cl₂ + 2OH⁻ -> Cl⁻ + ClO⁻ + H₂O).",
          "Elements in maximum or minimum oxidation state CANNOT disproportionate (e.g., F₂ never shows positive state; MnO₄⁻ cannot disproportionate).",
          "Equivalent mass = Molar Mass / n-factor. For disproportionation: 1 / n_total = 1 / n_ox + 1 / n_red.",
          "n-factor of K₂Cr₂O₇ in acidic medium = 6; FeC₂O₄ (ferrous oxalate) oxidized by MnO₄⁻ = 1 + 2 = 3!",
        ],
        keyFormula: "n_disprop = (n₁ × n₂)/(n₁ + n₂) | n(FeC₂O₄ -> Fe³⁺ + 2CO₂) = 3",
      },
      {
        title: "2. Hydrogen, Water Hardness & H₂O₂",
        points: [
          "Temporary hardness is due to Mg(HCO₃)₂ and Ca(HCO₃)₂ (removed by boiling or Clark's Ca(OH)₂ method).",
          "Permanent hardness is due to Ca/Mg chlorides & sulphates (removed by washing soda, Calgon Na₆P₆O₁₈, or ion-exchange zeolite).",
          "H₂O₂ has a non-planar 'open-book' structure (dihedral angle ~111.5° in gas, 90.2° in solid); acts as BOTH oxidizing & reducing agent.",
          "Volume strength conversion: '10 V H₂O₂' yields 10 L of O₂ at STP from 1 L solution => Molarity = 10 / 11.2 = 0.89 M; Normality = 10 / 5.6 = 1.79 N.",
        ],
        keyFormula: "Volume Strength = 11.2 × M = 5.6 × N | Percentage (w/v) = (17/56) × Vol. Strength",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Ferrous Oxalate Titration with KMnO₄",
        problem: "How many moles of KMnO₄ are required to completely oxidize 1 mole of FeC₂O₄ in acidic medium?",
        solutionSteps: [
          "Fe²⁺ -> Fe³⁺ releases 1 e⁻; C₂O₄²⁻ -> 2CO₂ releases 2 e⁻. Thus total n-factor of FeC₂O₄ = 3.",
          "In acidic medium, MnO₄⁻ gains 5 e⁻ -> Mn²⁺ (n-factor = 5).",
          "Equating equivalents: moles(KMnO₄) × 5 = 1 × 3 => moles = 3/5 = 0.6 mol.",
        ],
        answer: "0.6 moles",
      },
    ],
    keyFormulasTable: [
      { name: "H₂O₂ Volume Strength", formula: "V = 11.2 × M = 5.6 × N", description: "Relates STP O₂ volume to Molarity & Normality" },
      { name: "CrO₅ Structure", formula: "Cr = +6 (four −1 O, one −2 O)", description: "Butterfly peroxide structure" },
      { name: "Equivalence Law", formula: "n₁ M₁ V₁ = n₂ M₂ V₂", description: "Redox titration stoichiometry" },
      { name: "Syngas / Water Gas", formula: "CO + H₂", description: "Produced from coal/methane + steam at 1270 K" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Calculating Cr oxidation state in CrO₅ as +10.",
        correction: "Maximum oxidation state of Cr is +6; CrO₅ has two peroxide (–O–O–) linkages containing four oxygen atoms at −1."
      },
      {
        mistake: "Using n-factor = 2 for FeC₂O₄ instead of 3.",
        correction: "Both Fe²⁺ (+2 -> +3, 1e⁻) AND C₂O₄²⁻ (+3 -> +4 ×2, 2e⁻) get oxidized by KMnO₄, giving total n-factor = 3."
      },
    ],
  },
];
