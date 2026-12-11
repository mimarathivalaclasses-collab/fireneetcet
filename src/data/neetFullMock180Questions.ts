import { Question, GrandMockTestItem } from "../types";

export const NEET_180_RAW_BANK = [
  // Physics (45 Questions)
  {
    subject: "Physics" as const,
    topic: "Mechanics",
    q: "What is the acceleration of an object moving with uniform velocity?",
    o: ["Zero", "Constant non-zero", "Continuously increasing", "Infinite"] as [string, string, string, string],
    a: 0,
    exp: "When velocity is uniform, there is no change in velocity (dv/dt = 0), so acceleration is zero."
  },
  {
    subject: "Physics" as const,
    topic: "Laws of Motion",
    q: "According to Newton's Third Law of Motion, action and reaction forces are:",
    o: ["Equal and in the same direction", "Equal in magnitude and opposite in direction", "Unequal and opposite", "Zero"] as [string, string, string, string],
    a: 1,
    exp: "By Newton's third law, for every action there is an equal and opposite reaction acting on two different bodies (F₁₂ = -F₂₁)."
  },
  {
    subject: "Physics" as const,
    topic: "Work Energy Power",
    q: "According to the Work-Energy Theorem, the net work done on a body equals the change in its:",
    o: ["Potential energy", "Kinetic energy", "Momentum", "Force"] as [string, string, string, string],
    a: 1,
    exp: "According to the Work-Energy Theorem, W_total = ΔK = K_f - K_i."
  },
  {
    subject: "Physics" as const,
    topic: "Circular Motion",
    q: "In uniform circular motion, in which direction does the centripetal force act?",
    o: ["Along the direction of motion", "Towards the centre", "Away from the centre", "Along the tangent"] as [string, string, string, string],
    a: 1,
    exp: "Centripetal force always acts radially inward toward the centre of the circular path."
  },
  {
    subject: "Physics" as const,
    topic: "Projectile Motion",
    q: "In projectile motion, what is the total duration for which the projectile remains in the air called?",
    o: ["Maximum height time", "Horizontal range", "Time of flight", "Time period"] as [string, string, string, string],
    a: 2,
    exp: "The total time spent by a projectile in the air from launch to landing is called the Time of Flight (T = 2u sinθ / g)."
  },
  {
    subject: "Physics" as const,
    topic: "Momentum",
    q: "In an isolated (closed) system with no external forces, the total linear momentum:",
    o: ["Increases", "Decreases", "Remains constant", "Becomes zero"] as [string, string, string, string],
    a: 2,
    exp: "By the law of conservation of linear momentum, if net external force is zero, total linear momentum remains conserved."
  },
  {
    subject: "Physics" as const,
    topic: "Oscillations",
    q: "The time period of a simple pendulum does NOT depend upon:",
    o: ["Length of the pendulum", "Acceleration due to gravity", "Mass of the pendulum bob", "Effective length"] as [string, string, string, string],
    a: 2,
    exp: "From T = 2π√(L/g), the time period of a simple pendulum is independent of the mass of the bob."
  },
  {
    subject: "Physics" as const,
    topic: "Elasticity",
    q: "Young's Modulus of elasticity is defined as the ratio of:",
    o: ["Longitudinal stress to longitudinal strain", "Force to area", "Strain to stress", "Mass to volume"] as [string, string, string, string],
    a: 0,
    exp: "Young's Modulus Y = Longitudinal Stress / Longitudinal Strain within the elastic limit."
  },
  {
    subject: "Physics" as const,
    topic: "Fluids",
    q: "According to Bernoulli's principle, when the speed of an incompressible streamlined fluid increases, its pressure:",
    o: ["Increases", "Decreases", "Remains constant", "First increases then decreases"] as [string, string, string, string],
    a: 1,
    exp: "From Bernoulli's equation (P + 1/2ρv² + ρgh = constant), an increase in fluid speed leads to a decrease in static pressure."
  },
  {
    subject: "Physics" as const,
    topic: "Thermodynamics",
    q: "In the first law of thermodynamics ΔQ = ΔU + ΔW, what does ΔU represent?",
    o: ["Heat supplied", "Change in internal energy", "Work done", "Entropy"] as [string, string, string, string],
    a: 1,
    exp: "ΔU represents the change in internal energy of the thermodynamic system."
  },
  {
    subject: "Physics" as const,
    topic: "Kinetic Theory",
    q: "Which of the following is the correct Ideal Gas Equation?",
    o: ["PV = nRT", "PV = nR/T", "P/V = nRT", "PVT = nR"] as [string, string, string, string],
    a: 0,
    exp: "The ideal gas law is PV = nRT, where P is pressure, V is volume, T is absolute temperature, and n is the number of moles."
  },
  {
    subject: "Physics" as const,
    topic: "Thermodynamics",
    q: "The efficiency of a reversible Carnot engine depends on:",
    o: ["Only the source temperature", "Only the sink temperature", "Both source and sink temperatures", "Size of the engine"] as [string, string, string, string],
    a: 2,
    exp: "Carnot efficiency η = 1 - (T₂ / T₁) depends strictly on the absolute temperatures of both the hot source (T₁) and cold sink (T₂)."
  },
  {
    subject: "Physics" as const,
    topic: "SHM",
    q: "In Simple Harmonic Motion (SHM), the restoring force is directly proportional to:",
    o: ["Velocity", "Displacement", "Square of acceleration", "Mass"] as [string, string, string, string],
    a: 1,
    exp: "In SHM, F = -kx, meaning restoring force is proportional to displacement x from the mean position and directed opposite to it."
  },
  {
    subject: "Physics" as const,
    topic: "Waves",
    q: "What is the correct relation between wave speed (v), frequency (f), and wavelength (λ)?",
    o: ["v = f + λ", "v = f/λ", "v = fλ", "v = f²λ"] as [string, string, string, string],
    a: 2,
    exp: "The fundamental wave equation is v = f × λ."
  },
  {
    subject: "Physics" as const,
    topic: "Doppler Effect",
    q: "According to the Doppler effect, when a sound source moves towards a stationary observer, the apparent frequency heard:",
    o: ["Decreases", "Increases", "Remains unchanged", "Becomes zero"] as [string, string, string, string],
    a: 1,
    exp: "When a sound source approaches an observer, wavefronts are compressed, so the apparent frequency increases."
  },
  {
    subject: "Physics" as const,
    topic: "Electrostatics",
    q: "According to Coulomb's law, the electrostatic force between two point charges is inversely proportional to:",
    o: ["Distance between charges", "Square of the distance between charges", "Product of charges", "Sum of charges"] as [string, string, string, string],
    a: 1,
    exp: "Coulomb's law gives F = k(q₁q₂)/r², so force is inversely proportional to r²."
  },
  {
    subject: "Physics" as const,
    topic: "Electric Field",
    q: "How does the electric field intensity due to a point charge change as distance from the charge increases?",
    o: ["Increases", "Decreases", "Remains constant", "First increases"] as [string, string, string, string],
    a: 1,
    exp: "Since E = kq/r², electric field strength decreases inversely with the square of distance."
  },
  {
    subject: "Physics" as const,
    topic: "Capacitance",
    q: "The capacitance of a parallel plate capacitor is directly proportional to:",
    o: ["Distance between plates", "Area of each plate", "Applied voltage", "Electric current"] as [string, string, string, string],
    a: 1,
    exp: "C = ε₀A/d, so capacitance is directly proportional to the overlapping area A of the plates."
  },
  {
    subject: "Physics" as const,
    topic: "Current Electricity",
    q: "According to Kirchhoff's Voltage Law (KVL), the algebraic sum of all potential differences around any closed loop is:",
    o: ["Zero", "Infinite", "Constant non-zero", "Equal to current"] as [string, string, string, string],
    a: 0,
    exp: "Kirchhoff's Voltage Law states that around any closed circuit loop, ΣV = 0."
  },
  {
    subject: "Physics" as const,
    topic: "Current Electricity",
    q: "When two resistors are connected in series, the total equivalent resistance equals the:",
    o: ["Sum of individual resistances", "Reciprocal sum", "Product", "Quotient"] as [string, string, string, string],
    a: 0,
    exp: "In a series combination, equivalent resistance is R_s = R₁ + R₂."
  },
  {
    subject: "Physics" as const,
    topic: "Magnetism",
    q: "What is the force acting on a charged particle moving in electric and magnetic fields called?",
    o: ["Gravitational force", "Lorentz force", "Frictional force", "Restoring force"] as [string, string, string, string],
    a: 1,
    exp: "F = q(E + v × B) is known as the Lorentz force."
  },
  {
    subject: "Physics" as const,
    topic: "EMI",
    q: "According to Faraday's law of electromagnetic induction, the magnitude of induced EMF depends on:",
    o: ["Rate of change of magnetic flux", "Magnetic field alone", "Area alone", "Electrical resistance"] as [string, string, string, string],
    a: 0,
    exp: "By Faraday's law, e = -dΦ/dt, so induced EMF is proportional to the rate of change of magnetic flux."
  },
  {
    subject: "Physics" as const,
    topic: "EMI",
    q: "According to Lenz's law, the direction of induced current is always such that it opposes:",
    o: ["The cause producing it", "Gravity", "Temperature", "Pressure"] as [string, string, string, string],
    a: 0,
    exp: "Lenz's law follows conservation of energy: induced current opposes the change in magnetic flux that produces it."
  },
  {
    subject: "Physics" as const,
    topic: "AC Circuits",
    q: "In an alternating current (AC) circuit, the direction of current:",
    o: ["Remains fixed in one direction", "Reverses periodically at regular intervals", "Is always zero", "Is always positive"] as [string, string, string, string],
    a: 1,
    exp: "An alternating current varies sinusoidally and reverses direction periodically every half cycle."
  },
  {
    subject: "Physics" as const,
    topic: "Transformers",
    q: "A step-up or step-down transformer operates on the principle of:",
    o: ["Electrostatic induction", "Mutual electromagnetic induction", "Thermal conduction", "Magnetic reluctance"] as [string, string, string, string],
    a: 1,
    exp: "A transformer works on the principle of mutual electromagnetic induction between primary and secondary coils."
  },
  {
    subject: "Physics" as const,
    topic: "Ray Optics",
    q: "Which of the following correctly expresses Snell's law of refraction?",
    o: ["n₁ sinθ₁ = n₂ sinθ₂", "n₁/sinθ₁ = n₂ sinθ₂", "n₁ cosθ₁ = n₂ cosθ₂", "n₁ sinθ₁ + n₂ sinθ₂ = 0"] as [string, string, string, string],
    a: 0,
    exp: "Snell's Law of refraction states n₁ sinθ₁ = n₂ sinθ₂."
  },
  {
    subject: "Physics" as const,
    topic: "TIR",
    q: "For Total Internal Reflection (TIR) to occur when light travels from a denser to a rarer medium, the angle of incidence must exceed the:",
    o: ["Critical angle", "0 degrees", "90 degrees", "Angle of reflection"] as [string, string, string, string],
    a: 0,
    exp: "Total Internal Reflection occurs when light travels from denser to rarer medium with incidence angle i > critical angle θ_c."
  },
  {
    subject: "Physics" as const,
    topic: "Lenses",
    q: "When an object is placed between the optical centre and focus of a convex lens, the image formed is:",
    o: ["Real and inverted", "Virtual and erect", "Real and erect", "Virtual and inverted"] as [string, string, string, string],
    a: 1,
    exp: "A convex lens used as a simple magnifier (object within focal length) forms a magnified, virtual, and erect image."
  },
  {
    subject: "Physics" as const,
    topic: "Wave Optics",
    q: "The alternate bright and dark fringes observed in Young's Double Slit Experiment are caused by:",
    o: ["Reflection", "Diffraction only", "Interference", "Polarization"] as [string, string, string, string],
    a: 2,
    exp: "Young's Double Slit Experiment demonstrates constructive and destructive interference of coherent light waves."
  },
  {
    subject: "Physics" as const,
    topic: "Diffraction",
    q: "A diffraction grating primarily resolves wavelengths of light using:",
    o: ["Diffraction and interference of light", "Reflection only", "Refraction only", "Magnetism"] as [string, string, string, string],
    a: 0,
    exp: "A diffraction grating splits light into spectra through multi-slit diffraction and interference."
  },
  {
    subject: "Physics" as const,
    topic: "Photoelectric Effect",
    q: "The minimum energy required to eject an electron from a metal surface is known as:",
    o: ["Binding energy", "Work function", "Kinetic energy", "Potential energy"] as [string, string, string, string],
    a: 1,
    exp: "The threshold minimum energy required for photoemission from a metal surface is its work function (Φ₀ = hν₀)."
  },
  {
    subject: "Physics" as const,
    topic: "Atomic Physics",
    q: "According to Bohr's atomic model, the energy of an electron in a hydrogen atom is:",
    o: ["Continuous", "Quantized", "Zero", "Infinite"] as [string, string, string, string],
    a: 1,
    exp: "In Bohr's model, electrons occupy discrete stationary orbits with quantized energies E_n = -13.6/n² eV."
  },
  {
    subject: "Physics" as const,
    topic: "Dual Nature",
    q: "According to de Broglie's hypothesis, the wavelength of a matter wave is inversely proportional to its:",
    o: ["Energy", "Momentum", "Mass only", "Speed only"] as [string, string, string, string],
    a: 1,
    exp: "From λ = h/p = h/(mv), de Broglie wavelength is inversely proportional to linear momentum p."
  },
  {
    subject: "Physics" as const,
    topic: "Nuclear Physics",
    q: "Higher the binding energy per nucleon of an atomic nucleus, the nucleus is:",
    o: ["More unstable", "More stable", "More radioactive", "Irregular"] as [string, string, string, string],
    a: 1,
    exp: "Greater binding energy per nucleon indicates stronger nuclear binding and greater nuclear stability."
  },
  {
    subject: "Physics" as const,
    topic: "Radioactivity",
    q: "In radioactive decay, what does the half-life (T₁/₂) denote?",
    o: ["Time for entire sample to decay", "Time for half the radioactive nuclei in a sample to decay", "Time for one nucleus to decay", "Constant universal duration"] as [string, string, string, string],
    a: 1,
    exp: "Half-life T₁/₂ = 0.693/λ is the time required for half of the undecayed nuclei in a radioactive sample to disintegrate."
  },
  {
    subject: "Physics" as const,
    topic: "Semiconductors",
    q: "When a p-n junction diode is forward biased, what happens to the current flow?",
    o: ["No current flows", "Current flows easily as depletion width narrows", "Resistance becomes infinite", "Diode breaks down immediately"] as [string, string, string, string],
    a: 1,
    exp: "In forward bias, the potential barrier and depletion width decrease, allowing majority carriers to cross and conduct easily."
  },
  {
    subject: "Physics" as const,
    topic: "Transistors",
    q: "A bipolar junction transistor (BJT) is primarily used as a:",
    o: ["Light generator only", "Signal amplifier and electronic switch", "Heat generator only", "Permanent magnet"] as [string, string, string, string],
    a: 1,
    exp: "Transistors are fundamental building blocks used primarily for current/voltage amplification and digital switching."
  },
  {
    subject: "Physics" as const,
    topic: "Digital Electronics",
    q: "In digital electronics, when is the output of a two-input AND gate equal to 1 (HIGH)?",
    o: ["When either input is 1", "Only when both inputs are 1", "When both inputs are 0", "Always"] as [string, string, string, string],
    a: 1,
    exp: "An AND gate computes Y = A · B, which outputs 1 only when all inputs are 1."
  },
  {
    subject: "Physics" as const,
    topic: "Gravitation",
    q: "According to Kepler's Third Law of planetary motion, T² is directly proportional to:",
    o: ["r", "r²", "r³", "1/r"] as [string, string, string, string],
    a: 2,
    exp: "Kepler's law of periods states T² ∝ r³, where r is the semi-major axis of the elliptical orbit."
  },
  {
    subject: "Physics" as const,
    topic: "Escape Velocity",
    q: "If a body is projected vertically upward from Earth with the escape velocity, it will:",
    o: ["Fall back to Earth", "Enter a circular low-Earth orbit", "Escape Earth's gravitational field completely", "Remain stationary in space"] as [string, string, string, string],
    a: 2,
    exp: "At escape velocity v_e = √(2gR) ≈ 11.2 km/s, total mechanical energy is zero and the object escapes Earth's gravity permanently."
  },
  {
    subject: "Physics" as const,
    topic: "Gravitation",
    q: "As altitude above the Earth's surface increases, gravitational potential energy U = -GMm/r:",
    o: ["Becomes more negative", "Increases (becomes less negative)", "Remains constant", "Becomes zero immediately"] as [string, string, string, string],
    a: 1,
    exp: "Because U = -GMm/r is negative, increasing r reduces the negative magnitude, meaning potential energy increases toward zero."
  },
  {
    subject: "Physics" as const,
    topic: "Rotational Dynamics",
    q: "What is the moment of inertia of a thin circular ring of mass M and radius R about its central perpendicular axis?",
    o: ["MR²", "MR²/2", "2MR²/5", "MR²/4"] as [string, string, string, string],
    a: 0,
    exp: "Every mass element of a thin ring lies at distance R from the central transverse axis, giving I = MR²."
  },
  {
    subject: "Physics" as const,
    topic: "Angular Momentum",
    q: "If the net external torque acting on a rotating system is zero, its angular momentum:",
    o: ["Increases", "Decreases", "Remains conserved (constant)", "Becomes zero"] as [string, string, string, string],
    a: 2,
    exp: "Since τ_ext = dL/dt, when τ_ext = 0, angular momentum L = Iω remains conserved."
  },
  {
    subject: "Physics" as const,
    topic: "Surface Tension",
    q: "Due to surface tension, the free surface of a liquid at rest behaves like a:",
    o: ["Stretched elastic membrane", "Compressible gas", "Rigid crystalline solid", "Magnetic pole"] as [string, string, string, string],
    a: 0,
    exp: "Cohesive forces pull surface molecules inward, minimizing surface area and making the surface act like a stretched membrane."
  },
  {
    subject: "Physics" as const,
    topic: "EM Waves",
    q: "Which electromagnetic waves have the longest wavelength in the electromagnetic spectrum?",
    o: ["Gamma rays", "X-rays", "Radio waves", "Ultraviolet rays"] as [string, string, string, string],
    a: 2,
    exp: "Radio waves occupy the lowest-frequency, longest-wavelength end of the electromagnetic spectrum."
  },

  // Chemistry (45 Questions)
  {
    subject: "Chemistry" as const,
    topic: "Atomic Structure",
    q: "According to the 2n² rule, what is the maximum number of electrons that can occupy the second shell (n = 2)?",
    o: ["2", "8", "18", "32"] as [string, string, string, string],
    a: 1,
    exp: "For the second shell n = 2, maximum electron capacity = 2n² = 2 × 2² = 8 electrons."
  },
  {
    subject: "Chemistry" as const,
    topic: "Quantum Numbers",
    q: "Which quantum number determines the main energy level (shell) of an electron in an atom?",
    o: ["Azimuthal quantum number", "Principal quantum number", "Magnetic quantum number", "Spin quantum number"] as [string, string, string, string],
    a: 1,
    exp: "The principal quantum number (n) specifies the principal shell and primary energy level."
  },
  {
    subject: "Chemistry" as const,
    topic: "Periodic Properties",
    q: "Moving from left to right across a period in the periodic table, electronegativity generally:",
    o: ["Increases", "Decreases", "Remains constant", "Varies randomly"] as [string, string, string, string],
    a: 0,
    exp: "Due to rising effective nuclear charge and decreasing atomic radius across a period, electronegativity increases from left to right."
  },
  {
    subject: "Chemistry" as const,
    topic: "Chemical Bonding",
    q: "According to VSEPR theory, what is the molecular geometry of methane (CH₄)?",
    o: ["Linear", "Trigonal planar", "Tetrahedral", "Octahedral"] as [string, string, string, string],
    a: 2,
    exp: "CH₄ has sp³ hybridization with 4 bond pairs and 0 lone pairs, giving a regular tetrahedral geometry (bond angle 109.5°)."
  },
  {
    subject: "Chemistry" as const,
    topic: "Hybridization",
    q: "What is the hybridization of each carbon atom in ethyne (C₂H₂)?",
    o: ["sp", "sp²", "sp³", "sp³d"] as [string, string, string, string],
    a: 0,
    exp: "In ethyne (H-C≡C-H), each carbon forms two sigma bonds and two pi bonds, corresponding to sp hybridization."
  },
  {
    subject: "Chemistry" as const,
    topic: "Redox Reactions",
    q: "What is the oxidation number of an element in its free (uncombined) state?",
    o: ["+1", "-1", "Zero", "+2"] as [string, string, string, string],
    a: 2,
    exp: "Every element in its free or uncombined elementary state (e.g. O₂, Na, S₈) has an oxidation number of zero."
  },
  {
    subject: "Chemistry" as const,
    topic: "Redox Reactions",
    q: "During a redox reaction, an oxidizing agent itself undergoes:",
    o: ["Oxidation", "Reduction", "No change", "Vaporization"] as [string, string, string, string],
    a: 1,
    exp: "An oxidizing agent oxidizes another species by accepting electrons and therefore gets reduced itself."
  },
  {
    subject: "Chemistry" as const,
    topic: "Mole Concept",
    q: "How many elementary particles are present in 1 mole of any substance?",
    o: ["6.022 × 10²²", "6.022 × 10²³", "3.011 × 10²³", "1.66 × 10²⁴"] as [string, string, string, string],
    a: 1,
    exp: "One mole contains Avogadro's number N_A = 6.022 × 10²³ entities."
  },
  {
    subject: "Chemistry" as const,
    topic: "Stoichiometry",
    q: "In a chemical reaction, the reactant that is completely consumed first and limits product formation is called the:",
    o: ["Catalyst", "Limiting reagent", "Excess reagent", "Solvent"] as [string, string, string, string],
    a: 1,
    exp: "The limiting reagent runs out first and dictates the maximum theoretical yield of the products."
  },
  {
    subject: "Chemistry" as const,
    topic: "Gaseous State",
    q: "According to Boyle's law at constant temperature, the product of pressure and volume (P × V) for a fixed mass of ideal gas is:",
    o: ["Constant", "Increasing", "Decreasing", "Zero"] as [string, string, string, string],
    a: 0,
    exp: "Boyle's law states P ∝ 1/V at constant T and n, so PV = constant."
  },
  {
    subject: "Chemistry" as const,
    topic: "Thermodynamics",
    q: "For an exothermic reaction, what is the sign of enthalpy change (ΔH)?",
    o: ["Positive (+)", "Negative (−)", "Zero", "Indeterminate"] as [string, string, string, string],
    a: 1,
    exp: "Exothermic reactions release heat to the surroundings, so system enthalpy decreases (ΔH < 0)."
  },
  {
    subject: "Chemistry" as const,
    topic: "Thermodynamics",
    q: "According to the Second Law of Thermodynamics, the entropy of the universe during a spontaneous process:",
    o: ["Decreases", "Increases (or stays constant at equilibrium)", "Becomes zero", "Oscillates"] as [string, string, string, string],
    a: 1,
    exp: "For any spontaneous process, total entropy of the universe always increases (ΔS_universe > 0)."
  },
  {
    subject: "Chemistry" as const,
    topic: "Chemical Equilibrium",
    q: "According to Le Chatelier's principle, increasing pressure on a gaseous equilibrium shifts the reaction toward the side with:",
    o: ["Fewer moles of gas", "More moles of gas", "No change ever", "Reaction stops completely"] as [string, string, string, string],
    a: 0,
    exp: "Increasing pressure drives equilibrium in the direction that lowers gas volume, i.e., fewer gaseous moles."
  },
  {
    subject: "Chemistry" as const,
    topic: "Equilibrium",
    q: "The equilibrium constant K_c of a given chemical reaction depends solely on:",
    o: ["Temperature", "Pressure", "Initial concentration", "Catalyst"] as [string, string, string, string],
    a: 0,
    exp: "For a fixed balanced reaction, equilibrium constant K_c varies only with temperature."
  },
  {
    subject: "Chemistry" as const,
    topic: "Ionic Equilibrium",
    q: "According to the Brønsted-Lowry concept, an acid is defined as a:",
    o: ["Proton donor", "Proton acceptor", "Electron pair donor", "Electron pair acceptor"] as [string, string, string, string],
    a: 0,
    exp: "A Brønsted-Lowry acid is a substance capable of donating a proton (H⁺)."
  },
  {
    subject: "Chemistry" as const,
    topic: "Buffers",
    q: "What is the primary purpose of a buffer solution?",
    o: ["To cause large pH shifts", "To resist changes in pH upon adding small amounts of acid or base", "To change indicator colour", "To raise boiling point"] as [string, string, string, string],
    a: 1,
    exp: "A buffer solution maintains a nearly constant pH when small quantities of strong acid or base are added."
  },
  {
    subject: "Chemistry" as const,
    topic: "Electrochemistry",
    q: "Which group of elements sits at the top of the electrochemical series with the most negative standard reduction potential?",
    o: ["Gold", "Copper", "Alkali metals such as Lithium/Potassium", "Silver"] as [string, string, string, string],
    a: 2,
    exp: "Lithium has the most negative standard reduction potential (E° = -3.05 V), making it the strongest reducing agent in aqueous solution."
  },
  {
    subject: "Chemistry" as const,
    topic: "Electrochemistry",
    q: "The Nernst equation relates electrode/cell potential directly to:",
    o: ["Standard potential and ion concentrations", "Temperature alone", "Pressure alone", "Atomic mass alone"] as [string, string, string, string],
    a: 0,
    exp: "Nernst equation E_cell = E°_cell - (0.0591/n) log Q connects EMF with temperature and reactant/product concentrations."
  },
  {
    subject: "Chemistry" as const,
    topic: "Chemical Kinetics",
    q: "The rate law expression for a chemical reaction must be determined:",
    o: ["Theoretically from balanced coefficients", "Experimentally", "Directly from stoichiometry", "From temperature alone"] as [string, string, string, string],
    a: 1,
    exp: "Order of reaction and rate law exponents can only be determined experimentally, not from overall stoichiometry."
  },
  {
    subject: "Chemistry" as const,
    topic: "Chemical Kinetics",
    q: "How does a positive catalyst increase the rate of a chemical reaction?",
    o: ["By raising activation energy", "By lowering activation energy via an alternate pathway", "By changing enthalpy ΔH", "By stopping reverse reaction"] as [string, string, string, string],
    a: 1,
    exp: "A catalyst provides an alternative reaction pathway with a lower activation energy barrier."
  },
  {
    subject: "Chemistry" as const,
    topic: "Solid State",
    q: "Which property is characteristic of crystalline solids?",
    o: ["Irregular particle arrangement", "Long-range ordered geometric lattice and sharp melting point", "No definite melting point", "Isotropy in all directions"] as [string, string, string, string],
    a: 1,
    exp: "Crystalline solids possess long-range periodic order, anisotropic physical properties, and a sharp melting point."
  },
  {
    subject: "Chemistry" as const,
    topic: "Solutions",
    q: "Osmotic pressure (π = CRT) is classified as which type of property?",
    o: ["Colligative property", "Constitutive physical property only", "Chemical reactivity", "Additive atomic property"] as [string, string, string, string],
    a: 0,
    exp: "Osmotic pressure depends only on the number concentration of solute particles, making it a colligative property."
  },
  {
    subject: "Chemistry" as const,
    topic: "Surface Chemistry",
    q: "The accumulation of gas or solute molecules at the surface of a solid or liquid rather than in the bulk is called:",
    o: ["Absorption", "Adsorption", "Evaporation", "Condensation"] as [string, string, string, string],
    a: 1,
    exp: "Adsorption is a surface phenomenon involving higher molecular concentration at the phase boundary."
  },
  {
    subject: "Chemistry" as const,
    topic: "s-Block Elements",
    q: "Going from bottom to top up Group 1 (alkali metals), chemical reactivity:",
    o: ["Increases", "Decreases", "Remains constant", "First increases then decreases"] as [string, string, string, string],
    a: 1,
    exp: "Because ionization enthalpy increases going up the group, reactivity decreases from Cs down/up toward Li (reactivity increases down the group)."
  },
  {
    subject: "Chemistry" as const,
    topic: "p-Block Elements",
    q: "The outermost valence electron shell configuration of noble gases (except He) is:",
    o: ["Incomplete", "Completely filled octet (ns² np⁶)", "Empty", "Half-filled"] as [string, string, string, string],
    a: 1,
    exp: "Noble gases have completely filled valence shells (ns² np⁶), granting extreme chemical stability."
  },
  {
    subject: "Chemistry" as const,
    topic: "d-Block Elements",
    q: "Which property is a hallmark characteristic of d-block transition metals?",
    o: ["Single fixed oxidation state", "Variable oxidation states", "Always colourless compounds", "Purely non-metallic character"] as [string, string, string, string],
    a: 1,
    exp: "Because (n-1)d and ns orbitals have comparable energies, transition metals exhibit variable oxidation states."
  },
  {
    subject: "Chemistry" as const,
    topic: "Coordination Compounds",
    q: "In a coordination complex, the ion or neutral molecule donating a lone pair to the central metal atom is called a:",
    o: ["Catalyst", "Ligand", "Solvent", "Reducing agent"] as [string, string, string, string],
    a: 1,
    exp: "A ligand coordinates to the central metal atom/ion by donating electron pairs."
  },
  {
    subject: "Chemistry" as const,
    topic: "Organic Chemistry",
    q: "What is the general molecular formula of acyclic saturated alkanes?",
    o: ["CₙH₂ₙ", "CₙH₂ₙ₊₂", "CₙH₂ₙ₋₂", "CₙHₙ"] as [string, string, string, string],
    a: 1,
    exp: "Open-chain saturated hydrocarbons (alkanes) follow the general formula CₙH₂ₙ₊₂."
  },
  {
    subject: "Chemistry" as const,
    topic: "IUPAC Nomenclature",
    q: "Which suffix is used in the IUPAC nomenclature of carboxylic esters?",
    o: ["-ol", "-oate", "-al", "-amine"] as [string, string, string, string],
    a: 1,
    exp: "Esters are named as alkyl alkanoates using the suffix '-oate'."
  },
  {
    subject: "Chemistry" as const,
    topic: "Isomerism",
    q: "What distinguishes structural isomerism from stereoisomerism?",
    o: ["Both are identical", "Structural isomers differ in atom connectivity; stereoisomers differ in 3D spatial arrangement", "Stereoisomers have different molecular formulas", "Both have different molecular weights"] as [string, string, string, string],
    a: 1,
    exp: "Structural isomers have different bond connectivity, whereas stereoisomers share identical connectivity but differ in 3D spatial orientation."
  },
  {
    subject: "Chemistry" as const,
    topic: "Reaction Mechanism",
    q: "Which reactive intermediate is formed in the rate-determining step of an SN1 nucleophilic substitution?",
    o: ["Carbocation", "Carbanion", "Free radical", "Carbene"] as [string, string, string, string],
    a: 0,
    exp: "SN1 proceeds via two steps with a planar carbocation intermediate formed during slow C-X bond heterolysis."
  },
  {
    subject: "Chemistry" as const,
    topic: "Phenols",
    q: "Why is phenol more acidic than aliphatic alcohols?",
    o: ["Higher molar mass", "Phenoxide ion is resonance-stabilized over the aromatic ring", "Absence of oxygen", "Insolubility in water"] as [string, string, string, string],
    a: 1,
    exp: "Delocalization of negative charge on the phenoxide conjugate base stabilizes it relative to alkoxide ions."
  },
  {
    subject: "Chemistry" as const,
    topic: "Aldehydes and Ketones",
    q: "Which classical chemical test distinguishes aldehydes from aliphatic ketones?",
    o: ["Tollens' silver mirror test", "Litmus paper test", "Flame test", "Iodine starch test"] as [string, string, string, string],
    a: 0,
    exp: "Aldehydes reduce ammoniacal silver nitrate (Tollens' reagent) to a bright silver mirror; ordinary ketones do not."
  },
  {
    subject: "Chemistry" as const,
    topic: "Carboxylic Acids",
    q: "An aqueous solution of a carboxylic acid (R-COOH) turns blue litmus red because the solution is:",
    o: ["Acidic", "Basic", "Neutral", "Unstable"] as [string, string, string, string],
    a: 0,
    exp: "Carboxylic acids ionize partially in water to furnish H₃O⁺ ions, yielding an acidic aqueous solution."
  },
  {
    subject: "Chemistry" as const,
    topic: "Amines",
    q: "Amines exhibit Lewis basicity primarily due to:",
    o: ["Presence of a lone pair of electrons on nitrogen", "Alkyl carbon chain", "Attached hydrogen atoms", "Absence of oxygen"] as [string, string, string, string],
    a: 0,
    exp: "The unshared lone pair on trivalent nitrogen can be donated to acids/protons, imparting basic character."
  },
  {
    subject: "Chemistry" as const,
    topic: "Biomolecules",
    q: "Starch is classified chemically as a:",
    o: ["Monosaccharide", "Disaccharide", "Polysaccharide", "Amino acid"] as [string, string, string, string],
    a: 2,
    exp: "Starch is a natural storage polysaccharide composed of α-D-glucose units (amylose and amylopectin)."
  },
  {
    subject: "Chemistry" as const,
    topic: "Proteins",
    q: "The primary structure of a protein is defined by its:",
    o: ["Specific linear sequence of amino acids", "3D globular fold", "Hydrogen bonds only", "Disulfide bridges alone"] as [string, string, string, string],
    a: 0,
    exp: "Primary protein structure refers strictly to the linear amino acid sequence linked by peptide bonds."
  },
  {
    subject: "Chemistry" as const,
    topic: "Nucleic Acids",
    q: "What is the key pentose sugar difference between DNA and RNA?",
    o: ["DNA has ribose, RNA has deoxyribose", "DNA has 2-deoxyribose, RNA has ribose", "Both contain identical sugars", "Neither contains sugar"] as [string, string, string, string],
    a: 1,
    exp: "DNA contains β-D-2-deoxyribose whereas RNA contains β-D-ribose."
  },
  {
    subject: "Chemistry" as const,
    topic: "Polymers",
    q: "Natural rubber (cis-1,4-polyisoprene) is an example of which category of polymer?",
    o: ["Synthetic polymer", "Natural elastomer polymer", "Inorganic polymer", "Metallic alloy"] as [string, string, string, string],
    a: 1,
    exp: "Natural rubber obtained from latex is a natural addition polymer of isoprene."
  },
  {
    subject: "Chemistry" as const,
    topic: "Environmental Chemistry",
    q: "Which gas is the major anthropogenic contributor to the enhanced greenhouse effect and global warming?",
    o: ["Nitrogen", "Carbon dioxide (CO₂)", "Argon", "Helium"] as [string, string, string, string],
    a: 1,
    exp: "Carbon dioxide traps outgoing infrared terrestrial radiation and drives anthropogenic global warming."
  },
  {
    subject: "Chemistry" as const,
    topic: "Everyday Life",
    q: "Penicillin belongs to which class of therapeutic drugs?",
    o: ["Analgesic", "Antibiotic", "Antipyretic", "Tranquilizer"] as [string, string, string, string],
    a: 1,
    exp: "Discovered by Alexander Fleming, penicillin is a bactericidal broad-spectrum antibiotic."
  },
  {
    subject: "Chemistry" as const,
    topic: "Metallurgy",
    q: "A naturally occurring mineral from which a metal can be extracted profitably and conveniently is called:",
    o: ["An alloy", "An ore", "Gangue", "Slag"] as [string, string, string, string],
    a: 1,
    exp: "Minerals from which metals are economically extracted are termed ores."
  },
  {
    subject: "Chemistry" as const,
    topic: "Qualitative Analysis",
    q: "What characteristic flame colour do sodium salts impart in a Bunsen burner flame test?",
    o: ["Violet", "Golden yellow", "Apple green", "Crimson red"] as [string, string, string, string],
    a: 1,
    exp: "Sodium vapour emits intense golden yellow light around 589 nm in a flame test."
  },
  {
    subject: "Chemistry" as const,
    topic: "Hydrogen Bonding",
    q: "Which of the following illustrates intermolecular hydrogen bonding?",
    o: ["Association between adjacent water (H₂O) molecules", "Ionic bond in NaCl", "Non-polar covalent bond in H₂", "Metallic bond in copper"] as [string, string, string, string],
    a: 0,
    exp: "Water molecules form strong O-H···O intermolecular hydrogen bonds, elevating water's boiling point."
  },
  {
    subject: "Chemistry" as const,
    topic: "Electrochemistry",
    q: "During electrolysis, which half-reaction always occurs at the cathode?",
    o: ["Oxidation", "Reduction", "Evaporation", "Condensation"] as [string, string, string, string],
    a: 1,
    exp: "By universal electrochemical convention, reduction always takes place at the cathode and oxidation at the anode."
  },

  // Botany (Biology - 45 Questions)
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Non-flowering, seedless plants (Algae, Bryophytes, Pteridophytes) are termed Cryptogams because their reproductive organs are:",
    o: ["Hidden / inconspicuous to the naked eye", "Located only inside leaves", "Located only in roots", "Absent throughout life"] as [string, string, string, string],
    a: 0,
    exp: "Cryptogams have concealed or inconspicuous reproductive structures and reproduce without seeds or flowers."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Algae perform photosynthesis primarily using which photosynthetic pigment?",
    o: ["Chlorophyll", "Melanin", "Keratin", "Haemoglobin"] as [string, string, string, string],
    a: 0,
    exp: "All algae contain chlorophyll-a as the primary universal photosynthetic pigment."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "What is the dominant, independent photosynthetic phase in the life cycle of Bryophytes?",
    o: ["Sporophyte", "Gametophyte", "Both are equally dominant", "None"] as [string, string, string, string],
    a: 1,
    exp: "In bryophytes, the main plant body is a haploid, free-living gametophyte; the sporophyte remains attached and dependent on it."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Which vascular tissues are present in Pteridophytes?",
    o: ["Xylem only", "Both xylem and phloem", "Phloem only", "No vascular tissues"] as [string, string, string, string],
    a: 1,
    exp: "Pteridophytes are the earliest terrestrial vascular cryptogams possessing both xylem and phloem."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Why are Gymnosperms called 'naked-seeded plants'?",
    o: ["They lack leaves", "Their ovules and seeds are not enclosed within an ovary wall / fruit", "They lack roots", "They never form cones"] as [string, string, string, string],
    a: 1,
    exp: "In gymnosperms, ovules remain exposed before and after fertilization, yielding naked seeds without fruits."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Monocotyledons and Dicotyledons are fundamentally distinguished by the:",
    o: ["Colour of petals", "Number of cotyledons in the seed", "Height of the tree", "Colour of roots"] as [string, string, string, string],
    a: 1,
    exp: "Monocots possess one embryonic cotyledon whereas dicots possess two cotyledons in their seeds."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "What is the defining feature of meristematic tissue in plants?",
    o: ["Continuous active cell division capacity", "Loss of division capability", "Dead lignified cells", "Thick secondary walls"] as [string, string, string, string],
    a: 0,
    exp: "Meristematic cells remain undifferentiated and divide actively throughout life to drive plant growth."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Permanent plant tissues are classified into which two main categories?",
    o: ["Simple and Complex tissues", "Living and dead only", "Internal and external only", "None of the above"] as [string, string, string, string],
    a: 0,
    exp: "Permanent tissues consist of Simple tissues (Parenchyma, Collenchyma, Sclerenchyma) and Complex conducting tissues (Xylem, Phloem)."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "What is the primary physiological role of root hairs?",
    o: ["Food storage", "Absorption of soil water and dissolved mineral ions", "Photosynthesis", "Mechanical support only"] as [string, string, string, string],
    a: 1,
    exp: "Unicellular root hairs dramatically increase root surface area for absorbing water and mineral nutrients."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "How are vascular bundles typically arranged in a transverse section of a dicot stem?",
    o: ["Scattered randomly", "Arranged in a distinct ring", "Confined to the central pith", "Only in the epidermis"] as [string, string, string, string],
    a: 1,
    exp: "In dicot stems, open conjoint collateral vascular bundles are arranged symmetrically in a ring (eustele)."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "What are the two principal functions of leaf stomata?",
    o: ["Gaseous exchange (CO₂/O₂) and transpiration", "Starch storage", "Structural rigidity", "Pigment synthesis"] as [string, string, string, string],
    a: 0,
    exp: "Stomata regulate gas exchange for photosynthesis/respiration as well as transpirational water vapour loss."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "What is the primary function of xylem tissue?",
    o: ["Translocation of organic food", "Upward transport of water and dissolved minerals", "Hormone secretion only", "Oxygen diffusion only"] as [string, string, string, string],
    a: 1,
    exp: "Xylem conducts water and mineral salts unidirectionally from roots to aerial stems and leaves."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Which widely accepted mechanism explains translocation of sugars through phloem sieve tubes?",
    o: ["Transpiration pull", "Münch's Mass/Pressure Flow Hypothesis", "Root pressure", "Gravitational flow"] as [string, string, string, string],
    a: 1,
    exp: "Ernst Münch's pressure-flow hypothesis explains bidirectional source-to-sink sugar transport in phloem."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Which trio of elements represents the primary fertilizer macronutrients required by plants?",
    o: ["Nitrogen, Phosphorus, Potassium (N, P, K)", "Iron only", "Copper only", "Boron only"] as [string, string, string, string],
    a: 0,
    exp: "Nitrogen, Phosphorus, and Potassium are the three primary macronutrients required in largest quantities."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Where do the light-dependent reactions of photosynthesis take place?",
    o: ["Chloroplast stroma", "Thylakoid membranes (grana)", "Mitochondria", "Nucleus"] as [string, string, string, string],
    a: 1,
    exp: "Photosystems I and II, electron carriers, and ATP synthase reside on thylakoid membranes where light reactions occur."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Where does the Calvin cycle (C3 dark reaction) occur within the chloroplast?",
    o: ["Thylakoid lumen", "Stroma", "Cell wall", "Ribosome"] as [string, string, string, string],
    a: 1,
    exp: "Enzymes for CO₂ fixation including RuBisCO are dissolved in the aqueous stroma of the chloroplast."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "What is the first stable organic product of CO₂ fixation in C4 plants?",
    o: ["3-carbon compound (3-PGA)", "4-carbon compound (Oxaloacetic acid)", "5-carbon compound (RuBP)", "6-carbon glucose"] as [string, string, string, string],
    a: 1,
    exp: "PEP carboxylase fixes CO₂ into 4-carbon oxaloacetic acid (OAA) inside mesophyll cells of C4 plants."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "In which cellular compartment does glycolysis take place?",
    o: ["Mitochondrial matrix", "Cytoplasm (cytosol)", "Nucleus", "Chloroplast"] as [string, string, string, string],
    a: 1,
    exp: "All ten enzymatic reactions of the Embden-Meyerhof-Parnas (glycolysis) pathway occur in the cytoplasm."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Where does the Krebs cycle (citric acid / TCA cycle) take place in eukaryotic cells?",
    o: ["Mitochondrial matrix", "Cytosol", "Chloroplast", "Cell wall"] as [string, string, string, string],
    a: 0,
    exp: "Pyruvate oxidation and the Krebs cycle operate inside the mitochondrial matrix."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "What is a major physiological role of the plant hormone Auxin (IAA)?",
    o: ["Arresting cell division", "Promoting apical dominance, cell elongation, and phototropism", "Leaf abscission only", "Fruit ripening only"] as [string, string, string, string],
    a: 1,
    exp: "Auxin mediates stem cell elongation, apical dominance, root initiation on stem cuttings, and tropic curvature."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Which physiological processes are promoted by Gibberellins in plants?",
    o: ["Internode elongation (bolting) and breaking seed dormancy", "Inhibition of root growth", "Leaf yellowing", "Closing stomata"] as [string, string, string, string],
    a: 0,
    exp: "Gibberellins promote stem bolting in rosette plants, break seed dormancy, and stimulate α-amylase in barley."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "What is the principal biological function of Cytokinins?",
    o: ["Stimulating cell division (cytokinesis) and delaying senescence", "Stopping mitosis", "Blocking water uptake", "Halting photosynthesis"] as [string, string, string, string],
    a: 0,
    exp: "Cytokinins promote rapid cytokinesis, shoot morphogenesis, and delay leaf senescence (Richmond-Lang effect)."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "During epigeal seed germination, what happens to the cotyledons?",
    o: ["They remain underground", "They are pushed above the soil surface", "They disintegrate immediately", "They turn into petals"] as [string, string, string, string],
    a: 1,
    exp: "Rapid hypocotyl elongation in epigeal germination pushes the cotyledons above ground (e.g. castor, bean)."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "How do self-pollination and cross-pollination differ?",
    o: ["Whether pollen lands on the same flower/plant or a genetically different plant of the same species", "Petal pigmentation", "Number of seeds", "Leaf shape"] as [string, string, string, string],
    a: 0,
    exp: "Self-pollination (autogamy/geitonogamy) transfers pollen within the same plant; cross-pollination (xenogamy) occurs between distinct plants."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "How many distinct nuclear fusion events occur during double fertilization in angiosperms?",
    o: ["One", "Two (syngamy + triple fusion)", "Three", "Four"] as [string, string, string, string],
    a: 1,
    exp: "Double fertilization involves syngamy (egg + male gamete -> zygote) and triple fusion (polar nuclei + male gamete -> PEN)."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "After successful fertilization in flowering plants, the ovary ripens into the:",
    o: ["Seed", "Fruit", "Flower", "Leaf"] as [string, string, string, string],
    a: 1,
    exp: "Following fertilization, ovules mature into seeds while the ovary develops into the fruit."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "According to Mendel's Law of Dominance, in an F1 monohybrid cross between contrasting pure parents, the progeny expresses:",
    o: ["Both traits equally", "Only the dominant trait", "Only the recessive trait", "Neither trait"] as [string, string, string, string],
    a: 1,
    exp: "In heterozygous F1 hybrids, only the dominant allele expresses phenotypically while the recessive allele remains masked."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "According to Mendel's Law of Segregation, during gamete formation the two alleles of a gene pair:",
    o: ["Remain permanently fused", "Segregate independently into separate gametes", "Are destroyed", "Double in number"] as [string, string, string, string],
    a: 1,
    exp: "Alleles separate cleanly during meiosis so each gamete carries exactly one allele for each trait."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Mendel's Law of Independent Assortment strictly applies to genes located on:",
    o: ["Tightly linked loci on the same chromosome", "Different (non-homologous) chromosomes or far apart on the same chromosome", "Sex chromosomes exclusively", "Nowhere in nature"] as [string, string, string, string],
    a: 1,
    exp: "Independent assortment holds for unlinked genes located on non-homologous chromosomes."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "According to the Chromosomal Theory of Inheritance, Mendelian factors (genes) are located on:",
    o: ["Cytoplasmic inclusions", "Chromosomes", "Cell wall fibrils", "Ribosomal subunits"] as [string, string, string, string],
    a: 1,
    exp: "Sutton and Boveri established that genes are borne linearly on chromosomes that segregate during meiosis."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "During which stage of cell division does crossing over between non-sister chromatids occur?",
    o: ["Mitosis", "Meiosis I (Pachytene of Prophase I)", "Meiosis II", "Interphase"] as [string, string, string, string],
    a: 1,
    exp: "Homologous recombination (crossing over) occurs during the pachytene substage of Prophase I in Meiosis I."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "A sudden, heritable alteration in the DNA nucleotide sequence of an organism is called a:",
    o: ["Mutation", "Replication", "Transcription", "Translation"] as [string, string, string, string],
    a: 0,
    exp: "Any sudden inheritable change in genotype or DNA base sequence is termed a mutation."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Who serve as the primary producers in most terrestrial and aquatic ecosystems?",
    o: ["Herbivores", "Green plants, algae, and photosynthetic autotrophs", "Decomposer fungi only", "Carnivores"] as [string, string, string, string],
    a: 1,
    exp: "Green plants and phytoplankton capture solar energy to synthesize organic biomass as primary producers."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "The gradual, predictable replacement of one biological community by another over time in a habitat is known as:",
    o: ["Migration", "Ecological succession", "Adaptation", "Extinction"] as [string, string, string, string],
    a: 1,
    exp: "Ecological succession describes the directional change in species composition leading toward a stable climax community."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Biogeographic regions with exceptionally high species richness and endemism under severe threat are called:",
    o: ["Biodiversity hotspots", "Botanical gardens", "Seed banks", "Urban parks"] as [string, string, string, string],
    a: 0,
    exp: "Biodiversity hotspots (defined by Norman Myers) have high endemism and accelerated habitat loss."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "The structural cell wall of higher plants is primarily composed of:",
    o: ["Cellulose", "Keratin", "Chitin", "Collagen"] as [string, string, string, string],
    a: 0,
    exp: "Plant cell walls consist mainly of cellulose microfibrils embedded in hemicellulose and pectin."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "The presence of circular DNA and 70S ribosomes inside chloroplasts and mitochondria supports the:",
    o: ["Endosymbiotic theory", "Spontaneous generation", "Nuclear migration theory", "Viral infection hypothesis"] as [string, string, string, string],
    a: 0,
    exp: "Endosymbiotic theory proposes that mitochondria and plastids evolved from engulfed aerobic prokaryotes and cyanobacteria."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Daughter cells produced by mitotic division compare with the parent cell in chromosome number by being:",
    o: ["Halved", "Identical (equational)", "Doubled", "Zero"] as [string, string, string, string],
    a: 1,
    exp: "Mitosis is an equational division producing two genetically identical daughter cells with the same ploidy."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "What is the key evolutionary and biological significance of meiosis?",
    o: ["Maintaining constant chromosome number across generations and creating genetic variation", "Only increasing cell count", "Only tissue repair", "Only vegetative growth"] as [string, string, string, string],
    a: 0,
    exp: "Meiosis halves chromosome number in gametes so fertilization restores 2n, while crossing over generates variation."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "In Linnaeus's binomial nomenclature, the two components of a scientific species name are:",
    o: ["Genus and specific epithet (species)", "Family and order", "Kingdom and phylum", "Local common name"] as [string, string, string, string],
    a: 0,
    exp: "Each biological name consists of a capitalized Genus name followed by a lowercase specific epithet (e.g., Mangifera indica)."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Which of the following is an important commercial cash crop?",
    o: ["Cotton", "Wild lawn grass", "Weeds", "Moss"] as [string, string, string, string],
    a: 0,
    exp: "Cotton is a major commercial fibre cash crop cultivated for market sale."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Which nitrogen-fixing bacterium acts as a biofertilizer in root nodules of leguminous plants?",
    o: ["Rhizobium", "Bacteriophage", "Puccinia fungus", "TMV virus"] as [string, string, string, string],
    a: 0,
    exp: "Symbiotic Rhizobium converts atmospheric N₂ into ammonia inside leguminous root nodules."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Producing thousands of genetically identical plantlets rapidly via plant tissue culture is termed:",
    o: ["Micropropagation / Cloning", "Outbreeding", "Mutagenesis", "Vernalization"] as [string, string, string, string],
    a: 0,
    exp: "Plant tissue culture exploits cellular totipotency to regenerate clonal somaclones via micropropagation."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "Bt cotton was developed to resist bollworms using:",
    o: ["Conventional cross-breeding only", "Genetic engineering (recombinant DNA technology)", "Grafting only", "Hydroponics"] as [string, string, string, string],
    a: 1,
    exp: "Bt cotton expresses Cry genes (cry1Ac, cry2Ab) transferred from Bacillus thuringiensis via rDNA technology."
  },
  {
    subject: "Biology" as const,
    topic: "Botany",
    q: "During osmosis across a semipermeable membrane, water net movement occurs from a region of:",
    o: ["High solute concentration to low solute concentration", "High water potential (dilute) to low water potential (concentrated)", "Always upward", "Always downward"] as [string, string, string, string],
    a: 1,
    exp: "Water moves down its chemical potential gradient from higher water potential to lower water potential."
  },

  // Zoology (Biology - 45 Questions)
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "What is the hallmark structural feature of Phylum Porifera (sponges)?",
    o: ["Body perforated by numerous pores (ostia) and a water canal system", "True organ-level organization", "Closed circulatory system", "Well-developed brain"] as [string, string, string, string],
    a: 0,
    exp: "Sponges possess a cellular level of body organization with minute pores (ostia) leading into a water transport canal system."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Animals belonging to Phylum Cnidaria (Coelenterata) exhibit which germ-layer organization?",
    o: ["Triploblastic", "Diploblastic", "Monoblastic", "Acellular"] as [string, string, string, string],
    a: 1,
    exp: "Cnidarians are diploblastic animals with an outer ectoderm and inner endoderm separated by non-cellular mesoglea."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which feature characterizes members of Phylum Platyhelminthes (flatworms)?",
    o: ["Dorso-ventrally flattened body with bilateral symmetry", "Cylindrical unsegmented body", "Metamerically segmented coelom", "Calcareous external shell"] as [string, string, string, string],
    a: 0,
    exp: "Platyhelminthes are bilaterally symmetrical, triploblastic, acoelomate, dorso-ventrally flattened worms."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "How is the body of roundworms (Aschelminthes / Nematoda) structurally characterized?",
    o: ["Ribbon-like flat", "Circular in cross-section, unsegmented, pseudocoelomate", "True metameric segmentation", "Spiny calcareous skin"] as [string, string, string, string],
    a: 1,
    exp: "Roundworms are circular in cross-section with a pseudocoelom and complete alimentary canal."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which is a defining trait of Phylum Annelida (e.g. earthworms, leeches)?",
    o: ["Metamerically segmented body", "Unsegmented soft body", "Jointed chitinous legs", "Water vascular system"] as [string, string, string, string],
    a: 0,
    exp: "Annelids display true metameric segmentation with distinct external rings (annuli) and internal septa."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which is the largest phylum in the animal kingdom by number of named species?",
    o: ["Mollusca", "Arthropoda", "Echinodermata", "Chordata"] as [string, string, string, string],
    a: 1,
    exp: "Arthropoda accounts for over two-thirds of all named animal species on Earth."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "What characterizes animals of Phylum Mollusca?",
    o: ["Soft unsegmented body usually protected by a calcareous shell", "Chitinous jointed exoskeleton", "Segmented coelom", "Feather-covered wings"] as [string, string, string, string],
    a: 0,
    exp: "Molluscs are the second largest phylum and possess a soft body with head, muscular foot, visceral hump, and mantle."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Adult Echinoderms (e.g. starfish) characteristically exhibit:",
    o: ["Radial (pentaradial) symmetry and water vascular system", "Bilateral symmetry in adults", "Total asymmetry", "Chitinous wings"] as [string, string, string, string],
    a: 0,
    exp: "Adult echinoderms display radial symmetry (though larvae are bilateral) and a unique water vascular system."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which three fundamental features characterize all members of Phylum Chordata?",
    o: ["Presence of notochord, dorsal hollow nerve cord, and paired pharyngeal gill slits", "Calcareous shell", "Jointed chitinous legs", "Cnidoblasts"] as [string, string, string, string],
    a: 0,
    exp: "All chordates possess a notochord, dorsal hollow nerve cord, and paired pharyngeal gill slits at some stage of life."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Classes within Subphylum Vertebrata (Pisces, Amphibia, Reptilia, Aves, Mammalia) are categorized primarily based on:",
    o: ["Coat colour", "Heart chambers, thermoregulation, respiratory organs, and appendages", "Habitat size only", "Diet only"] as [string, string, string, string],
    a: 1,
    exp: "Vertebrate classes differ in heart structure (2, 3, or 4 chambers), poikilothermy vs homeothermy, gills/lungs, and limbs."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "The enzyme Pepsin secreted in the human stomach digests:",
    o: ["Carbohydrates", "Proteins (into proteoses and peptones)", "Triglycerides", "Nucleic acids"] as [string, string, string, string],
    a: 1,
    exp: "Pepsin becomes active in acidic gastric juice (pH ~1.8) and hydrolyzes dietary proteins into proteoses and peptones."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Where does actual exchange of O₂ and CO₂ between inspired air and blood occur in human lungs?",
    o: ["Trachea", "Alveoli", "Pharynx", "Nasal cavity"] as [string, string, string, string],
    a: 1,
    exp: "Thin, vascularized alveolar sacs provide the diffusion membrane for external respiration."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Blood vessels that carry blood away from the heart toward body organs are called:",
    o: ["Veins", "Arteries", "Capillaries only", "Lymphatics"] as [string, string, string, string],
    a: 1,
    exp: "Arteries have thick elastic muscular walls to transport high-pressure blood away from the heart."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "What is the primary role of nephrons in the human kidney?",
    o: ["Blood filtration, selective reabsorption, and urine formation", "Food digestion", "Oxygen carriage", "Bile synthesis"] as [string, string, string, string],
    a: 0,
    exp: "Each kidney contains ~1 million nephrons responsible for ultrafiltration, reabsorption, secretion, and osmoregulation."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which part of a neuron conducts nerve impulses away from the cell body toward a synapse?",
    o: ["Dendrite", "Axon", "Nucleus", "Nissl granule"] as [string, string, string, string],
    a: 1,
    exp: "The axon transmits action potentials away from the soma to synaptic knobs."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which endocrine gland secretes the metabolic hormone thyroxine (T₄)?",
    o: ["Pituitary gland", "Thyroid gland", "Pancreas", "Adrenal medulla"] as [string, string, string, string],
    a: 1,
    exp: "The butterfly-shaped thyroid gland in the neck secretes T₄ and T₃ to regulate basal metabolic rate."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "During which event of the menstrual cycle is a secondary oocyte released from the Graafian follicle?",
    o: ["Menstrual bleeding phase", "Ovulation (around day 14)", "Implantation", "Menopause"] as [string, string, string, string],
    a: 1,
    exp: "A sharp mid-cycle LH surge triggers rupture of the Graafian follicle and ovulation around day 14."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "In humans, fertilization of the ovum normally takes place in the:",
    o: ["Uterus", "Ampullary region of the Fallopian tube (oviduct)", "Vagina", "Ovary"] as [string, string, string, string],
    a: 1,
    exp: "Sperm and ovum fuse in the ampulla of the fallopian tube to form a diploid zygote."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "What is the early multicellular stage formed after fertilization and cleavage called?",
    o: ["Embryo", "Adolescent", "Neonate", "Adult"] as [string, string, string, string],
    a: 0,
    exp: "Cleavage of the zygote produces the morula, blastocyst, and early developing embryo."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "On which immunological principle is vaccination based?",
    o: ["Injecting active virulent toxins", "Generating immunological memory B and T cells", "Neutralizing blood with antibiotics", "Surgical removal"] as [string, string, string, string],
    a: 1,
    exp: "Vaccines stimulate primary antibody response and memory lymphocytes for rapid secondary immunity upon real infection."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Non-specific immunity that is present right from birth is termed:",
    o: ["Acquired immunity", "Innate immunity", "Artificial passive immunity", "Vaccination immunity"] as [string, string, string, string],
    a: 1,
    exp: "Innate immunity provides congenital physical, physiological, cellular, and cytokine defence barriers."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Red-green colour blindness in humans is inherited as an:",
    o: ["Autosomal dominant trait", "X-linked recessive trait", "Autosomal recessive trait", "Y-linked holandric trait"] as [string, string, string, string],
    a: 1,
    exp: "Because the defect lies on the X chromosome and males have one X chromosome, colour blindness manifests far more often in males."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "According to Charles Darwin, what is the central driving mechanism of biological evolution?",
    o: ["Natural selection", "Artificial breeding alone", "Sudden saltation alone", "Migration alone"] as [string, string, string, string],
    a: 0,
    exp: "Darwin proposed branching descent and natural selection (differential reproductive fitness) as key evolutionary forces."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Homologous organs (such as forelimbs of whales, bats, cheetahs, and humans) demonstrate:",
    o: ["Common ancestry and divergent evolution", "Unrelated ancestry", "Convergent evolution only", "Pure coincidence"] as [string, string, string, string],
    a: 0,
    exp: "Shared anatomical structure adapted for diverse functions proves divergent evolution from a common ancestor."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "The Oparin-Haldane hypothesis proposes that the earliest life on Earth originated via:",
    o: ["Chemical evolution from non-living inorganic/organic molecules", "Extraterrestrial meteorites", "Instantaneous creation", "Deep ocean volcanic lava"] as [string, string, string, string],
    a: 0,
    exp: "Oparin and Haldane proposed abiogenesis preceded by gradual chemical evolution in Earth's reducing primordial atmosphere."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which growth curve represents unlimited exponential population growth when resources are abundant?",
    o: ["J-shaped curve (Exponential growth)", "S-shaped sigmoid curve (Logistic)", "Straight horizontal line", "Circular loop"] as [string, string, string, string],
    a: 0,
    exp: "Exponential growth follows dN/dt = rN, yielding a characteristic J-shaped curve."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Tapping the patellar tendon causes an automatic knee-jerk extension, which is a classic example of:",
    o: ["Voluntary cortical action", "Involuntary spinal reflex action", "Respiratory rhythm", "Peristalsis"] as [string, string, string, string],
    a: 1,
    exp: "The knee-jerk reflex is a rapid monosynaptic involuntary spinal reflex without conscious brain input."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Chemically, almost all biological enzymes are composed of:",
    o: ["Carbohydrates", "Proteins (with catalytic RNA ribozymes as rare exceptions)", "Lipids", "Mineral salts"] as [string, string, string, string],
    a: 1,
    exp: "Almost all enzymes are globular proteins folded into specific tertiary structures containing an active site."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Why are mitochondria referred to as the 'powerhouse of the cell'?",
    o: ["They house chromosomes", "They synthesize most cellular ATP via aerobic respiration", "They build cellulose walls", "They synthesize lipids only"] as [string, string, string, string],
    a: 1,
    exp: "Mitochondria generate cellular energy currency (ATP) through oxidative phosphorylation."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Daughter cells formed after mitotic division of an animal somatic cell are:",
    o: ["Genetically identical to the parent cell", "Genetically varied", "Haploid", "Enucleated"] as [string, string, string, string],
    a: 0,
    exp: "Mitosis preserves exact genetic identity and diploid chromosome complement in daughter cells."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Voluntary muscles attached to bones for locomotion are specifically known as:",
    o: ["Cardiac muscles", "Skeletal (striated) muscles", "Smooth visceral muscles", "Ciliary fibres"] as [string, string, string, string],
    a: 1,
    exp: "Skeletal muscles exhibit alternate dark/light striations and operate under conscious voluntary control."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "How does bone differ structurally from cartilage?",
    o: ["Bone has a hard calcium-rich matrix; cartilage has a pliable chondroitin matrix", "Both have identical hardness", "Cartilage is harder than bone", "Bone has zero blood supply"] as [string, string, string, string],
    a: 0,
    exp: "Bones possess mineralized calcium salts and collagen in a hard matrix, whereas cartilage has a flexible chondroitin salt matrix."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which clinical instrument measures respiratory tidal volume and lung capacities?",
    o: ["Stethoscope", "Spirometer", "Clinical thermometer", "ECG monitor"] as [string, string, string, string],
    a: 1,
    exp: "A spirometer quantifies air volumes inhaled and exhaled to assess pulmonary function."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "In the human ABO blood group system, an individual's blood group is determined by:",
    o: ["Plasma albumin", "Surface antigens (A and/or B) present on red blood cells (RBCs)", "Leukocyte counts", "Platelet granules"] as [string, string, string, string],
    a: 1,
    exp: "Presence or absence of glycoproteins A and B on RBC plasma membranes defines blood types A, B, AB, and O."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Animals such as mammals and adult amphibians that excrete nitrogenous waste primarily as urea are called:",
    o: ["Ammonotelic", "Ureotelic", "Uricotelic", "Guanotelic"] as [string, string, string, string],
    a: 1,
    exp: "Ureotelic organisms convert toxic ammonia into less toxic urea in the liver for urinary excretion."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "What is the correct functional pathway of a reflex arc?",
    o: ["Receptor → Sensory neuron → Spinal cord (CNS) → Motor neuron → Effector", "Brain → Skin → Heart", "Muscle → Receptor → Brain", "Skin only"] as [string, string, string, string],
    a: 0,
    exp: "Stimulus travels from receptor via afferent sensory fibre to CNS, then via efferent motor fibre to the effector organ."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Why is the pituitary gland historically termed the 'Master Endocrine Gland'?",
    o: ["It secretes tropic hormones that regulate thyroid, adrenal cortex, and gonads", "It is the largest organ", "It secretes digestive enzymes", "It produces bile"] as [string, string, string, string],
    a: 0,
    exp: "Pituitary hormones (TSH, ACTH, FSH, LH) coordinate multiple downstream endocrine glands."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "What are the major structural regions of a mature human spermatozoon?",
    o: ["Head (with acrosome & nucleus), neck, middle piece (mitochondria), and tail", "Nucleus only", "Tail only", "Cell wall"] as [string, string, string, string],
    a: 0,
    exp: "A human sperm consists of head, neck, middle piece (generating ATP for motility), and flagellar tail."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which contraceptive method acts as a physical barrier that also protects against sexually transmitted infections?",
    o: ["Copper-T (IUD)", "Condom", "Oral contraceptive pills", "Vasectomy"] as [string, string, string, string],
    a: 1,
    exp: "Condoms form a latex/polyurethane barrier preventing semen entry and reducing STI transmission."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which enzyme class acts as 'molecular scissors' to cleave DNA at specific palindromic recognition sequences?",
    o: ["DNA polymerase", "Restriction endonuclease", "DNA ligase", "Helicase"] as [string, string, string, string],
    a: 1,
    exp: "Restriction enzymes recognize 4–8 bp palindromes and cut DNA for recombinant cloning."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which medical breakthrough was achieved using recombinant DNA technology in E. coli?",
    o: ["Commercial synthesis of human insulin (Humulin)", "Smallpox vaccination", "Heart transplant surgery", "X-ray radiography"] as [string, string, string, string],
    a: 0,
    exp: "Eli Lilly produced human insulin A and B polypeptide chains separately in E. coli and linked them via disulfide bonds."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "How does a food web differ from a food chain?",
    o: ["A food chain is a single linear pathway; a food web is an interconnected network of multiple food chains", "Both are identical", "Food webs contain only plants", "Food chains contain only carnivores"] as [string, string, string, string],
    a: 0,
    exp: "Real ecosystems form complex interlocking food webs rather than isolated linear food chains."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "The progressive increase in concentration of persistent toxicants (like DDT) at successively higher trophic levels is called:",
    o: ["Biomagnification", "Decomposition", "Pollination", "Excretion"] as [string, string, string, string],
    a: 0,
    exp: "Non-biodegradable fat-soluble toxins accumulate and amplify up the food chain via biomagnification."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which virus is the causative pathogen of AIDS?",
    o: ["HBV", "HIV (Human Immunodeficiency Virus)", "HPV", "EBV"] as [string, string, string, string],
    a: 1,
    exp: "HIV is a retrovirus that progressively depletes helper T-lymphocytes (CD4⁺ cells), causing immunodeficiency."
  },
  {
    subject: "Biology" as const,
    topic: "Zoology",
    q: "Which structural combination characterizes all members of Phylum Arthropoda?",
    o: ["Jointed appendages and a chitinous exoskeleton", "Soft unsegmented shell-less body", "Wings always absent", "Internal cartilaginous notochord"] as [string, string, string, string],
    a: 0,
    exp: "Arthropoda ('jointed legs') feature segmented bodies, jointed appendages, and a protective chitinous cuticle."
  },
];

