import { Question, ExamType, SubjectType, DifficultyLevel } from "../types";
import {
  generateProceduralQuestions as engineGenerateProcedural,
  normalizeQuestionSignature,
} from "./proceduralQuestionEngine";

interface VariedTemplate {
  chapter: string;
  topic: string;
  gen: (i: number) => {
    textEn: string;
    options: [string, string, string, string];
    correct: number;
    formula: string;
    explanationEn: string;
  };
}

const EXTRA_MATH_TEMPLATES: VariedTemplate[] = [
  {
    chapter: "Differentiation & Applications of Derivatives",
    topic: "Derivative of Polynomial & Tangent Slope",
    gen: (i) => {
      const a = 2 + (i % 5);
      const b = 3 + ((i * 2) % 7);
      const x = 1 + (i % 4);
      const ans = 2 * a * x + b;
      return {
        textEn: `Find the slope of the tangent to the curve y = ${a}x² + ${b}x + 5 at x = ${x}:`,
        options: [`${ans}`, `${ans + a}`, `${ans - b}`, `${a * x + b}`],
        correct: 0,
        formula: "Slope = dy/dx = 2ax + b",
        explanationEn: `Differentiating y = ${a}x² + ${b}x + 5 gives dy/dx = ${2 * a}x + ${b}. At x = ${x}, slope = ${2 * a}(${x}) + ${b} = ${ans}.`,
      };
    },
  },
  {
    chapter: "Matrices & Determinants",
    topic: "2x2 Determinant Evaluation",
    gen: (i) => {
      const a = 2 + (i % 5);
      const b = 1 + ((i * 3) % 4);
      const c = 1 + (i % 4);
      const d = 4 + (i % 5);
      const det = a * d - b * c;
      return {
        textEn: `Evaluate the determinant of matrix A = [[${a}, ${b}], [${c}, ${d}]]:`,
        options: [`${det}`, `${det + 3}`, `${det - 2}`, `${a * d + b * c}`],
        correct: 0,
        formula: "|A| = ad - bc",
        explanationEn: `|A| = (${a})(${d}) - (${b})(${c}) = ${a * d} - ${b * c} = ${det}.`,
      };
    },
  },
  {
    chapter: "Vectors & 3D Geometry",
    topic: "Dot Product & Magnitude",
    gen: (i) => {
      const x1 = 1 + (i % 4);
      const y1 = 2 + (i % 3);
      const x2 = 3 + (i % 5);
      const y2 = 1 + ((i * 2) % 4);
      const dot = x1 * x2 + y1 * y2 + 2;
      return {
        textEn: `Find the dot product a · b for vectors a = ${x1}i + ${y1}j + 2k and b = ${x2}i + ${y2}j + k:`,
        options: [`${dot}`, `${dot + 4}`, `${Math.max(1, dot - 3)}`, `${x1 * x2}`],
        correct: 0,
        formula: "a · b = a₁b₁ + a₂b₂ + a₃b₃",
        explanationEn: `a · b = (${x1})(${x2}) + (${y1})(${y2}) + (2)(1) = ${x1 * x2} + ${y1 * y2} + 2 = ${dot}.`,
      };
    },
  },
  {
    chapter: "Probability & Binomial Distribution",
    topic: "Mean & Variance of Binomial Trials",
    gen: (i) => {
      const n = 12 + (i % 5) * 4;
      const mean = n / 2;
      const varVal = n / 4;
      return {
        textEn: `A fair coin is tossed ${n} times independently. What is the variance of the number of heads obtained?`,
        options: [`${varVal}`, `${mean}`, `${varVal + 2}`, `${n}`],
        correct: 0,
        formula: "Variance = n · p · q (for fair coin, p = q = 0.5)",
        explanationEn: `For a fair coin, p = 0.5 and q = 0.5. Variance = npq = ${n} × 0.5 × 0.5 = ${varVal}.`,
      };
    },
  },
  {
    chapter: "Limits, Continuity & Differentiability",
    topic: "Algebraic Rational Limit",
    gen: (i) => {
      const a = 2 + (i % 9);
      return {
        textEn: `Evaluate the limit: lim(x → ${a}) [(x² - ${a * a}) / (x - ${a})]:`,
        options: [`${2 * a}`, `${a}`, `${a * a}`, `0`],
        correct: 0,
        formula: "lim(x → a) (x² - a²)/(x - a) = 2a",
        explanationEn: `Factorizing x² - ${a * a} = (x - ${a})(x + ${a}) and canceling (x - ${a}) gives ${a} + ${a} = ${2 * a}.`,
      };
    },
  },
];

