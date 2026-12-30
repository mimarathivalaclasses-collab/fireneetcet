import { DifficultyLevel, ExamType, Question, SubjectType } from "../types";
import { CHAPTERS_DATA, getSubjectsForExam } from "./chaptersData";
import {
  buildGuaranteedNonRepeatingMock,
  deduplicateQuestionsList,
  normalizeQuestionSignature,
} from "../utils/proceduralQuestionEngine";
import { generateProceduralQuestions } from "../utils/proceduralQuestionGenerator";

export interface PracticeSetPack {
  id: string;
  title: string;
  subtitle: string;
  subject: SubjectType | "All";
  chapter: string; // "All" or specific chapter name
  questionCount: number;
  difficulty: DifficultyLevel | "Mixed";
  category: "Subject Mega Set" | "Chapter Drill" | "Speed Booster" | "PYQ Sprint";
  badge: string;
}

/**
 * Generates 90–105 structured Ready-Made Practice Sets for the active exam
 * across Physics, Chemistry, Mathematics, Biology, and Mixed Speed Boosters.
 */
export function getPracticeSetsCatalog(exam: ExamType): PracticeSetPack[] {
  const subjects = getSubjectsForExam(exam);
  const packs: PracticeSetPack[] = [];

  // 1. Mixed Full-Syllabus Speed Booster Sets (6 sets)
  const mixedDrills: {
    id: string;
    title: string;
    subtitle: string;
    count: number;
    diff: DifficultyLevel | "Mixed";
    category: PracticeSetPack["category"];
    badge: string;
  }[] = [
    {
      id: `mix_drill_1_${exam}`,
      title: "Daily Sprint Set 01: High-Yield Foundation",
      subtitle: "Balanced mixed-subject warmup across all high-weightage chapters",
      count: 30,
      diff: "Easy",
      category: "Speed Booster",
      badge: "30 Qs · Warmup",
    },
    {
      id: `mix_drill_2_${exam}`,
      title: "Daily Sprint Set 02: Core Exam Pattern",
      subtitle: "Standard exam-level mixed practice set with formulas & explanations",
      count: 30,
      diff: "Medium",
      category: "Speed Booster",
      badge: "30 Qs · Exam Level",
    },
    {
      id: `mix_drill_3_${exam}`,
      title: "Rank Booster Set 03: Tricky & Multi-Concept",
      subtitle: "High-difficulty conceptual problems designed to sharpen accuracy",
      count: 30,
      diff: "Hard",
      category: "Speed Booster",
      badge: "30 Qs · Top Rank",
    },
    {
      id: `mix_pyq_1_${exam}`,
      title: "PYQ Archive Sprint Set 04 (2019–2025)",
      subtitle: "Selected previous years questions across all active subjects",
      count: 40,
      diff: "Mixed",
      category: "PYQ Sprint",
      badge: "40 Qs · PYQs",
    },
    {
      id: `mix_mega_5_${exam}`,
      title: "Super 50 Mixed Marathon Practice Set 05",
      subtitle: "Non-stop 50-question endurance practice pack across full syllabus",
      count: 50,
      diff: "Mixed",
      category: "Speed Booster",
      badge: "50 Qs · Marathon",
    },
    {
      id: `mix_mega_6_${exam}`,
      title: "Super 50 Rapid Formula & Concept Drill 06",
      subtitle: "Fast-paced 50-question formula and memory verification set",
      count: 50,
      diff: "Medium",
      category: "Speed Booster",
      badge: "50 Qs · Formula",
    },
  ];

  mixedDrills.forEach((m) => {
    packs.push({
      id: m.id,
      title: m.title,
      subtitle: m.subtitle,
      subject: "All",
      chapter: "All",
      questionCount: m.count,
      difficulty: m.diff,
      category: m.category,
      badge: m.badge,
    });
  });

  // 2. Subject-Wise Mega Practice Sets (5 structured sets per subject)
  subjects.forEach((sub) => {
    const subSets: {
      suffix: string;
      title: string;
      subtitle: string;
      count: number;
      diff: DifficultyLevel | "Mixed";
      category: PracticeSetPack["category"];
    }[] = [
      {
        suffix: "set_1_foundation",
        title: `${sub} Mega Set 01: Core Concepts & Formulas`,
        subtitle: `Direct formula & NCERT fundamental drill for ${sub} (${exam.replace("_", "-")})`,
        count: 25,
        diff: "Easy",
        category: "Subject Mega Set",
      },
      {
        suffix: "set_2_exam_level",
        title: `${sub} Mega Set 02: Standard Exam Pattern`,
        subtitle: `Mixed syllabus exam-level ${sub} practice problems with detailed steps`,
        count: 30,
        diff: "Medium",
        category: "Subject Mega Set",
      },
      {
        suffix: "set_3_numerical",
        title: `${sub} Mega Set 03: Speed & Application`,
        subtitle: `Timed high-scoring ${sub} practice pack across key board chapters`,
        count: 30,
        diff: "Mixed",
        category: "Speed Booster",
      },
      {
        suffix: "set_4_pyq",
        title: `${sub} PYQ Sprint Set 04 (2018–2025)`,
        subtitle: `Curated past exam ${sub} questions + pattern equivalents`,
        count: 25,
        diff: "Medium",
        category: "PYQ Sprint",
      },
      {
        suffix: "set_5_ranker",
        title: `${sub} Mega Set 05: Advanced Rank Booster`,
        subtitle: `50-question complete ${sub} mastery challenge with zero repeats`,
        count: 50,
        diff: "Hard",
        category: "Subject Mega Set",
      },
    ];

    subSets.forEach((s) => {
      packs.push({
        id: `subj_${sub.toLowerCase()}_${s.suffix}_${exam}`,
        title: s.title,
        subtitle: s.subtitle,
        subject: sub,
        chapter: "All",
        questionCount: s.count,
        difficulty: s.diff,
        category: s.category,
        badge: `${s.count} Qs · ${s.diff}`,
      });
    });
  });

  // 3. Dedicated Chapter-Wise Practice Sets for EVERY Chapter in Syllabus
  CHAPTERS_DATA.filter((ch) => ch.exams.includes(exam) && subjects.includes(ch.subject)).forEach(
    (ch, idx) => {
      packs.push({
        id: `chap_${ch.subject.toLowerCase()}_${idx}_${exam}`,
        title: `${ch.name} — Practice Set`,
        subtitle: `${ch.subject} · ${ch.weightage} Weightage chapter drill with instant solution`,
        subject: ch.subject,
        chapter: ch.name,
        questionCount: 25,
        difficulty: "Mixed",
        category: "Chapter Drill",
        badge: `25 Qs · ${ch.weightage}`,
      });
    }
  );

  return packs;
}

