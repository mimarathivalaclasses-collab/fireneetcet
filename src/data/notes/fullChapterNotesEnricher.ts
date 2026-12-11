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
    .filter((w) => w.length >= 4 && !["and", "the", "with", "into", "from", "basic", "principles", "properties", "study"].includes(w));
}

function formatQuestionAsSolvedExample(q: Question, idx: number): SolvedExampleItem {
  const ansText = q.options?.[q.correctOption] ?? "";
  const optionLetter = String.fromCharCode(65 + (q.correctOption || 0));
  const steps: string[] = [];
  if (q.formula) {
    steps.push(`Formula / Concept: ${q.formula}`);
  }
  if (q.explanation) {
    steps.push(q.explanation);
  } else {
    steps.push(`Analyze the given parameters and evaluate using standard ${q.subject} principles.`);
  }
  return {
    title: `Solved Example ${idx + 1}: ${q.topic || q.chapter}${q.pyqYear ? ` (${q.pyqYear})` : ""}`,
    problem: q.questionText,
    solutionSteps: steps,
    answer: `Option (${optionLetter}): ${ansText}`,
  };
}

function buildCoreTheoryOverview(note: TopicNote): string[] {
  if (note.coreTheoryOverview && note.coreTheoryOverview.length >= 3) {
    return note.coreTheoryOverview;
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

  pushUnique(note.summary);

  note.quickRevisionPoints?.forEach((qr) => {
    if (qr?.en) pushUnique(qr.en);
  });

  if (lines.length < 4 && note.keyFormulasTable) {
    note.keyFormulasTable.slice(0, 3).forEach((kf) => {
      pushUnique(`${kf.name} (${kf.formula}): ${kf.description}.`);
    });
  }

  return lines.slice(0, 6);
}

function ensureRichSections(note: TopicNote): TopicNote["sections"] {
  const existing = [...(note.sections || [])];
  if (existing.length >= 3) return existing;

  // Supplement shorter notes with structured Exam Strategy & Formula Application sections
  if (note.keyFormulasTable && note.keyFormulasTable.length > 0) {
    const formulaPoints = note.keyFormulasTable.map(
      (f) => `${f.name}: ${f.formula} — ${f.description}`
    );
    existing.push({
      title: `${existing.length + 1}. Core Equations & Quantitative Applications`,
      points: formulaPoints,
      keyFormula: note.keyFormulasTable[0]?.formula,
      examTip: `Always verify SI units and sign conventions before substituting values in ${note.chapter} numericals.`,
    });
  }

  if (existing.length < 3 && note.commonMistakesToAvoid && note.commonMistakesToAvoid.length > 0) {
    existing.push({
      title: `${existing.length + 1}. High-Yield Exam Traps & Quick Revision Checklist`,
      points: [
        ...note.commonMistakesToAvoid.map((m) => `Trap: ${m.mistake} -> Solution: ${m.correction}`),
        ...(note.quickRevisionPoints?.slice(0, 2).map((q) => q.en) || []),
      ],
      keyMnemonic: `Review the common ${note.chapter} traps before solving timed mock papers.`,
    });
  }

  return existing;
}

function buildSolvedExamplesForChapter(note: TopicNote): SolvedExampleItem[] {
  if (note.solvedExamples && note.solvedExamples.length >= 3) {
    return note.solvedExamples;
  }

  const existing = [...(note.solvedExamples || [])];
  const seenProblems = new Set<string>(existing.map((e) => normalizeTextKey(e.problem)));

  const keywords = getKeywords(note.chapter);

  // Score questions in pool for closest match to this chapter
  const candidates = ALL_REFERENCE_QUESTIONS.filter(
    (q) => q.subject === note.subject && q.questionText && Array.isArray(q.options) && q.options.length >= 2
  ).map((q) => {
    const qChap = q.chapter.toLowerCase();
    const qText = `${q.chapter} ${q.topic || ""} ${q.questionText}`.toLowerCase();
    let score = 0;
    if (qChap === note.chapter.toLowerCase()) score += 100;
    else if (qChap.includes(note.chapter.toLowerCase()) || note.chapter.toLowerCase().includes(qChap)) score += 60;
    keywords.forEach((kw) => {
      if (qText.includes(kw)) score += 15;
    });
    if (q.formula) score += 8;
    if (q.pyqYear) score += 5;
    return { q, score };
  });

  candidates.sort((a, b) => b.score - a.score);

  for (const item of candidates) {
    if (existing.length >= 3) break;
    if (item.score <= 0) continue;
    const key = normalizeTextKey(item.q.questionText);
    if (seenProblems.has(key)) continue;
    seenProblems.add(key);
    existing.push(formatQuestionAsSolvedExample(item.q, existing.length));
  }

  // Fallback: build conceptual worked examples from keyFormulasTable if question matches < 3
  if (existing.length < 3 && note.keyFormulasTable) {
    for (const kf of note.keyFormulasTable) {
      if (existing.length >= 3) break;
      const problemText = `Explain and apply ${kf.name} (${kf.formula}) in a typical ${note.chapter} problem.`;
      const key = normalizeTextKey(problemText);
      if (seenProblems.has(key)) continue;
      seenProblems.add(key);
      existing.push({
        title: `Worked Concept ${existing.length + 1}: ${kf.name}`,
        problem: problemText,
        solutionSteps: [
          `Identify the governing expression: ${kf.formula}`,
          `Physical meaning: ${kf.description}`,
          `Substitute known quantities in consistent SI units to isolate the unknown variable.`,
        ],
        answer: kf.formula,
      });
    }
  }

  return existing;
}

/**
 * Enriches every TopicNote with complete full-chapter study material:
 * - Core Theory Overview
 * - Expanded Structured Study Sections
 * - 3 Step-by-Step Solved Examples
 */
export function enrichAllFullChapterNotes(notes: TopicNote[]): TopicNote[] {
  return notes.map((note) => ({
    ...note,
    coreTheoryOverview: buildCoreTheoryOverview(note),
    sections: ensureRichSections(note),
    solvedExamples: buildSolvedExamplesForChapter(note),
  }));
}
