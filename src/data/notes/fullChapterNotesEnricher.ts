import { TopicNote, SolvedExampleItem, Question } from "../../types";
import { INITIAL_QUESTIONS } from "../initialQuestions";
import { PYQ_QUESTIONS } from "../pyqQuestionsData";

const ALL_REFERENCE_QUESTIONS: Question[] = [...PYQ_QUESTIONS, ...INITIAL_QUESTIONS];

function normalizeTextKey(text: string): string {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "")
    .slice(0, 120);
}

/**
 * Extracts chapter keywords for smart matching against solved questions bank.
 */
function getKeywords(chapter: string): string[] {
  return chapter
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(
      (w) =>
        w.length >= 4 &&
        ![
          "and",
          "the",
          "with",
          "into",
          "from",
          "basic",
          "principles",
          "properties",
          "study",
          "higher",
          "lower",
        ].includes(w)
    );
}

function formatQuestionAsSolvedExample(q: Question, idx: number): SolvedExampleItem {
  const ansText = q.options?.[q.correctOption] ?? "";
  const optionLetter = String.fromCharCode(65 + (q.correctOption || 0));
  const steps: string[] = [];
  if (q.formula) {
    steps.push(`Formula / Principle: ${q.formula}`);
  }
  if (q.explanation) {
    steps.push(q.explanation);
  } else {
    steps.push(`Evaluate the given conditions carefully using standard ${q.subject} principles.`);
  }
  steps.push(`Verify unit consistency and eliminate distractor options to confirm Option (${optionLetter}).`);
  return {
    title: `Solved Example ${idx + 1}: ${q.topic || q.chapter}${q.pyqYear ? ` (${q.pyqYear})` : ""}`,
    problem: q.questionText,
    solutionSteps: steps,
    answer: `Option (${optionLetter}): ${ansText}`,
  };
}