const EXTRA_BIO_CONCEPT_BANK: VariedTemplate[] = [
  {
    chapter: "Reproduction in Lower and Higher Plants",
    topic: "Double Fertilization & Endosperm Ploidy",
    gen: () => ({
      textEn: "In angiosperms, the primary endosperm nucleus (PEN) formed by triple fusion has which ploidy level?",
      options: ["Triploid (3n)", "Diploid (2n)", "Haploid (n)", "Tetraploid (4n)"],
      correct: 0,
      formula: "Male gamete (n) + Secondary nucleus (2n) -> PEN (3n)",
      explanationEn: "Triple fusion involves one haploid male gamete fusing with two polar nuclei (or diploid secondary nucleus), producing a triploid (3n) PEN.",
    }),
  },
  {
    chapter: "Molecular Basis of Inheritance",
    topic: "Genetic Code Start & Stop Codons",
    gen: () => ({
      textEn: "Which mRNA codon serves the dual role of initiating translation and coding for Methionine in eukaryotes?",
      options: ["AUG", "UAA", "UGA", "GUG"],
      correct: 0,
      formula: "Start Codon = AUG (Methionine); Stop Codons = UAA, UAG, UGA",
      explanationEn: "AUG acts as both the initiation codon and codes for Methionine; UAA, UAG, and UGA are non-sense termination codons.",
    }),
  },
  {
    chapter: "Human Physiology (Circulation, Digestion, Neural Control)",
    topic: "Cardiac Pacemaker & Sinoatrial Node",
    gen: () => ({
      textEn: "Which structure is known as the natural pacemaker of the human heart because it generates maximum action potentials per minute?",
      options: ["Sino-atrial node (SAN)", "Atrio-ventricular node (AVN)", "Bundle of His", "Purkinje fibres"],
      correct: 0,
      formula: "SAN intrinsic rate = 70–75 impulses/min",
      explanationEn: "The SAN located in the right upper corner of the right atrium initiates rhythmic cardiac excitation at ~72 beats/min.",
    }),
  },
  {
    chapter: "Plant Physiology (Photosynthesis, Respiration)",
    topic: "C4 Pathway First CO2 Acceptor",
    gen: () => ({
      textEn: "In C4 plants (such as maize and sugarcane), what is the primary CO₂ acceptor in mesophyll cells?",
      options: ["Phosphoenolpyruvate (PEP)", "RuBP (5C)", "Oxaloacetic acid (OAA)", "3-Phosphoglycerate (3-PGA)"],
      correct: 0,
      formula: "PEP (3C) + CO₂ --(PEPcase)--> OAA (4C)",
      explanationEn: "Mesophyll cells of C4 plants contain PEPcase enzyme, which fixes CO₂ onto 3-carbon PEP to form 4-carbon OAA.",
    }),
  },
  {
    chapter: "Cell Structure and Cell Division",
    topic: "Crossing Over in Meiosis I",
    gen: () => ({
      textEn: "Crossing over and genetic recombination between non-sister chromatids of homologous chromosomes takes place during:",
      options: ["Pachytene of Prophase I", "Zygotene of Prophase I", "Diplotene of Prophase I", "Metaphase II"],
      correct: 0,
      formula: "Zygotene (Synapsis) -> Pachytene (Crossing over via Recombinase) -> Diplotene (Chiasmata)",
      explanationEn: "During pachytene sub-stage of Meiosis I prophase, crossing over occurs mediated by the enzyme recombinase.",
    }),
  },
  {
    chapter: "Genetics & Principles of Inheritance",
    topic: "Dihybrid Phenotypic Ratio",
    gen: () => ({
      textEn: "In Mendel's classic dihybrid cross between round-yellow (RRYY) and wrinkled-green (rryy) peas, the F₂ phenotypic ratio is:",
      options: ["9 : 3 : 3 : 1", "3 : 1", "1 : 2 : 1", "1 : 1 : 1 : 1"],
      correct: 0,
      formula: "Dihybrid F₂ ratio = (3:1) × (3:1) = 9:3:3:1",
      explanationEn: "Independent assortment yields 9 round-yellow : 3 round-green : 3 wrinkled-yellow : 1 wrinkled-green in F₂.",
    }),
  },
];

export function generateProceduralQuestions(
  exam: ExamType,
  subject: SubjectType,
  count: number = 10,
  difficulty: DifficultyLevel = "Medium",
  existingSignatures?: Set<string>
): Question[] {
  const seen = existingSignatures || new Set<string>();
  const targetSubject: SubjectType =
    exam === "NEET" && subject === "Mathematics" ? "Biology" : subject;

  // Primary engine: pull from the 30+ high-precision engine templates
  const fromEngine = engineGenerateProcedural(exam, targetSubject, count, "All", seen);
  const generated: Question[] = [...fromEngine];

  // Top up if needed with extra Mathematics / Biology templates without duplicating
  const now = Date.now();
  const extraBank =
    targetSubject === "Mathematics"
      ? EXTRA_MATH_TEMPLATES
      : targetSubject === "Biology"
      ? EXTRA_BIO_CONCEPT_BANK
      : [];

  let safety = 0;
  while (generated.length < count && extraBank.length > 0 && safety < extraBank.length * 4) {
    const t = extraBank[safety % extraBank.length];
    safety++;
    const data = t.gen(safety + Math.floor(Math.random() * 50));
    const sig = normalizeQuestionSignature(data.textEn);
    if (seen.has(sig)) continue;
    seen.add(sig);

    const indices = [0, 1, 2, 3];
    for (let s = indices.length - 1; s > 0; s--) {
      const j = Math.floor(Math.random() * (s + 1));
      [indices[s], indices[j]] = [indices[j], indices[s]];
    }
    const shuffledOpts = indices.map((idx) => data.options[idx]) as [string, string, string, string];
    const correctIdx = indices.indexOf(data.correct);

    generated.push({
      id: `auto_${targetSubject.toLowerCase()}_${now}_${generated.length + 1}_${Math.random().toString(36).slice(2, 6)}`,
      exam,
      subject: targetSubject,
      chapter: t.chapter,
      topic: t.topic,
      difficulty,
      questionText: data.textEn,
      options: shuffledOpts,
      correctOption: correctIdx,
      explanation: data.explanationEn,
      formula: data.formula,
      isCustom: true,
      isAiGenerated: true,
    });
  }

  return generated.slice(0, count);
}
