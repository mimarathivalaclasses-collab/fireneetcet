import { TopicNote, ChapterPointItem } from "../../types";
import { get200PointsForSubject } from "./deep200PointsBank";
import { getExpandedExtraPointsForSubject } from "./expandedNotes200Points";
import { getPhysics100Points } from "./physics100Points";
import { getChemistry100Points } from "./chemistry100Points";
import { getMaths100Points } from "./maths100Points";
import { getBiology100Points } from "./biology100Points";

/**
 * Normalizes a revision point string for strict zero-duplicate detection.
 */
function normalizePointText(text: string): string {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "")
    .slice(0, 140);
}

/**
 * Computes a deterministic non-negative integer hash from chapter ID
 * so different chapters prioritize unique slices of the subject knowledge bank
 * instead of cloning the exact same 1-200 list everywhere.
 */
function hashChapterId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Checks whether a legacy placeholder line looks like generic numbered filler.
 */
function isGenericFillerPoint(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    /point #\d+/i.test(lower) ||
    lower.includes("core inorganic/organic trend") ||
    lower.includes("key formula derivation, trigonometric") ||
    lower.includes("ncert biology key concept, anatomical feature")
  );
}

/**
 * Builds up to 200 strictly unique, chapter-first, non-repeating points per TopicNote:
 * 1. Chapter's own rich points, formulas, mnemonics, exam tips & common mistakes
 * 2. Authentic chapter-specific 100-points entries (filtering out any generic fillers)
 * 3. Deterministic chapter-offset rotation from the 250+ subject knowledge pool
 *    (deep200PointsBank + expandedNotes200Points) with zero duplicate signatures.
 */
export const enrichNoteWith100Points = (note: TopicNote): TopicNote => {
  const collected: ChapterPointItem[] = [];
  const seen = new Set<string>();

  const pushUnique = (
    text: string,
    category: ChapterPointItem["category"] = "Concept",
    formula?: string,
    badge?: string
  ) => {
    const clean = String(text || "").trim();
    if (!clean || clean.length < 12 || isGenericFillerPoint(clean)) return;
    const sig = normalizePointText(clean);
    if (!sig || seen.has(sig)) return;
    seen.add(sig);
    collected.push({
      id: collected.length + 1,
      point: clean,
      category,
      formula: formula?.trim() || undefined,
      badge: badge || note.chapter,
    });
  };

  // Tier 1: Chapter-specific sections, formulas, mnemonics, tips & common traps
  note.sections?.forEach((sec) => {
    sec.points?.forEach((pt) => pushUnique(pt, "Concept", sec.keyFormula, sec.title));
    if (sec.keyMnemonic) {
      pushUnique(`Memory Trick (${note.chapter}): ${sec.keyMnemonic}`, "Shortcut", sec.keyFormula, "Mnemonics");
    }
    if (sec.examTip) {
      pushUnique(`Exam Tip (${note.chapter}): ${sec.examTip}`, "PYQ_Trend", sec.keyFormula, "Exam Tips");
    }
  });

  note.quickRevisionPoints?.forEach((qr) => {
    if (qr?.en) pushUnique(qr.en, "Rule", undefined, "Quick Revision");
  });

  note.keyFormulasTable?.forEach((kf) => {
    pushUnique(
      `${kf.name}: ${kf.description}`,
      "Formula",
      kf.formula,
      "Key Formulas"
    );
  });

  note.commonMistakesToAvoid?.forEach((cm) => {
    pushUnique(
      `Common Trap: ${cm.mistake} — Correct Approach: ${cm.correction}`,
      "Exception",
      undefined,
      "Mistake Alerts"
    );
  });

  // Tier 2: Chapter-specific legacy 100-points modules (real curated items only)
  let chapterSpecificPool: ChapterPointItem[] = [];
  if (note.subject === "Physics") {
    chapterSpecificPool = getPhysics100Points(note.id, note.chapter);
  } else if (note.subject === "Chemistry") {
    chapterSpecificPool = getChemistry100Points(note.id, note.chapter);
  } else if (note.subject === "Mathematics") {
    chapterSpecificPool = getMaths100Points(note.id, note.chapter);
  } else if (note.subject === "Biology") {
    chapterSpecificPool = getBiology100Points(note.id, note.chapter);
  }

  chapterSpecificPool.forEach((item) => {
    pushUnique(item.point, item.category, item.formula, item.badge);
  });

  // Tier 3: Combined 250+ subject knowledge pool with deterministic chapter-offset rotation
  const subjectPool = [
    ...get200PointsForSubject(note.subject),
    ...getExpandedExtraPointsForSubject(note.subject),
  ];

  if (subjectPool.length > 0 && collected.length < 200) {
    const startOffset = hashChapterId(note.id || note.chapter) % subjectPool.length;
    for (let i = 0; i < subjectPool.length && collected.length < 200; i++) {
      const idx = (startOffset + i) % subjectPool.length;
      const item = subjectPool[idx];
      pushUnique(item.point, item.category, item.formula, item.badge);
    }
  }

  // Strictly assign sequential IDs 1..N (up to 200)
  const finalPoints = collected.slice(0, 200).map((item, idx) => ({
    ...item,
    id: idx + 1,
  }));

  return {
    ...note,
    points100: finalPoints,
  };
};

export const enrichAllTopicNotes = (notes: TopicNote[]): TopicNote[] => {
  return notes.map((note) => enrichNoteWith100Points(note));
};