function ensureRichFormulasTable(note: TopicNote): TopicNote["keyFormulasTable"] {
  const existing = [...(note.keyFormulasTable || [])];
  const seen = new Set<string>(existing.map((f) => normalizeTextKey(f.formula)));

  // Extract additional equations from sections' keyFormula fields
  for (const sec of note.sections || []) {
    if (existing.length >= 6) break;
    if (!sec.keyFormula) continue;
    const parts = sec.keyFormula
      .split(/\s*\|\s*|\s*;\s*/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 4);

    parts.forEach((part, pIdx) => {
      if (existing.length >= 6) return;
      const key = normalizeTextKey(part);
      if (!key || seen.has(key)) return;
      seen.add(key);
      const cleanSecTitle = sec.title.replace(/^\d+\.\s*/, "");
      existing.push({
        name: `${cleanSecTitle}${parts.length > 1 ? ` (${pIdx + 1})` : ""}`,
        formula: part,
        description: `Standard relation applied in ${cleanSecTitle} (${note.chapter}).`,
      });
    });
  }

  // Fallback high-yield conceptual/methodological entries if a theoretical chapter has < 4 formulas
  const subjectTemplates: Record<TopicNote["subject"], { name: string; formula: string; description: string }[]> = {
    Physics: [
      {
        name: "Dimensional Consistency Check",
        formula: "[LHS] = [M^a L^b T^c] = [RHS]",
        description: `Use dimensional homogeneity in ${note.chapter} to validate derived formulas and eliminate wrong options quickly.`,
      },
      {
        name: "Limiting Case Verification",
        formula: "Evaluate behavior as parameter → 0 or ∞",
        description: `Test extreme boundary values in ${note.chapter} expressions to verify physical correctness under MCQ time pressure.`,
      },
      {
        name: "SI Unit Conversion Rule",
        formula: "Convert CGS / cm / g / kWh → m / kg / s / J before substituting",
        description: "Prevents magnitude factor errors (10^2, 10^3, 10^6) in numerical problems.",
      },
    ],
    Chemistry: [
      {
        name: "Stoichiometric Mole Equivalence",
        formula: "n = m / M = N / N_A = V_STP / 22.4 L",
        description: `Core conversion bridge used across ${note.chapter} quantitative and volumetric problems.`,
      },
      {
        name: "Ideal Gas & Thermodynamic Unit Anchor",
        formula: "R = 8.314 J mol^-1 K^-1 = 0.0821 L atm mol^-1 K^-1",
        description: `Select R carefully based on energy (J/cal) vs pressure-volume (L·atm) units in ${note.chapter}.`,
      },
      {
        name: "Reagent & Condition Selectivity Matrix",
        formula: "Substrate + Reagent + Temperature/Solvent → Major Product",
        description: `Check stereochemistry, medium (acidic/basic), and temperature conditions before predicting products.`,
      },
    ],
    Mathematics: [
      {
        name: "Domain & Boundary Restriction Check",
        formula: "Denominators ≠ 0, √(f(x)) ⇒ f(x) ≥ 0, log(g(x)) ⇒ g(x) > 0",
        description: `Always verify admissible values in ${note.chapter} before accepting solved roots.`,
      },
      {
        name: "Standard Test-Value Substitution",
        formula: "Verify identities at x = 0, ±1, π/4, π/2",
        description: `Fastest MCQ shortcut for ${note.chapter} trigonometric, algebraic, and calculus identities.`,
      },
      {
        name: "Symmetry & Parity Simplification",
        formula: "Even: f(-x) = f(x) | Odd: f(-x) = -f(x)",
        description: "Reduces multi-step integrals, series, and determinant calculations significantly.",
      },
    ],
    Biology: [
      {
        name: "NCERT Sequence & Flow Checkpoint",
        formula: "Stimulus / Substrate → Enzyme / Hormone → Physiological Response",
        description: `Track exact directional sequences and regulatory checkpoints in ${note.chapter}.`,
      },
      {
        name: "Ploidy & Chromosome Accounting",
        formula: "Gamete (n) → Zygote (2n) → Endosperm in Angiosperms (3n)",
        description: `Double-check ploidy levels and developmental stages across ${note.chapter} life cycles.`,
      },
      {
        name: "Exception & Contrast Rule",
        formula: "General Rule vs NCERT Named Exceptions",
        description: `NEET & MHT-CET frequently test named exceptions in ${note.chapter}; memorize examples alongside exceptions.`,
      },
    ],
  };

  for (const fallback of subjectTemplates[note.subject] || subjectTemplates.Physics) {
    if (existing.length >= 5) break;
    const key = normalizeTextKey(fallback.formula);
    if (!seen.has(key)) {
      seen.add(key);
      existing.push(fallback);
    }
  }

  return existing;
}