// Convert to full typed Question objects
export const NEET_180_FULL_QUESTIONS: Question[] = NEET_180_RAW_BANK.map((item, index) => {
  const qNum = index + 1;
  return {
    id: `neet-180-official-q-${qNum}`,
    exam: "NEET" as const,
    subject: item.subject,
    chapter: item.topic,
    topic: item.topic,
    difficulty: "Medium" as const,
    questionText: item.q,
    options: item.o,
    correctOption: item.a,
    explanation: item.exp,
    pyqYear: "NEET Grand Official 2026",
    isCustom: false,
    isAiGenerated: false,
    createdAt: Date.now()
  };
});

// Grand Mock Test definition for NEET 180 Questions
export const NEET_180_GRAND_TEST_ITEM: GrandMockTestItem = {
  id: "grand-test-neet-180",
  testNumber: 1,
  title: "NEET 2026 Full Official Grand Mock Test (180 Q / 720 Marks)",
  exam: "NEET",
  group: "PCB",
  targetPercentileGoal: "650+ Marks Target (Top Govt Medical Colleges / AIIMS)",
  totalMarks: 720,
  durationMinutes: 200, // 3 hours 20 minutes (exact NEET time)
  totalQuestions: 180,
  markingScheme: {
    correct: 4,
    incorrect: -1,
    unattempted: 0
  },
  syllabusCoverage: "Complete NEET Syllabus: Physics (45), Chemistry (45), Botany (45), Zoology (45)",
  difficulty: "Real Exam Exact",
  subjectsIncluded: ["Physics", "Chemistry", "Biology"],
  subjectDistribution: [
    { subject: "Physics", questionCount: 45, marks: 180 },
    { subject: "Chemistry", questionCount: 45, marks: 180 },
    { subject: "Biology", questionCount: 90, marks: 360 },
  ],
  predictedCollegeTargets: [
    "AIIMS New Delhi / Nagpur",
    "Grant Medical College (GMC), Mumbai",
    "BJ Govt. Medical College, Pune",
    "GSMC (KEM Hospital), Mumbai",
    "Top Govt. Medical Colleges (MBBS/BDS)",
  ],
  description: "Full 180-question NEET-UG mock test modeled on the latest NTA pattern (+4 correct, -1 incorrect, 720 marks, 200 minutes)."
};