/**
 * Builds a guaranteed zero-repeat question array for any chosen PracticeSetPack.
 * Draws first from matching static + cross-exam syllabus questions, then PYQs,
 * then procedural generators so the student ALWAYS gets the full requested question count.
 */
export function buildQuestionsForPracticeSet(
  pack: PracticeSetPack,
  exam: ExamType,
  allQuestions: Question[]
): Question[] {
  const seen = new Set<string>();
  const picked: Question[] = [];
  const target = pack.questionCount;

  const pushIfUnique = (q: Question) => {
    if (picked.length >= target) return;
    const sig = normalizeQuestionSignature(q.questionText);
    if (!sig || seen.has(sig)) return;
    seen.add(sig);
    picked.push(q);
  };

  // Prioritize PYQs for PYQ Sprint sets
  const basePool = deduplicateQuestionsList(allQuestions).filter((q) => {
    if (pack.subject !== "All" && q.subject !== pack.subject) return false;
    if (exam === "NEET" && q.subject === "Mathematics") return false;
    return true;
  });

  // Tier 1: Exact exam + exact chapter (+ difficulty match if specified)
  const tier1 = basePool.filter((q) => {
    if (q.exam !== exam) return false;
    if (pack.chapter !== "All" && q.chapter.toLowerCase() !== pack.chapter.toLowerCase()) return false;
    if (pack.category === "PYQ Sprint" && !q.pyqYear) return false;
    return true;
  });

  // Sort difficulty matches first without hiding other valid items
  if (pack.difficulty !== "Mixed") {
    tier1.sort((a, b) => (a.difficulty === pack.difficulty ? -1 : 1) - (b.difficulty === pack.difficulty ? -1 : 1));
  }
  tier1.forEach(pushIfUnique);

  // Tier 2: Cross-exam identical chapter / topic (physics/chem/bio NCERT concepts overlap directly across NEET/CET/JEE)
  if (picked.length < target && pack.chapter !== "All") {
    const chLower = pack.chapter.toLowerCase();
    const firstWord = chLower.split(/[^a-z0-9]+/).find((w) => w.length >= 5) || chLower;
    basePool
      .filter(
        (q) =>
          q.chapter.toLowerCase() === chLower ||
          q.chapter.toLowerCase().includes(firstWord) ||
          (q.topic || "").toLowerCase().includes(firstWord)
      )
      .forEach(pushIfUnique);
  }

  // Tier 3: Subject-matched pool (when chapter-specific pool is smaller than target)
  if (picked.length < target && pack.subject !== "All") {
    basePool
      .filter((q) => q.exam === exam && q.subject === pack.subject)
      .forEach(pushIfUnique);
  }

  // Tier 4: Procedural + Guaranteed Non-Repeating Mock Assembler to reach exact count
  if (picked.length < target) {
    const diffToUse: DifficultyLevel =
      pack.difficulty === "Mixed" ? "Medium" : pack.difficulty;
    if (pack.subject !== "All") {
      const extraProc = generateProceduralQuestions(
        exam,
        pack.subject,
        target - picked.length,
        diffToUse,
        new Set(seen)
      );
      extraProc.forEach(pushIfUnique);
    }
  }

  if (picked.length < target) {
    const remaining = buildGuaranteedNonRepeatingMock(
      exam,
      pack.subject,
      pack.chapter,
      target - picked.length,
      allQuestions,
      new Set(seen)
    );
    remaining.forEach(pushIfUnique);
  }

  return picked.slice(0, target);
}