function ensureRichCommonMistakes(note: TopicNote): TopicNote["commonMistakesToAvoid"] {
  const existing = [...(note.commonMistakesToAvoid || [])];
  const seen = new Set<string>(existing.map((m) => normalizeTextKey(m.mistake)));

  // Extract traps from section examTips
  for (const sec of note.sections || []) {
    if (existing.length >= 4) break;
    if (!sec.examTip) continue;
    const cleanTitle = sec.title.replace(/^\d+\.\s*/, "");
    const mistake = `Skipping ${cleanTitle} edge conditions or misapplying rules in ${note.chapter}.`;
    const key = normalizeTextKey(mistake);
    if (!seen.has(key)) {
      seen.add(key);
      existing.push({
        mistake,
        correction: sec.examTip,
      });
    }
  }

  const subjectDefaults: Record<TopicNote["subject"], { mistake: string; correction: string }[]> = {
    Physics: [
      {
        mistake: `Mixing CGS units (cm, g, erg) with SI units (m, kg, J) in ${note.chapter} numericals.`,
        correction: "Convert all given quantities into base SI units before substituting into equations.",
      },
      {
        mistake: `Ignoring vector directions or sign conventions in ${note.chapter}.`,
        correction: "Fix a positive reference axis first and keep signs consistent for every vector component.",
      },
    ],
    Chemistry: [
      {
        mistake: `Using wrong gas constant R or Celsius instead of Kelvin in ${note.chapter}.`,
        correction: "Always convert temperatures to Kelvin (K = °C + 273.15) and match R units with energy/pressure units.",
      },
      {
        mistake: `Forgetting stoichiometric coefficients or n-factor during calculations in ${note.chapter}.`,
        correction: "Write the balanced chemical/half-cell equation first before calculating moles or equivalents.",
      },
    ],
    Mathematics: [
      {
        mistake: `Accepting extraneous solutions outside the valid domain in ${note.chapter}.`,
        correction: "Substitute every obtained root back into original domain constraints (log arguments, denominators, Principal branch).",
      },
      {
        mistake: `Forgetting constant +C or sign flip while differentiating/integrating in ${note.chapter}.`,
        correction: "Verify by differentiating your answer back (for integration) or testing boundary value x = 0.",
      },
    ],
    Biology: [
      {
        mistake: `Confusing closely named NCERT technical terms and examples in ${note.chapter}.`,
        correction: "Create side-by-side comparison pairs for each contrasting structure, hormone, or organism in this chapter.",
      },
      {
        mistake: `Overlooking negative phrasing ('NOT correct', 'EXCEPT', 'INCORRECT') in ${note.chapter} MCQs.`,
        correction: "Underline qualifying keywords in the stem and mark True/False beside all four options before bubbling.",
      },
    ],
  };

  for (const d of subjectDefaults[note.subject] || subjectDefaults.Physics) {
    if (existing.length >= 3) break;
    const key = normalizeTextKey(d.mistake);
    if (!seen.has(key)) {
      seen.add(key);
      existing.push(d);
    }
  }

  return existing;
}

function buildCoreTheoryOverview(
  note: TopicNote,
  formulas: TopicNote["keyFormulasTable"]
): string[] {
  if (note.coreTheoryOverview && note.coreTheoryOverview.length >= 6) {
    return note.coreTheoryOverview.slice(0, 8);
  }

  const lines: string[] = [];
  const seen = new Set<string>();

  const pushUnique = (text: string) => {
    const clean = text.trim();
    const key = normalizeTextKey(clean);
    if (!clean || !key || seen.has(key)) return;
    seen.add(key);
    lines.push(clean);
  };

  (note.coreTheoryOverview || []).forEach(pushUnique);
  pushUnique(note.summary);

  note.quickRevisionPoints?.forEach((qr) => {
    if (qr?.en) pushUnique(qr.en);
  });

  // Draw additional core insights from first sections if still < 7
  for (const sec of note.sections || []) {
    if (lines.length >= 7) break;
    for (const pt of sec.points || []) {
      if (lines.length >= 7) break;
      pushUnique(pt);
    }
  }

  if (lines.length < 7 && formulas) {
    formulas.slice(0, 4).forEach((kf) => {
      if (lines.length >= 8) return;
      pushUnique(`${kf.name} (${kf.formula}): ${kf.description}`);
    });
  }

  return lines.slice(0, 8);
}

