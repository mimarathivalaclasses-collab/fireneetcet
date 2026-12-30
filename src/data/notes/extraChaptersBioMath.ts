import { TopicNote } from "../../types";

export const EXTRA_CHAPTERS_BIO_MATH: TopicNote[] = [
  // ================= MATHEMATICS (5 NEW COMPREHENSIVE CHAPTERS) =================
  {
    id: "note_math_sets_relations_functions",
    chapter: "Sets, Relations & Functions",
    subject: "Mathematics",
    exams: ["MHT_CET", "JEE_MAIN"],
    title: "Set Algebra, Equivalence Relations, Domain/Range & Injective/Bijective Functions",
    summary:
      "Complete guide to cardinality formulas, De Morgan laws, types of relations (reflexive, symmetric, transitive), number of functions, domain/range restrictions, odd/even, and inverse functions.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "If set A has m elements and B has n elements, total relations from A to B = 2^(mn), while total functions from A to B = n^m.",
      "An equivalence relation must simultaneously satisfy Reflexive ((a,a) ∈ R), Symmetric ((a,b) ∈ R => (b,a) ∈ R), and Transitive properties.",
      "A function f: A -> B is invertible (bijective) if and only if it is both One-One (Injective) and Onto (Surjective).",
      "Strictly monotonic (continuous) functions are always one-one; horizontal line test checks one-one while vertical line test confirms relation is a function.",
    ],
    sections: [
      {
        title: "1. Counting Formulas for Sets & Relations",
        points: [
          "Subsets of set A (size n) = 2ⁿ; Proper subsets = 2ⁿ − 1.",
          "n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A∩B) − n(B∩C) − n(C∩A) + n(A∩B∩C).",
          "Symmetric difference A Δ B = (A − B) ∪ (B − A) = (A ∪ B) − (A ∩ B).",
          "On a set of n elements: Reflexive relations = 2^(n² − n); Symmetric relations = 2^(n(n+1)/2); Both reflexive & symmetric = 2^(n(n−1)/2).",
        ],
        keyFormula: "Reflexive = 2^(n²−n) | Symmetric = 2^(n(n+1)/2) | Total functions = n^m",
      },
      {
        title: "2. Functions: Counting, Domain, Even/Odd & Periodicity",
        points: [
          "Number of One-One functions from A(m) to B(n) (m ≤ n) = ⁿP_m = n! / (n − m)!; if m > n, count = 0.",
          "Number of Bijective functions (m = n) = n!.",
          "Number of Onto (surjective) functions from A(m) to B(2) = 2^m − 2.",
          "Even function: f(−x) = f(x) (symmetric about y-axis); Odd function: f(−x) = −f(x) (symmetric about origin, f(0)=0 if defined).",
          "Periodicity: Period of sin(ax), cos(ax), sec(ax), csc(ax) is 2π/|a|; Period of tan(ax), cot(ax) is π/|a|; |sin(ax)| has period π/|a|.",
        ],
        keyFormula: "Bijections(n→n) = n! | Onto(m→n) = Σ (−1)^r ⁿC_r (n−r)^m | f(x)=−f(−x) => Odd",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Counting Reflexive Relations",
        problem: "How many reflexive relations can be defined on a finite set A having 4 elements?",
        solutionSteps: [
          "For n = 4, total ordered pairs in A × A = n² = 16.",
          "The 4 diagonal pairs (1,1), (2,2), (3,3), (4,4) MUST be included; remaining 12 pairs each have 2 choices.",
          "Total reflexive relations = 2^(n² − n) = 2^(16 − 4) = 2¹² = 4096.",
        ],
        answer: "2¹² (4096)",
      },
    ],
    keyFormulasTable: [
      { name: "Total Relations", formula: "2^(m × n)", description: "From set of size m to set of size n" },
      { name: "Reflexive Relations", formula: "2^(n² − n)", description: "On a set with n elements" },
      { name: "One-One Functions", formula: "ⁿC_m · m! = ⁿP_m", description: "From m elements into n elements (n ≥ m)" },
      { name: "Inverse Link", formula: "(g ∘ f)⁻¹ = f⁻¹ ∘ g⁻¹", description: "Reversal law for composition inverse" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Forgetting denominator ≠ 0 or even-root argument ≥ 0 while finding domain.",
        correction: "Take intersection of all constraints: denominator ≠ 0, inside √(...) ≥ 0, and log base > 0, ≠ 1, argument > 0."
      },
      {
        mistake: "Treating empty relation as reflexive on a non-empty set.",
        correction: "Empty relation on non-empty set is symmetric and transitive, but NEVER reflexive."
      },
    ],
  },
  {
    id: "note_math_limits_continuity",
    chapter: "Limits, Continuity & Differentiability",
    subject: "Mathematics",
    exams: ["MHT_CET", "JEE_MAIN"],
    title: "Indeterminate Forms, Standard Limits, L'Hospital Rule & Continuity Tests",
    summary:
      "Fast-solving techniques for 0/0, ∞/∞, 1^∞ limits, Series expansions (sin x, e^x, ln(1+x)), Sandwich theorem, Removable/Jump discontinuities, and differentiability corner tests.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Seven indeterminate forms exist: 0/0, ∞/∞, 0 × ∞, ∞ − ∞, 0⁰, ∞⁰, and 1^∞; note that 0^∞ = 0 and ∞^∞ = ∞ are determinate!",
      "Every differentiable function MUST be continuous, but a continuous function need NOT be differentiable (e.g., |x| at x = 0 has a sharp corner).",
      "For 1^∞ forms lim (1 + f(x))^g(x), immediately compute e^[ lim f(x) · g(x) ] in one line.",
      "L'Hospital's Rule applies ONLY to 0/0 and ∞/∞ forms by differentiating numerator and denominator separately.",
    ],
    sections: [
      {
        title: "1. Standard Limits & Series Expansions",
        points: [
          "lim(x→0) sin(x)/x = 1, tan(x)/x = 1, (e^x − 1)/x = 1, (a^x − 1)/x = ln(a), ln(1+x)/x = 1.",
          "lim(x→0) (1 − cos x) / x² = 1 / 2; lim(x→a) (xⁿ − aⁿ)/(x − a) = n a^(n−1).",
          "1^∞ Shortcut: lim(x→a) [f(x)]^g(x) (when f→1, g→∞) = exp( lim(x→a) [f(x) − 1] g(x) ).",
          "Key Maclaurin series (x → 0): sin x ≈ x − x³/6; cos x ≈ 1 − x²/2 + x⁴/24; tan x ≈ x + x³/3; e^x ≈ 1 + x + x²/2.",
        ],
        keyFormula: "lim(1+f)^g (1^∞) = e^(lim f·g) | (1−cos ax)/x² → a²/2 | (tan x − sin x)/x³ → 1/2",
      },
      {
        title: "2. Continuity & Differentiability Rules",
        points: [
          "Continuity at x = a: LHL = RHL = f(a) (finite).",
          "Differentiability at x = a: LHD = RHD (finite), where RHD = lim(h→0⁺) [f(a+h) − f(a)] / h.",
          "|x − c| is everywhere continuous, non-differentiable ONLY at x = c.",
          "Intermediate Value Theorem: If f is continuous on [a, b] and f(a)f(b) < 0, at least one root exists in (a, b).",
        ],
        keyFormula: "LHL = RHL = f(a) | RHD = LHD | Differentiable => Continuous",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Solving 1^∞ Exponential Limit",
        problem: "Evaluate lim(x→∞) [ (x + 5) / (x − 2) ]^x.",
        solutionSteps: [
          "As x → ∞, base (x+5)/(x−2) → 1 and exponent → ∞ (1^∞ form).",
          "Apply shortcut: e^[ lim(x→∞) ((x+5)/(x−2) − 1) · x ] = e^[ lim(x→∞) (7x / (x−2)) ].",
          "Divide numerator and denominator by x: exponent limit = 7, so answer = e⁷.",
        ],
        answer: "e⁷",
      },
    ],
    keyFormulasTable: [
      { name: "1^∞ Exponential Limit", formula: "lim [1 + f(x)]^g(x) = e^(lim f·g)", description: "Valid when f(x)→0 and g(x)→∞" },
      { name: "Cosine Quadratic Limit", formula: "lim(x→0) (1 − cos kx) / x² = k² / 2", description: "High-frequency MHT-CET shortcut" },
      { name: "Algebraic Power Limit", formula: "lim(x→a) (xⁿ − aⁿ)/(x − a) = n a^(n−1)", description: "Works for all rational/real n" },
      { name: "Logarithmic Limit", formula: "lim(x→0) log_a(1 + x) / x = 1 / ln(a)", description: "Equals 1 when base is e" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Applying L'Hospital's Rule to 0 × ∞ or ∞ − ∞ directly without converting to 0/0 or ∞/∞.",
        correction: "Always rewrite into fraction form 0/0 or ∞/∞ first before differentiating numerator and denominator."
      },
      {
        mistake: "Assuming |f(x)| is non-differentiable whenever f(x) = 0.",
        correction: "If f(a) = 0 AND f'(a) = 0 (like f(x) = x²), then |x²| = x² IS smooth and differentiable at x = 0."
      },
    ],
  },
  {
    id: "note_math_binomial_theorem",
    chapter: "Binomial Theorem & Mathematical Induction",
    subject: "Mathematics",
    exams: ["MHT_CET", "JEE_MAIN"],
    title: "General Term, Middle Term, Numerically Greatest Term & Binomial Identities",
    summary:
      "Covers Pascal's triangle coefficients, general term T_(r+1), independent term finding tricks, remainder/divisibility problems, binomial sums, and negative/fractional index expansions.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "In (x + a)ⁿ (n ∈ ℕ), there are (n + 1) terms and the general term is T_(r+1) = ⁿC_r x^(n−r) a^r.",
      "Sum of all binomial coefficients C₀ + C₁ + ... + Cₙ = 2ⁿ; Sum of even-indexed = Sum of odd-indexed = 2^(n−1).",
      "Middle term: 1 middle term T_(n/2 + 1) when n is EVEN; 2 middle terms T_((n+1)/2) and T_((n+3)/2) when n is ODD.",
      "Divisibility remainder problems reduce bases cleanly to (kM ± 1)ⁿ using modular congruence.",
    ],
    sections: [
      {
        title: "1. General Term & Shortcuts for Specific Powers",
        points: [
          "Term independent of x in (a x^p + b / x^q)ⁿ occurs at r = (n p) / (p + q).",
          "General coefficient of x^k in (a x^p + b / x^q)ⁿ occurs at r = (n p − k) / (p + q).",
          "k-th term from the END in (x + a)ⁿ = (n − k + 2)-th term from the beginning.",
          "Number of terms in multinomial (x₁ + x₂ + ... + x_k)ⁿ is ^(n + k − 1)C_(k − 1).",
        ],
        keyFormula: "T_(r+1) = ⁿC_r x^(n−r) a^r | x^k index r = (np − k)/(p + q)",
      },
      {
        title: "2. Numerically Greatest Term & Coefficient Series",
        points: [
          "To find numerically greatest term in (1 + x)ⁿ: Compute m = (n + 1)|x| / (1 + |x|). If m is integer, T_m and T_(m+1) tie; else T_([m]+1) is greatest.",
          "C₀² + C₁² + C₂² + ... + Cₙ² = ²ⁿC_n = (2n)! / (n!)².",
          "C₁ + 2C₂ + 3C₃ + ... + n Cₙ = n · 2^(n−1).",
          "C₀ − C₁ + C₂ − ... + (−1)ⁿ Cₙ = 0.",
        ],
        keyFormula: "Σ (ⁿC_r)² = ²ⁿC_n | Σ r · ⁿC_r = n · 2^(n−1)",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Term Independent of x",
        problem: "Find the term independent of x in the expansion of (x² − 1/x)⁹.",
        solutionSteps: [
          "Here p = 2, q = 1, n = 9, k = 0.",
          "Use shortcut: r = (np) / (p + q) = (9 × 2) / (2 + 1) = 18 / 3 = 6.",
          "T₇ = ⁹C₆ (x²)³ (−1/x)⁶ = ⁹C₃ × (+1) = (9 × 8 × 7) / (3 × 2 × 1) = 84.",
        ],
        answer: "84",
      },
    ],
    keyFormulasTable: [
      { name: "General Term", formula: "T_(r+1) = ⁿC_r x^(n−r) a^r", description: "(r+1)th term in (x+a)ⁿ" },
      { name: "Independent Term Index", formula: "r = np / (p + q)", description: "For (ax^p + b/x^q)ⁿ" },
      { name: "Sum of Squares", formula: "Σ (ⁿC_r)² = ²ⁿC_n", description: "Identity via (1+x)ⁿ(x+1)ⁿ" },
      { name: "Any-Index Expansion", formula: "(1 + x)ⁿ = 1 + nx + n(n−1)x²/2! + ...", description: "Valid for |x| < 1 when n ∉ ℕ" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Getting non-integer r from r = (np − k)/(p+q) and rounding off.",
        correction: "If r is NOT a non-negative integer ≤ n, that power x^k does NOT exist in the expansion (coefficient = 0)."
      },
      {
        mistake: "Ignoring negative sign in second term a when evaluating coefficients.",
        correction: "Include (−1)^r properly when expanding (x − a)ⁿ."
      },
    ],
  },
  {
    id: "note_math_statistics_reasoning",
    chapter: "Statistics, Dispersion & Mathematical Reasoning",
    subject: "Mathematics",
    exams: ["MHT_CET", "JEE_MAIN"],
    title: "Mean, Variance, Standard Deviation, Combined Variance & Truth Tables",
    summary:
      "Fast scoring rules for Mean, Median, Mode, Mean Deviation, Variance (σ²), Standard Deviation (σ), scaling/shifting invariants, plus Logic Truth Tables and Tautologies.",
    highYieldWeightage: "Medium",
    coreTheoryOverview: [
      "Variance σ² = (1/n) Σ x_i² − (x̄)² measures average squared spread; Standard Deviation σ = √σ² always shares units with data.",
      "Adding or subtracting a constant k to all observations shifts the Mean by k, while Variance and SD remain UNCHANGED.",
      "Multiplying every observation by constant c multiplies Mean AND SD by |c|, and multiplies Variance by c².",
      "Negation of implication ¬(p → q) is logically equivalent to (p ∧ ¬q) — one of JEE/CET's most repeated reasoning questions.",
    ],
    sections: [
      {
        title: "1. Central Tendency & Measures of Dispersion",
        points: [
          "Empirical relation: Mode = 3 Median − 2 Mean.",
          "Variance of first n natural numbers (1, 2, ..., n): σ² = (n² − 1) / 12.",
          "Combined mean of two groups: x̄ = (n₁x̄₁ + n₂x̄₂) / (n₁ + n₂).",
          "Combined variance: σ² = [ n₁(σ₁² + d₁²) + n₂(σ₂² + d₂²) ] / (n₁ + n₂), where d₁ = x̄₁ − x̄, d₂ = x̄₂ − x̄.",
          "Coefficient of Variation (CV) = (σ / x̄) × 100% (lower CV = more consistent!).",
        ],
        keyFormula: "σ² = (Σx_i²/n) − x̄² | Var(1..n) = (n²−1)/12 | Var(ax + b) = a² Var(x)",
      },
      {
        title: "2. Mathematical Reasoning & Boolean Identities",
        points: [
          "Implication p → q ≡ ¬p ∨ q ≡ ¬q → ¬p (Contrapositive is ALWAYS logically equivalent to original statement!).",
          "Converse of p → q is q → p; Inverse is ¬p → ¬q.",
          "De Morgan's Laws: ¬(p ∧ q) ≡ ¬p ∨ ¬q and ¬(p ∨ q) ≡ ¬p ∧ ¬q.",
          "Quantifier negations: ¬(∀x, P(x)) ≡ ∃x, ¬P(x).",
        ],
        keyFormula: "p → q ≡ ¬p ∨ q | ¬(p → q) ≡ p ∧ ¬q | Contrapositive(p→q) = ¬q → ¬p",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Effect of Linear Transformation on Variance",
        problem: "The variance of 20 observations is 5. If each observation is multiplied by 2 and then increased by 10, find the new variance.",
        solutionSteps: [
          "New variable y_i = 2 x_i + 10 (a = 2, b = 10).",
          "Adding 10 does not change variance; multiplying by 2 scales variance by a² = 2² = 4.",
          "New variance = 4 × 5 = 20.",
        ],
        answer: "20",
      },
    ],
    keyFormulasTable: [
      { name: "Variance Formula", formula: "σ² = (Σx_i²)/n − x̄²", description: "Fast computation formula" },
      { name: "First n Naturals Variance", formula: "σ² = (n² − 1) / 12", description: "Mean = (n+1)/2" },
      { name: "Transformation Rule", formula: "Var(ax + b) = a² Var(x)", description: "Origin shift b has zero effect on SD/Var" },
      { name: "Negation of Implication", formula: "¬(p → q) ≡ p ∧ ¬q", description: "Most frequent reasoning MCQ" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Forgetting to square the scaling constant 'a' when calculating new variance.",
        correction: "SD multiplies by |a|, whereas VARIANCE multiplies by a²."
      },
      {
        mistake: "Confusing Converse (q → p) with Contrapositive (¬q → ¬p).",
        correction: "Only the Contrapositive is equivalent to p → q; Converse is NOT equivalent."
      },
    ],
  },
  {
    id: "note_math_area_curves",
    chapter: "Application of Integrals & Area Under Curves",
    subject: "Mathematics",
    exams: ["MHT_CET", "JEE_MAIN"],
    title: "Bounded Regions, Symmetry Tricks & Standard Parabola/Ellipse Areas",
    summary:
      "Essential shortcuts for quickly finding area bounded by lines, circles, parabolas, ellipses, and trigonometric curves using standard integration and geometry formulas.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Area bounded by y = f(x), x-axis, x = a, x = b is always ∫ |f(x)| dx (use absolute value where curve crosses below the axis!).",
      "Always sketch a quick rough curve and find intersection points first to choose vertical strip (dx) vs horizontal strip (dy).",
      "Four standard parabola shortcuts eliminate lengthy integration in MHT-CET & JEE Main.",
      "Symmetry about x-axis, y-axis, or origin halves/quarters integration effort.",
    ],
    sections: [
      {
        title: "1. Standard Area Shortcuts (Exam Time-Savers)",
        points: [
          "Area enclosed by ellipse x²/a² + y²/b² = 1 is π a b (Circle r = a has π a²).",
          "Area bounded between parabola y² = 4ax and its latus rectum (x = a) is (8 / 3) a².",
          "Area bounded between parabola y² = 4ax and line y = m x is (8 a²) / (3 m³).",
          "Area bounded between two orthogonal parabolas y² = 4ax and x² = 4by is (16 a b) / 3.",
          "Area of one arch of y = sin x or y = cos x (0 to π) is 2 sq. units.",
        ],
        keyFormula: "y²=4ax & x²=4by => 16ab/3 | y²=4ax & y=mx => 8a²/(3m³) | Ellipse = πab",
      },
      {
        title: "2. Area Between Curves & Modulus Regions",
        points: [
          "Area between upper curve y = f(x) and lower curve y = g(x) on [a, b]: A = ∫_a^b [f(x) − g(x)] dx.",
          "Region |x| + |y| = a forms a square of side √2 a, whose total area is 2 a².",
          "Curve |x|/a + |y|/b = 1 encloses a rhombus of area 2 a b.",
          "Area bounded by y = |x − c|, x = a, x = b can be evaluated directly as sum of two right triangles: (1/2) base × height!",
        ],
        keyFormula: "Area(|x|/a + |y|/b ≤ 1) = 2ab | Arch of sin x = 2 sq. units",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Area Between Two Parabolas",
        problem: "Find the area bounded between y² = 4x and x² = 4y.",
        solutionSteps: [
          "Compare with y² = 4ax and x² = 4by => a = 1, b = 1.",
          "Apply the standard two-parabola area formula: Area = (16 a b) / 3.",
          "Substitute a = 1, b = 1 => Area = 16 / 3 sq. units.",
        ],
        answer: "16 / 3 sq. units",
      },
    ],
    keyFormulasTable: [
      { name: "Two Parabolas Area", formula: "A = 16 a b / 3", description: "Enclosed by y² = 4ax and x² = 4by" },
      { name: "Parabola & Chord y=mx", formula: "A = 8 a² / (3 m³)", description: "Enclosed by y² = 4ax and line y = mx" },
      { name: "Ellipse Total Area", formula: "A = π a b", description: "Standard ellipse x²/a² + y²/b² = 1" },
      { name: "Rhombus Area", formula: "A = 2 a b", description: "Enclosed by |x|/a + |y|/b = 1" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Integrating ∫_0^(2π) sin x dx and getting 0 instead of 4 for total area.",
        correction: "Area is always positive; split at zero crossings: ∫ |sin x| dx = 2 + 2 = 4 sq. units."
      },
      {
        mistake: "Using y-limits with dx strip instead of converting limits to x-values.",
        correction: "Integration variable and limits must ALWAYS match: dx uses x-limits; dy uses y-limits."
      },
    ],
  },

  // ================= BIOLOGY (5 NEW COMPREHENSIVE CHAPTERS) =================
  {
    id: "note_bio_morphology_plants",
    chapter: "Morphology of Flowering Plants",
    subject: "Biology",
    exams: ["NEET", "MHT_CET"],
    title: "Root, Stem, Leaf Modifications, Inflorescence, Aestivation & Plant Families",
    summary:
      "Line-by-line NCERT summary of root zones, stem/leaf modifications, phyllotaxy, racemose vs cymose, flower symmetry, ovary position, placentation, and Fabaceae/Solanaceae/Liliaceae formulas.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Regions of root from apex upwards: Root cap -> Meristematic zone -> Elongation zone -> Maturation zone (where root hairs form).",
      "Modified stems: Tendrils (cucumber, watermelon), Thorns (Citrus, Bougainvillea), Phylloclade (Opuntia flat, Euphorbia cylindrical), Underground tubers/rhizomes (potato, ginger).",
      "Flower symmetry: Actinomorphic (radial: Mustard, Datura, Chilli); Zygomorphic (bilateral: Pea, Gulmohar, Bean, Cassia); Asymmetric (Canna).",
      "Ovary position: Hypogynous/Superior (Mustard, China rose, Brinjal); Perigynous/Half-inferior (Plum, Rose, Peach); Epigynous/Inferior (Guava, Cucumber, Ray florets of Sunflower).",
    ],
    sections: [
      {
        title: "1. Phyllotaxy, Aestivation & Placentation",
        points: [
          "Phyllotaxy: Alternate (China rose, Mustard, Sunflower), Opposite (Calotropis, Guava), Whorled (Alstonia).",
          "Aestivation: Valvate (Calotropis), Twisted (China rose, Lady's finger, Cotton), Imbricate (Cassia, Gulmohar), Vexillary/Papilionaceous (Pea, Bean — Standard + 2 Wings + 2 Keel).",
          "Stamen attachment: Epipetalous (Brinjal), Epiphyllous (Lily), Monoadelphous (China rose), Diadelphous (Pea), Polyadelphous (Citrus).",
          "Placentation: Marginal (Pea), Axile (China rose, Tomato, Lemon), Parietal (Mustard, Argemone), Free central (Dianthus, Primrose), Basal (Sunflower, Marigold).",
        ],
        keyFormula: "Vexillary = 1 Standard + 2 Wings + 2 fused Keel | False septum (replum) = Parietal (Mustard)",
      },
      {
        title: "2. Fruits, Seeds & NCERT Key Plant Families",
        points: [
          "Drupe develops from monocarpellary superior ovary and is 1-seeded (Mango: fleshy edible mesocarp; Coconut: fibrous mesocarp).",
          "Dicot non-endospermic seeds: Pea, Bean, Gram; Dicot endospermic: Castor; Monocot endospermic: Maize/Wheat (aleurone layer = proteinaceous, 3n); Non-endospermic monocot: Orchids.",
          "Solanaceae (Potato family): ⊕ ⚥ K_(5) C_(5)∩A_5 G_(2) (swollen placenta, oblique ovary, persistent calyx).",
          "Brassicaceae (Mustard family): ⊕ ⚥ K_(2+2) C_4 A_(2+4) G_(2) (tetradynamous stamens, parietal placentation).",
        ],
        keyFormula: "Solanaceae: C(5)─A5 (epipetalous), G(2) superior | Liliaceae: P(3+3)─A3+3",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Inferior Ovary Identification",
        problem: "Select the group of plants that ALL possess an epigynous flower with an inferior ovary.",
        solutionSteps: [
          "Recall NCERT epigynous examples: Guava, Cucumber, and Ray florets of Sunflower.",
          "Plum, Peach, Rose are perigynous (half-inferior), while Mustard and Brinjal are hypogynous (superior).",
        ],
        answer: "Guava, Cucumber, and Ray florets of Sunflower",
      },
    ],
    keyFormulasTable: [
      { name: "Vexillary Corolla", formula: "1 + 2 + (2)", description: "Standard, 2 Wings, 2 fused Keel petals (Fabaceae)" },
      { name: "Epipetalous Stamens", formula: "C(5)─A5", description: "Stamens fused with petals in Solanaceae" },
      { name: "Tetradynamous", formula: "A_(2+4)", description: "2 outer short + 4 inner long stamens (Mustard)" },
      { name: "Monocot Scutellum", formula: "Single shield cotyledon", description: "Shield-shaped cotyledon in grass family" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Classifying Rose, Plum, Peach as having an inferior ovary.",
        correction: "Rose, Plum, and Peach are PERIGYNOUS (half-inferior ovary); true inferior ovaries occur in Guava, Cucumber, and Sunflower ray florets."
      },
      {
        mistake: "Calling Thorns of Citrus leaf modifications.",
        correction: "Citrus and Bougainvillea thorns are axillary STEM modifications, whereas Opuntia spines are LEAF modifications."
      },
    ],
  },
  {
    id: "note_bio_anatomy_plants",
    chapter: "Anatomy of Flowering Plants",
    subject: "Biology",
    exams: ["NEET", "MHT_CET"],
    title: "Meristems, Complex Tissues (Xylem/Phloem), Vascular Bundles & Secondary Growth",
    summary:
      "High-yield NCERT guide covering parenchyma/collenchyma/sclerenchyma, xylem/phloem elements, stomatal apparatus, dicot vs monocot root/stem/leaf anatomy, and cambial secondary growth.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Apical and intercalary meristems are primary; Fascicular vascular cambium, interfascicular cambium, and cork cambium (phellogen) are secondary lateral meristems.",
      "Collenchyma provides flexible mechanical strength in young dicot stems (pectin-cellulose corner thickenings); Sclerenchyma consists of dead lignified cells (fibres & sclereids).",
      "Roots show EXARCH radial xylem (protoxylem towards periphery), whereas stems show ENDARCH conjoint xylem (protoxylem towards pith).",
      "Dicot stems have open vascular bundles (cambium present) arranged in a ring; Monocot stems have closed vascular bundles scattered with bundle sheath.",
    ],
    sections: [
      {
        title: "1. Simple & Complex Plant Tissues",
        points: [
          "Phloem in angiosperms: Sieve tube elements (mature cells LACK nucleus!), companion cells (nucleated, control sieve tubes), phloem parenchyma (absent in monocots!), phloem fibres (bast fibres = jute, flax, hemp).",
          "Gymnosperms lack vessels in xylem and lack sieve tubes/companion cells (possess albuminous cells and sieve cells instead).",
          "Stomatal apparatus = Stomatal aperture + Guard cells (bean-shaped in dicots, dumb-bell shaped in grasses) + Subsidiary cells.",
          "Epidermal hairs: Root hairs are ALWAYS unicellular; Stem trichomes are usually multicellular.",
        ],
        keyFormula: "Root = Radial & Exarch | Stem = Conjoint & Endarch | Dicot = Open | Monocot = Closed",
      },
      {
        title: "2. Dicot vs Monocot Anatomy & Secondary Growth",
        points: [
          "Casparian strips (waxy suberin) occur on endodermis of roots; Bulliform cells (large, empty, colourless) occur on adaxial epidermis of grass leaves to minimize water loss.",
          "Dicot root: 2–4 xylem/phloem patches, small pith, secondary growth present; Monocot root: >6 (polyarch) xylem bundles, large pith, no secondary growth.",
          "Spring wood (early wood: lighter, wider vessels) + Autumn wood (late wood: darker, narrower vessels) together form ONE annual ring.",
          "Periderm = Phellem (Cork, suberized) + Phellogen (Cork cambium) + Phelloderm (Secondary cortex).",
        ],
        keyFormula: "Periderm = Phellem + Phellogen + Phelloderm | Heartwood = dead, non-conducting, resistant",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Identifying Guard Cell Shape & Leaf Venation",
        problem: "A plant shows scattered closed vascular bundles in its stem and lacks phloem parenchyma. What type of guard cells does its leaf possess?",
        solutionSteps: [
          "Scattered closed vascular bundles and absence of phloem parenchyma are hallmarks of Monocots (grasses).",
          "In grasses/monocots, stomatal guard cells are dumb-bell shaped rather than kidney/bean-shaped.",
        ],
        answer: "Dumb-bell shaped guard cells",
      },
    ],
    keyFormulasTable: [
      { name: "Root Xylem Arrangement", formula: "Radial + Exarch", description: "Protoxylem outside, metaxylem inside" },
      { name: "Stem Xylem Arrangement", formula: "Conjoint + Endarch", description: "Protoxylem inside near pith" },
      { name: "Periderm Components", formula: "Phellem + Phellogen + Phelloderm", description: "Outer protective bark tissues" },
      { name: "Grass Guard Cells", formula: "Dumb-bell shaped", description: "With bulliform water-curl cells on upper epidermis" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Thinking heartwood conducts water because it is in the center.",
        correction: "Heartwood (duramen) is plugged with tannins/resins and provides ONLY mechanical support; Sapwood (alburnum) conducts water and minerals."
      },
      {
        mistake: "Stating lenticels can open and close like stomata.",
        correction: "Lenticels are permanently open lens-shaped pores on woody bark for gas exchange."
      },
    ],
  },
  {
    id: "note_bio_animal_tissues_frog",
    chapter: "Structural Organisation in Animals (Tissues, Cockroach & Frog)",
    subject: "Biology",
    exams: ["NEET", "MHT_CET"],
    title: "Epithelial, Connective, Muscular, Neural Tissues + Cockroach & Rana tigrina",
    summary:
      "Focused NCERT notes on simple/compound epithelia, cell junctions (tight, adhering, gap), connective tissues, and complete anatomy of Cockroach (Periplaneta) and Frog (Rana tigrina).",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Squamous epithelium lines alveoli and Bowman's capsule (diffusion); Cuboidal with microvilli lines PCT; Ciliated lines bronchioles & fallopian tubes.",
      "Three cell junctions in epithelium: Tight (stop leaking), Adhering (cement neighbours), and Gap junctions (rapid ion/cytoplasmic communication).",
      "Cockroach (Periplaneta americana): Open blood vascular system (haemolymph colourless), 10 pairs of spiracles, Malpighian tubules (excretion, uricotelic), mosaic vision via 2000 ommatidia/eye.",
      "Frog (Rana tigrina): Ureotelic amphibian, 3-chambered heart (2 atria + 1 ventricle) with sinus venosus & conus arteriosus, cutaneous/buccopharyngeal/pulmonary respiration.",
    ],
    sections: [
      {
        title: "1. Animal Tissues & Junctions",
        points: [
          "Dense regular connective tissue: Tendons (muscle to bone) and Ligaments (bone to bone); Dense irregular occurs in skin.",
          "Cartilage matrix (chondrin, chondrocytes in lacunae) is solid and pliable; Bone matrix is hard with calcium salts & collagen.",
          "Skeletal muscles are striated & voluntary; Smooth muscles are fusiform, non-striated & involuntary; Cardiac muscles are branched, striated & possess intercalated discs (gap junctions).",
          "Neuroglial cells make up more than 50% of neural tissue volume and protect/support neurons.",
        ],
        keyFormula: "Tendon = Muscle–Bone | Ligament = Bone–Bone | Cardiac = Striated + Branched + Intercalated discs",
      },
      {
        title: "2. Cockroach & Frog Exam Checkpoints",
        points: [
          "Cockroach: Body divided into Head (6 fused segments), Thorax (3 segments: pro, meso, meta), Abdomen (10 segments); Crop stores food, Gizzard (proventriculus) has 6 chitinous teeth for grinding.",
          "Cockroach hepatic caeca = 6–8 blind tubules at foregut-midgut junction; Malpighian tubules = 100–150 yellow filaments at midgut-hindgut junction.",
          "Male cockroach has BOTH anal cerci (10th segment, in both sexes!) AND anal styles (9th sternum, ONLY in males).",
          "Frog (Rana tigrina): Sexual dimorphism — males have vocal sacs and nuptial/copulatory pad on first digit of forelimb; 10 pairs of cranial nerves; RBCs are nucleated and oval.",
        ],
        keyFormula: "Male Cockroach = Anal styles present | Frog Heart = 3 chambers, nucleated RBCs, 10 cranial nerves",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Identifying Male vs Female Cockroach",
        problem: "Which anatomical feature reliably distinguishes an adult male Periplaneta americana from an adult female?",
        solutionSteps: [
          "Anal cerci (pair of jointed filamentous structures on the 10th segment) are present in BOTH male and female cockroaches.",
          "Short thread-like anal styles on the 9th sternum are present ONLY in male cockroaches.",
        ],
        answer: "Presence of anal styles on the 9th sternum in males",
      },
    ],
    keyFormulasTable: [
      { name: "Cockroach Grinding Organ", formula: "Gizzard (6 chitinous teeth)", description: "Located at end of foregut" },
      { name: "Cockroach Excretion", formula: "100–150 Malpighian tubules", description: "Uricotelic (uric acid excretion)" },
      { name: "Frog Heart", formula: "2 Atria + 1 Ventricle", description: "Mixed blood pumped through conus arteriosus" },
      { name: "Cardiac Cell Junctions", formula: "Intercalated Discs", description: "Communication junctions enabling synchronous beat" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Saying anal cerci are found only in male cockroaches.",
        correction: "Anal CERCI exist in BOTH sexes (10th segment); Anal STYLES exist ONLY in males (9th segment)."
      },
      {
        mistake: "Thinking frog RBCs are enucleated like human RBCs.",
        correction: "Frog erythrocytes (RBCs) are oval, biconvex, and NUCLEATED containing haemoglobin."
      },
    ],
  },
  {
    id: "note_bio_breathing_gases",
    chapter: "Breathing & Exchange of Gases",
    subject: "Biology",
    exams: ["NEET", "MHT_CET"],
    title: "Respiratory Volumes & Capacities, Oxygen Dissociation Curve & CO₂ Transport",
    summary:
      "Complete human respiratory physiology: Mechanics of inspiration/expiration, Tidal/IRV/ERV/RV & VC values, partial pressure gradients, Bohr & Haldane effects, and disorders.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Inspiration is an active process requiring contraction of diaphragm (flattens) and external intercostal muscles (ribs lift up/out), reducing intrapulmonary pressure below atmospheric.",
      "Standard adult respiratory volumes: TV = 500 mL, IRV = 2500–3000 mL, ERV = 1000–1100 mL, RV = 1100–1200 mL.",
      "Oxygen–Haemoglobin dissociation curve is SIGMOID: shifts RIGHT (enhances O₂ unloading) with ↑pCO₂, ↑H⁺ (low pH), ↑2,3-BPG, and ↑Temperature (Bohr Effect).",
      "Carbon dioxide is transported mainly (~70%) as Bicarbonate ions (HCO₃⁻) via Carbonic Anhydrase inside RBCs, ~20–25% as carbamino-haemoglobin, and ~7% dissolved in plasma.",
    ],
    sections: [
      {
        title: "1. Pulmonary Volumes & Capacities",
        points: [
          "Inspiratory Capacity (IC) = TV + IRV ≈ 3000–3500 mL.",
          "Expiratory Capacity (EC) = TV + ERV ≈ 1500–1600 mL.",
          "Functional Residual Capacity (FRC) = ERV + RV ≈ 2100–2300 mL.",
          "Vital Capacity (VC) = ERV + TV + IRV = TLC − RV ≈ 3500–4500 mL.",
          "Total Lung Capacity (TLC) = RV + ERV + TV + IRV ≈ 5000–6000 mL (RV cannot be measured by simple spirometer!).",
        ],
        keyFormula: "VC = TV + IRV + ERV | FRC = ERV + RV | TLC = VC + RV",
      },
      {
        title: "2. Gas Exchange, Regulation & Disorders",
        points: [
          "Partial pressures (mm Hg): pO₂ = 104 (Alveoli) -> 95 (Oxygenated blood) -> 40 (Tissues); pCO₂ = 45 (Tissues) -> 40 (Alveoli).",
          "Each Hb molecule carries max 4 O₂ molecules; 100 mL oxygenated blood delivers ~5 mL O₂ to tissues normally (and 100 mL deoxygenated blood delivers ~4 mL CO₂ to alveoli).",
          "Respiratory Rhythm Centre is in MEDULLA; Pneumotaxic centre in PONS moderates (shortens) inspiration duration.",
          "Disorders: Emphysema (alveolar walls damaged by cigarette smoking, surface area ↓), Asthma (bronchi/bronchioles inflammation & wheezing), Occupational fibrosis.",
        ],
        keyFormula: "97% O₂ by RBCs + 3% plasma | 70% CO₂ as HCO₃⁻ + 20-25% HbCO₂ + 7% plasma",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Vital Capacity Computation",
        problem: "If a student's Tidal Volume = 500 mL, ERV = 1100 mL, RV = 1200 mL, and IRV = 2800 mL, find their Vital Capacity and Functional Residual Capacity.",
        solutionSteps: [
          "Vital Capacity (VC) = TV + IRV + ERV = 500 + 2800 + 1100 = 4400 mL (exclude RV!).",
          "Functional Residual Capacity (FRC) = ERV + RV = 1100 + 1200 = 2300 mL.",
        ],
        answer: "VC = 4400 mL, FRC = 2300 mL",
      },
    ],
    keyFormulasTable: [
      { name: "Vital Capacity", formula: "VC = ERV + TV + IRV", description: "Max air exhaled after forced inspiration" },
      { name: "FRC", formula: "FRC = ERV + RV", description: "Air left in lungs after normal expiration" },
      { name: "Bicarbonate Reaction", formula: "CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻", description: "Catalyzed by Carbonic Anhydrase in RBCs" },
      { name: "Chloride Shift", formula: "HCO₃⁻ out ↔ Cl⁻ in (RBC)", description: "Hamburger phenomenon at tissue capillaries" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Including Residual Volume inside Vital Capacity.",
        correction: "Vital Capacity NEVER includes RV (residual volume always remains inside lungs and cannot be measured by spirometry)."
      },
      {
        mistake: "Shifting the O₂ dissociation curve LEFT when CO₂ increases.",
        correction: "High CO₂, acidity (low pH), and high temperature shift the curve RIGHT to promote oxygen release to active tissues."
      },
    ],
  },
  {
    id: "note_bio_endocrine_system",
    chapter: "Chemical Coordination & Endocrine Integration",
    subject: "Biology",
    exams: ["NEET", "MHT_CET"],
    title: "Hypothalamus, Pituitary, Thyroid, Adrenal, Pancreas Hormones & Mechanism",
    summary:
      "Line-by-line NCERT endocrine system guide: Hormone chemical nature, hypothalamic-pituitary axis, thyroid/parathyroid calcium balance, adrenal cortex/medulla, islets of Langerhans, and intracellular receptors.",
    highYieldWeightage: "High",
    coreTheoryOverview: [
      "Hypothalamus regulates the anterior pituitary via portal blood vessels (GnRH, TRH, Somatostatin) and directly synthesizes Oxytocin & ADH (Vasopressin) released by posterior pituitary.",
      "Peptide/protein hormones (Insulin, Glucagon, Pituitary hormones) act via membrane-bound receptors and second messengers (cAMP, IP₃, Ca²⁺).",
      "Steroid hormones (Cortisol, Aldosterone, Estrogen, Testosterone) and Iodothyronines (T₃/T₄) enter target cells and bind intracellular/nuclear receptors directly altering gene expression.",
      "Antagonistic pairs regulate homeostasis: Insulin vs Glucagon (glucose) and Calcitonin vs PTH (blood calcium).",
    ],
    sections: [
      {
        title: "1. Pituitary, Pineal, Thyroid & Calcium Regulators",
        points: [
          "Growth Hormone hypersecretion: Gigantism (children), Acromegaly (adults); ADH deficiency causes Diabetes Insipidus (water loss without glucosuria).",
          "Pineal gland secretes Melatonin (maintains 24-hour diurnal/sleep-wake rhythm and influences menstrual cycle/pigmentation).",
          "Thyroid (T₃/T₄) regulates BMR, RBC formation, water-electrolyte balance; Hypothyroidism causes cretinism in children and goitre/myxedema in adults.",
          "Thyrocalcitonin (TCT, peptide from thyroid) LOWERS blood Ca²⁺; Parathyroid Hormone (PTH) INCREASES blood Ca²⁺ (hypercalcemic).",
        ],
        keyFormula: "PTH raises blood Ca²⁺ | TCT lowers blood Ca²⁺ | Melatonin = 24-hr biological clock",
      },
      {
        title: "2. Adrenal, Pancreas, Heart/Kidney & Hormone Mechanisms",
        points: [
          "Adrenal cortex layers (outside to inside — GFR): Zona glomerulosa (Aldosterone), Zona fasciculata (Cortisol — anti-inflammatory & suppresses immune response), Zona reticularis (Androgens).",
          "Adrenal medulla secretes emergency catecholamines (Adrenaline & Noradrenaline — fight or flight).",
          "Pancreatic Islets of Langerhans: α-cells secrete Glucagon (hyperglycemic); β-cells secrete Insulin (hypoglycemic).",
          "Non-endocrine organ hormones: Atrial Natriuretic Factor (ANF from heart wall -> vasodilation, lowers BP), Erythropoietin (JG cells of kidney -> RBC production), CCK/Secretin/GIP (GI tract).",
        ],
        keyFormula: "GFR Layers: Glomerulosa (Mineralocorticoids) -> Fasciculata (Glucocorticoids) -> Reticularis (Sex corticoids)",
      },
    ],
    solvedExamples: [
      {
        title: "Solved Example 1: Matching Second Messenger vs Nuclear Receptor Hormones",
        problem: "Which hormone among Insulin, Epinephrine, Glucagon, and Cortisol regulates gene expression directly inside the nucleus?",
        solutionSteps: [
          "Insulin, Glucagon (peptides), and Epinephrine (amino acid derivative) are water-soluble and bind surface membrane receptors generating second messengers (e.g., cAMP).",
          "Cortisol is a lipid-soluble steroid hormone that crosses the plasma membrane to bind intracellular/nuclear receptors.",
        ],
        answer: "Cortisol",
      },
    ],
    keyFormulasTable: [
      { name: "Blood Ca²⁺ Pair", formula: "PTH (↑ Ca²⁺) vs TCT (↓ Ca²⁺)", description: "Antagonistic mineral homeostasis" },
      { name: "Blood Glucose Pair", formula: "Glucagon (↑) vs Insulin (↓)", description: "Secreted by α and β islet cells" },
      { name: "Second Messengers", formula: "cAMP, IP₃, Ca²⁺", description: "Activated by membrane-bound peptide receptors" },
      { name: "Emergency Hormones", formula: "Adrenaline & Noradrenaline", description: "Heart rate, alertness, glycogenolysis ↑" },
    ],
    commonMistakesToAvoid: [
      {
        mistake: "Saying Posterior Pituitary (Neurohypophysis) synthesizes Oxytocin and Vasopressin.",
        correction: "Both Oxytocin and ADH are SYNTHESIZED in the Hypothalamus and only stored/released by the posterior pituitary."
      },
      {
        mistake: "Confusing Diabetes Mellitus with Diabetes Insipidus.",
        correction: "Diabetes Mellitus is Insulin deficiency (sugar in urine); Diabetes Insipidus is ADH deficiency (excess dilute urine without sugar)."
      },
    ],
  },
];