function ensureRichSections(
  note: TopicNote,
  formulas: TopicNote["keyFormulasTable"],
  mistakes: TopicNote["commonMistakesToAvoid"]
): TopicNote["sections"] {
  const existing = [...(note.sections || [])];
  if (existing.length >= 5) return existing;

  const existingTitles = new Set(existing.map((s) => normalizeTextKey(s.title)));

  // Supplement Section A: Core Equations, Laws & Formula Sheet
  if (existing.length < 5 && formulas && formulas.length > 0) {
    const title = `${existing.length + 1}. Core Laws, Key Formulas & Unit Applications`;
    if (!existingTitles.has(normalizeTextKey(title))) {
      existingTitles.add(normalizeTextKey(title));
      existing.push({
        title,
        points: formulas.map((f) => `${f.name}: ${f.formula} — ${f.description}`),
        keyFormula: formulas
          .slice(0, 2)
          .map((f) => f.formula)
          .join(" | "),
        examTip: `Double-check SI units, boundary assumptions, and variable signs before substituting values in ${note.chapter}.`,
      });
    }
  }

  // Supplement Section B: High-Yield Exam Traps & Elimination Checklist
  if (existing.length < 5 && mistakes && mistakes.length > 0) {
    const title = `${existing.length + 1}. Common Exam Traps & Correction Checklist`;
    if (!existingTitles.has(normalizeTextKey(title))) {
      existingTitles.add(normalizeTextKey(title));
      existing.push({
        title,
        points: [
          ...mistakes.map((m) => `Common Mistake: ${m.mistake} → Correct Approach: ${m.correction}`),
          `Verify all four MCQ options systematically rather than picking the first familiar phrase in ${note.chapter}.`,
          `Use elimination via extreme values, dimensional checks, or NCERT keyword precision to rule out close distractors.`,
        ],
        keyMnemonic: `Read ${note.chapter} question stems carefully for NOT / ONLY / EXCEPT qualifiers.`,
      });
    }
  }

  // Supplement Section C: Quick Revision & High-Yield NCERT/Board Synthesis
  if (existing.length < 5) {
    const title = `${existing.length + 1}. High-Yield NCERT & Board Revision Synthesis`;
    if (!existingTitles.has(normalizeTextKey(title))) {
      existingTitles.add(normalizeTextKey(title));
      const qrPoints = (note.quickRevisionPoints || []).map((q) => q.en).filter(Boolean);
      const synthesisPoints = [
        ...qrPoints,
        `Exam Scope: Frequently asked in ${note.exams.join(", ")} with ${note.highYieldWeightage} weightage.`,
        `Study Strategy: Master definitions and core laws of ${note.chapter} before attempting mixed-chapter mock tests.`,
        `Post-Test Review: Maintain an error log for tricky ${note.chapter} questions and re-solve them within 48 hours.`,
      ];
      existing.push({
        title,
        points: synthesisPoints.slice(0, 6),
        examTip: `Solve at least 25 timed ${note.chapter} MCQs immediately after reviewing these structured points.`,
      });
    }
  }

  // Supplement Section D: Timed Problem-Solving Strategy & PYQ Focus
  if (existing.length < 5) {
    const title = `${existing.length + 1}. Timed Exam Strategy & Speed Techniques`;
    if (!existingTitles.has(normalizeTextKey(title))) {
      existingTitles.add(normalizeTextKey(title));
      const matchedTopics = ALL_REFERENCE_QUESTIONS.filter(
        (q) =>
          q.subject === note.subject &&
          (q.chapter.toLowerCase().includes(note.chapter.toLowerCase().split(" ")[0]) ||
            note.chapter.toLowerCase().includes(q.chapter.toLowerCase())) &&
          q.topic
      )
        .slice(0, 3)
        .map((q) => `PYQ Focus Topic (${q.pyqYear || q.exam}): ${q.topic} — ${q.formula || "Concept application"}`);

      existing.push({
        title,
        points: [
          `Target Time Budget: Complete direct ${note.chapter} MCQs within 45–60 seconds (${note.subject} standard pace).`,
          ...matchedTopics,
          `First-Pass Rule: Attempt formula-direct and NCERT-statement questions in Round 1; mark lengthy multi-step problems for Round 2.`,
          `Confidence Check: Cross-verify units, signs, and special boundary values before finalizing each answer.`,
        ].slice(0, 6),
        examTip: `Combine ${note.chapter} formula recall with active Practice Mode sets for top percentile speed.`,
      });
    }
  }

  return existing;
}

function buildSolvedExamplesForChapter(
  note: TopicNote,
  formulas: TopicNote["keyFormulasTable"],
  mistakes: TopicNote["commonMistakesToAvoid"]
): SolvedExampleItem[] {
  const TARGET_COUNT = 5;
  if (note.solvedExamples && note.solvedExamples.length >= TARGET_COUNT) {
    return note.solvedExamples;
  }

  const existing = [...(note.solvedExamples || [])];
  const seenProblems = new Set<string>(existing.map((e) => normalizeTextKey(e.problem)));

  const keywords = getKeywords(note.chapter);

  // Score questions in pool for closest match to this chapter
  const candidates = ALL_REFERENCE_QUESTIONS.filter(
    (q) =>
      q.subject === note.subject &&
      q.questionText &&
      Array.isArray(q.options) &&
      q.options.length >= 2
  ).map((q) => {
    const qChap = q.chapter.toLowerCase();
    const qText = `${q.chapter} ${q.topic || ""} ${q.questionText}`.toLowerCase();
    let score = 0;
    if (qChap === note.chapter.toLowerCase()) score += 120;
    else if (qChap.includes(note.chapter.toLowerCase()) || note.chapter.toLowerCase().includes(qChap)) score += 70;
    keywords.forEach((kw) => {
      if (qText.includes(kw)) score += 15;
    });
    if (q.formula) score += 8;
    if (q.pyqYear) score += 5;
    return { q, score };
  });

  candidates.sort((a, b) => b.score - a.score);

  for (const item of candidates) {
    if (existing.length >= TARGET_COUNT) break;
    if (item.score < 15) continue;
    const key = normalizeTextKey(item.q.questionText);
    if (seenProblems.has(key)) continue;
    seenProblems.add(key);
    existing.push(formatQuestionAsSolvedExample(item.q, existing.length));
  }

  // Fallback 1: build worked examples from keyFormulasTable
  if (existing.length < TARGET_COUNT && formulas) {
    for (const kf of formulas) {
      if (existing.length >= TARGET_COUNT) break;
      const problemText = `State and demonstrate how to apply ${kf.name} (${kf.formula}) in a ${note.chapter} problem.`;
      const key = normalizeTextKey(problemText);
      if (seenProblems.has(key)) continue;
      seenProblems.add(key);
      existing.push({
        title: `Worked Application ${existing.length + 1}: ${kf.name}`,
        problem: problemText,
        solutionSteps: [
          `Identify the governing relation: ${kf.formula}`,
          `Core meaning & applicability: ${kf.description}`,
          `Convert all given inputs into consistent SI/standard units before substituting into the relation.`,
        ],
        answer: kf.formula,
      });
    }
  }

  // Fallback 2: build trap-analysis worked examples from commonMistakes / sections
  if (existing.length < TARGET_COUNT && mistakes) {
    for (const mk of mistakes) {
      if (existing.length >= TARGET_COUNT) break;
      const problemText = `Why do students lose marks in ${note.chapter} regarding: "${mk.mistake}" and what is the correct method?`;
      const key = normalizeTextKey(problemText);
      if (seenProblems.has(key)) continue;
      seenProblems.add(key);
      existing.push({
        title: `Conceptual Check ${existing.length + 1}: Trap Avoidance`,
        problem: problemText,
        solutionSteps: [
          `Identify the pitfall: ${mk.mistake}`,
          `Apply the verified rule: ${mk.correction}`,
        ],
        answer: mk.correction,
      });
    }
  }

  return existing;
}

/**
 * Enriches every TopicNote with complete full-chapter study material:
 * - Core Theory Overview (6-8 key points)
 * - 5+ Structured Study Sections
 * - 5+ Key Formulas Table entries
 * - 3+ Common Mistakes & Corrections
 * - 5 Step-by-Step Worked Solved Examples
 */
export function enrichAllFullChapterNotes(notes: TopicNote[]): TopicNote[] {
  return notes.map((note) => {
    const richFormulas = ensureRichFormulasTable(note);
    const richMistakes = ensureRichCommonMistakes(note);
    const richTheory = buildCoreTheoryOverview(note, richFormulas);
    const richSections = ensureRichSections(note, richFormulas, richMistakes);
    const richQuickRevision =
      note.quickRevisionPoints && note.quickRevisionPoints.length > 0
        ? note.quickRevisionPoints
        : richTheory.slice(0, 5).map((pt) => ({ en: pt }));

    return {
      ...note,
      keyFormulasTable: richFormulas,
      commonMistakesToAvoid: richMistakes,
      coreTheoryOverview: richTheory,
      quickRevisionPoints: richQuickRevision,
      sections: richSections,
      solvedExamples: buildSolvedExamplesForChapter(note, richFormulas, richMistakes),
    };
  });
}
