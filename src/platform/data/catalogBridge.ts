import { INITIAL_QUESTIONS } from "../../data/initialQuestions";
import { EXTRA_QUESTIONS } from "../../data/extraQuestionsData";
import {
  GRAND_MOCK_TESTS,
  NEET_180_FULL_QUESTIONS,
  SPECIAL_1_QUESTIONS,
  buildGrandMockQuestionSet,
} from "../../data/grandMockTestsData";
import { generateDefaultExamSimulations } from "../../data/examSimulationsConfig";
import {
  PracticeSetPack,
  buildQuestionsForPracticeSet,
  getPracticeSetsCatalog,
} from "../../data/practiceSetsCatalog";
import { TOPIC_NOTES_DATA } from "../../data/topicNotesData";
import { PYQ_QUESTIONS } from "../../data/pyqQuestionsData";
import { IMP_33_PYQ_QUESTIONS } from "../../data/imp33PyqQuestions";
import { PRACTICE_SETS_QUESTIONS } from "../../data/practiceSetsQuestionsData";
import { TARGET_TRIUMPH_PHYSICS_QUESTIONS } from "../../data/targetTriumphPhysicsData";
import {
  deduplicateQuestionsList,
  normalizeQuestionSignature,
} from "../../utils/proceduralQuestionEngine";
import { ExamType, Question } from "../../types";
import {
  Course,
  ExamCategory,
  PlatformMockTest,
  PlatformQuestion,
  StudyNote,
  SubjectName,
  TestCategory,
} from "../types";

export const DEFAULT_COURSES: Course[] = [
  {
    id: "course_mhtcet_pcm",
    title: "MHT-CET PCM Complete Batch",
    examCategory: "MHT-CET",
    batchName: "Target Engineering 2026",
    description:
      "Structured Physics, Chemistry, and Mathematics preparation tailored to the Maharashtra CET Cell syllabus with chapter-wise notes, daily MCQs, and full-length mock tests.",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    fee: 29,
    durationLabel: "Full Academic Year",
    totalLessons: 96,
    totalTests: 25,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
    createdAt: 1796020991619,
  },
  {
    id: "course_mhtcet_pcb",
    title: "MHT-CET PCB Pharmacy & Agri Batch",
    examCategory: "MHT-CET",
    batchName: "Target Pharmacy 2026",
    description:
      "Complete Physics, Chemistry, and Biology coverage for Pharmacy and Agriculture entrance aspirants with rapid revision sheets and high-yield PYQs.",
    subjects: ["Physics", "Chemistry", "Biology"],
    fee: 29,
    durationLabel: "Full Academic Year",
    totalLessons: 92,
    totalTests: 22,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
    createdAt: 1796193791619,
  },
  {
    id: "course_neet_ug",
    title: "NEET UG Medical Foundation & Test Series",
    examCategory: "NEET",
    batchName: "MBBS Target Batch",
    description:
      "NCERT-aligned Biology, Physics, and Chemistry preparation featuring 180-question full mocks, accuracy tracking, and step-by-step error analysis.",
    subjects: ["Biology", "Physics", "Chemistry"],
    fee: 49,
    durationLabel: "Full Academic Year",
    totalLessons: 110,
    totalTests: 20,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
    createdAt: 1796452991619,
  },
  {
    id: "course_jee_main",
    title: "JEE Main Concept & Speed Program",
    examCategory: "JEE",
    batchName: "NIT / IIIT Target Batch",
    description:
      "Deep conceptual clarity and numerical problem-solving drills for JEE Main Physics, Chemistry, and Mathematics with timed mock practice.",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    fee: 49,
    durationLabel: "Full Academic Year",
    totalLessons: 105,
    totalTests: 18,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
    createdAt: 1796884991619,
  },
  {
    id: "course_11_12_boards",
    title: "11th & 12th Standard Science Mastery",
    examCategory: "12th",
    batchName: "HSC Board + CET Bridge",
    description:
      "Board-aligned theory chapters, formula booklets, solved examples, and conceptual checkpoints bridging 11th and 12th Standard smoothly.",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
    fee: 29,
    durationLabel: "Annual Access",
    totalLessons: 88,
    totalTests: 16,
    instructor: "Mi Marathiwala Faculty",
    isPublished: true,
    createdAt: 1797403391619,
  },
];

// Clean deduplicated legacy question pool (strictly excludes IMP_33_PYQ_QUESTIONS so those stay exclusive to IMP tab)
const ALL_LEGACY_QUESTIONS: Question[] = deduplicateQuestionsList([
  ...INITIAL_QUESTIONS,
  ...PYQ_QUESTIONS,
  ...EXTRA_QUESTIONS,
  ...SPECIAL_1_QUESTIONS,
  ...NEET_180_FULL_QUESTIONS,
  ...PRACTICE_SETS_QUESTIONS,
  ...TARGET_TRIUMPH_PHYSICS_QUESTIONS,
]);

// Combined master pool with IMP 33 placed FIRST for full 250+ / 720-mark main exam builders
const FULL_IMP_MASTER_POOL: Question[] = deduplicateQuestionsList([
  ...IMP_33_PYQ_QUESTIONS,
  ...ALL_LEGACY_QUESTIONS,
]);

function mapExam(exam?: string): ExamCategory {
  const s = String(exam || "").toUpperCase();
  if (s.includes("NEET")) return "NEET";
  if (s.includes("JEE")) return "JEE";
  return "MHT-CET";
}

function mapSubject(subj?: string): SubjectName {
  const s = String(subj || "").toLowerCase();
  if (s.includes("chem")) return "Chemistry";
  if (s.includes("math")) return "Mathematics";
  if (s.includes("bio")) return "Biology";
  return "Physics";
}

function deduplicatePlatformQuestions(list: PlatformQuestion[]): PlatformQuestion[] {
  const seenSigs = new Set<string>();
  const seenIds = new Set<string>();
  const out: PlatformQuestion[] = [];
  for (const q of list) {
    if (!q?.questionText) continue;
    const sig = normalizeQuestionSignature(q.questionText);
    if ((q.id && seenIds.has(q.id)) || seenSigs.has(sig)) continue;
    if (q.id) seenIds.add(q.id);
    seenSigs.add(sig);
    out.push(q);
  }
  return out;
}

function toPlatformQuestion(q: Question, testId?: string, posMarks?: number, negMarks?: number): PlatformQuestion {
  return {
    id: q.id,
    testId,
    exam: mapExam(q.exam),
    subject: mapSubject(q.subject),
    chapter: q.chapter || "General",
    difficulty: q.difficulty || "Medium",
    questionText: q.questionText,
    options: [
      q.options[0] || "Option A",
      q.options[1] || "Option B",
      q.options[2] || "Option C",
      q.options[3] || "Option D",
    ],
    correctOption: Math.max(0, Math.min(3, q.correctOption)),
    explanation: q.explanation || "Review the underlying formula and concept.",
    formula: q.formula,
    marks:
      posMarks ??
      (q.exam === "MHT_CET" && q.subject === "Mathematics" ? 2 : q.exam === "MHT_CET" ? 1 : 4),
    negativeMarks: negMarks ?? (q.exam === "MHT_CET" ? 0 : 1),
    pyqYear: q.pyqYear,
  };
}

function getAllGrandSimulations() {
  try {
    const generated = generateDefaultExamSimulations();
    if (Array.isArray(generated) && generated.length >= GRAND_MOCK_TESTS.length) {
      return generated;
    }
  } catch {}
  return GRAND_MOCK_TESTS;
}

const PRACTICE_PACK_MAP = new Map<string, { exam: ExamType; pack: PracticeSetPack }>();

function mapPracticeCategory(cat: PracticeSetPack["category"]): TestCategory {
  if (cat === "PYQ Sprint") return "Previous Year";
  if (cat === "Chapter Drill") return "Chapter-wise";
  return "Subject-wise";
}

export function getBuiltInQuestions(): PlatformQuestion[] {
  return deduplicatePlatformQuestions(ALL_LEGACY_QUESTIONS.map((q) => toPlatformQuestion(q)));
}

export function getBuiltInPyqQuestions(): PlatformQuestion[] {
  const yearTagged = ALL_LEGACY_QUESTIONS.filter(
    (q) =>
      q.pyqYear &&
      /\b20(1[89]|2[0-6])\b/.test(q.pyqYear) &&
      !q.pyqYear.toLowerCase().includes("official 2026")
  );
  const combined = [...PYQ_QUESTIONS, ...yearTagged];
  return deduplicatePlatformQuestions(
    combined.map((q) =>
      toPlatformQuestion(q, undefined, q.exam === "MHT_CET" ? 2 : 4, q.exam === "MHT_CET" ? 0 : 1)
    )
  );
}

// =====================================================================
// REAL SOLVABLE PREVIOUS YEAR QUESTION PAPERS (Year-wise + Exam-wise)
// =====================================================================

export interface PyqPaperMeta {
  id: string;
  title: string;
  exam: ExamCategory;
  yearLabel: string;
  subjects: SubjectName[];
  durationMinutes: number;
  questionCount: number;
  positiveMarks: number;
  negativeMarks: number;
  totalMarks: number;
  description: string;
  yearMatchers: string[];
  examType: ExamType;
}

const PYQ_PAPER_DEFS: PyqPaperMeta[] = [
  {
    id: "pyq_paper_cet_2024",
    title: "MHT-CET 2024 Official Question Paper (PCM / PCB)",
    exam: "MHT-CET",
    yearLabel: "2024 Paper",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
    durationMinutes: 40,
    questionCount: 25,
    positiveMarks: 2,
    negativeMarks: 0,
    totalMarks: 50,
    description: "Authentic MHT-CET 2024 solved shift questions across Physics, Chemistry, Mathematics & Biology.",
    yearMatchers: ["2024", "2025"],
    examType: "MHT_CET",
  },
  {
    id: "pyq_paper_cet_2023",
    title: "MHT-CET 2023 Official Question Paper (All Shifts)",
    exam: "MHT-CET",
    yearLabel: "2023 Paper",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
    durationMinutes: 40,
    questionCount: 25,
    positiveMarks: 2,
    negativeMarks: 0,
    totalMarks: 50,
    description: "Previous year 2023 Maharashtra CET exam questions with zero negative marking pattern.",
    yearMatchers: ["2023"],
    examType: "MHT_CET",
  },
  {
    id: "pyq_paper_cet_archive",
    title: "MHT-CET 2019–2022 Archive Question Paper",
    exam: "MHT-CET",
    yearLabel: "2019–2022 Paper",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
    durationMinutes: 35,
    questionCount: 20,
    positiveMarks: 2,
    negativeMarks: 0,
    totalMarks: 40,
    description: "Repeated high-weightage CET past year paper questions from 2019 to 2022.",
    yearMatchers: ["2022", "2021", "2020", "2019"],
    examType: "MHT_CET",
  },
  {
    id: "pyq_paper_neet_2025",
    title: "NEET-UG 2025 & 2024 Official Question Paper",
    exam: "NEET",
    yearLabel: "2025–2024 Paper",
    subjects: ["Biology", "Physics", "Chemistry"],
    durationMinutes: 45,
    questionCount: 25,
    positiveMarks: 4,
    negativeMarks: 1,
    totalMarks: 100,
    description: "Recent NTA NEET-UG 2025 & 2024 official paper questions with +4 / -1 marking.",
    yearMatchers: ["2025", "2024"],
    examType: "NEET",
  },
  {
    id: "pyq_paper_neet_2023",
    title: "NEET-UG 2023 Official Question Paper",
    exam: "NEET",
    yearLabel: "2023 Paper",
    subjects: ["Biology", "Physics", "Chemistry"],
    durationMinutes: 40,
    questionCount: 20,
    positiveMarks: 4,
    negativeMarks: 1,
    totalMarks: 80,
    description: "Direct NTA NEET 2023 NCERT-based question paper with full explanations.",
    yearMatchers: ["2023"],
    examType: "NEET",
  },
  {
    id: "pyq_paper_neet_archive",
    title: "NEET-UG 2019–2022 Archive Question Paper",
    exam: "NEET",
    yearLabel: "2019–2022 Paper",
    subjects: ["Biology", "Physics", "Chemistry"],
    durationMinutes: 45,
    questionCount: 25,
    positiveMarks: 4,
    negativeMarks: 1,
    totalMarks: 100,
    description: "Compiled NEET-UG 2019–2022 classic paper questions across Botany, Zoology, Physics & Chemistry.",
    yearMatchers: ["2022", "2021", "2020", "2019"],
    examType: "NEET",
  },
  {
    id: "pyq_paper_jee_2025",
    title: "JEE Main 2025 & 2024 Shift Question Paper",
    exam: "JEE",
    yearLabel: "2025–2024 Paper",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    durationMinutes: 45,
    questionCount: 20,
    positiveMarks: 4,
    negativeMarks: 1,
    totalMarks: 80,
    description: "NTA JEE Main 2025 & 2024 session paper problems with +4 / -1 negative marking.",
    yearMatchers: ["2025", "2024"],
    examType: "JEE_MAIN",
  },
  {
    id: "pyq_paper_jee_2023",
    title: "JEE Main 2023 Official Question Paper",
    exam: "JEE",
    yearLabel: "2023 Paper",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    durationMinutes: 40,
    questionCount: 15,
    positiveMarks: 4,
    negativeMarks: 1,
    totalMarks: 60,
    description: "Actual JEE Main 2023 Physics, Chemistry & Mathematics shift problems.",
    yearMatchers: ["2023"],
    examType: "JEE_MAIN",
  },
  {
    id: "pyq_paper_jee_archive",
    title: "JEE Main 2019–2022 Archive Question Paper",
    exam: "JEE",
    yearLabel: "2019–2022 Paper",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    durationMinutes: 45,
    questionCount: 20,
    positiveMarks: 4,
    negativeMarks: 1,
    totalMarks: 80,
    description: "Past JEE Main 2019–2022 high-frequency concepts across PCM.",
    yearMatchers: ["2022", "2021", "2020", "2019"],
    examType: "JEE_MAIN",
  },
];

export function getPreviousYearPaperQuestions(paperId: string): PlatformQuestion[] {
  const def = PYQ_PAPER_DEFS.find((p) => p.id === paperId);
  if (!def) return getBuiltInPyqQuestions().slice(0, 20);

  const allPyqs = getBuiltInPyqQuestions();
  const examSpecific = allPyqs.filter((q) => q.exam === def.exam);

  const exactYearMatches = examSpecific.filter((q) => {
    const yr = String(q.pyqYear || "");
    return def.yearMatchers.some((m) => yr.includes(m));
  });

  const combined = deduplicatePlatformQuestions([
    ...exactYearMatches,
    ...examSpecific,
    ...allPyqs.filter((q) => q.exam !== "NEET" || def.exam === "NEET"),
  ]).slice(0, def.questionCount);

  return combined.map((q, idx) => ({
    ...q,
    id: `${paperId}_q_${idx + 1}_${q.id}`,
    testId: paperId,
    marks: def.positiveMarks,
    negativeMarks: def.negativeMarks,
  }));
}

export function getPreviousYearPapers(): Array<{ meta: PyqPaperMeta; test: PlatformMockTest; actualCount: number }> {
  return PYQ_PAPER_DEFS.map((meta) => {
    const qs = getPreviousYearPaperQuestions(meta.id);
    const actualCount = qs.length;
    const test: PlatformMockTest = {
      id: meta.id,
      title: meta.title,
      exam: meta.exam,
      testType: "Previous Year",
      subjects: meta.subjects,
      durationMinutes: meta.durationMinutes,
      totalMarks: actualCount * meta.positiveMarks,
      positiveMarks: meta.positiveMarks,
      negativeMarks: meta.negativeMarks,
      questionCount: actualCount,
      isPublished: true,
      isBuiltIn: true,
      isFree: true,
      price: 0,
      description: meta.description,
      createdAt: 1797000000000,
    };
    return { meta, test, actualCount };
  });
}

// =====================================================================
// IMP 33 BRAND-NEW PYQs (11 MHT-CET + 11 NEET + 11 JEE = 33)
// =====================================================================

export function getImp33Questions(examFilter: "ALL" | ExamCategory = "ALL"): PlatformQuestion[] {
  const filtered = IMP_33_PYQ_QUESTIONS.filter((q) => {
    const mapped = mapExam(q.exam);
    return examFilter === "ALL" || mapped === examFilter;
  });

  return deduplicatePlatformQuestions(
    filtered.map((q) =>
      toPlatformQuestion(
        q,
        undefined,
        q.exam === "MHT_CET" && q.subject === "Mathematics" ? 2 : q.exam === "MHT_CET" ? 1 : 4,
        q.exam === "MHT_CET" ? 0 : 1
      )
    )
  );
}

export function buildImp33ExamTest(
  mode: "ALL" | "MHT-CET" | "NEET" | "JEE",
  options?: { durationMinutes?: number; negativeMarking?: boolean }
): { test: PlatformMockTest; questions: PlatformQuestion[] } {
  const rawQuestions = getImp33Questions(mode);
  const useNeg =
    options?.negativeMarking !== undefined
      ? options.negativeMarking
      : mode === "NEET" || mode === "JEE";

  const testId = `imp_pyq_${mode.toLowerCase().replace(/[^a-z]/g, "")}_${rawQuestions.length}`;
  const questions: PlatformQuestion[] = rawQuestions.map((q) => {
    const pos = mode === "MHT-CET" ? (q.subject === "Mathematics" ? 2 : 1) : 4;
    const neg = useNeg ? (q.exam === "MHT-CET" ? 0 : 1) : 0;
    return {
      ...q,
      testId,
      marks: pos,
      negativeMarks: neg,
    };
  });

  const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 4), 0);
  const titleMap: Record<string, string> = {
    ALL: "IMP 33 Master PYQ Exam (11 CET + 11 NEET + 11 JEE)",
    "MHT-CET": "IMP 11 PYQ — MHT-CET Main Exam Paper",
    NEET: "IMP 11 PYQ — NEET-UG Main Exam Paper",
    JEE: "IMP 11 PYQ — JEE Main Exam Paper",
  };

  const defaultMins = mode === "ALL" ? 45 : mode === "JEE" ? 22 : 18;
  const durationMinutes = Math.max(5, options?.durationMinutes || defaultMins);

  const test: PlatformMockTest = {
    id: testId,
    title: titleMap[mode] || titleMap.ALL,
    exam: mode === "ALL" ? "MHT-CET" : mode,
    testType: "Previous Year",
    subjects:
      mode === "NEET"
        ? ["Biology", "Physics", "Chemistry"]
        : mode === "JEE"
        ? ["Physics", "Chemistry", "Mathematics"]
        : ["Physics", "Chemistry", "Mathematics", "Biology"],
    durationMinutes,
    totalMarks,
    positiveMarks: mode === "MHT-CET" ? 2 : 4,
    negativeMarks: useNeg ? 1 : 0,
    questionCount: questions.length,
    isPublished: true,
    isBuiltIn: true,
    isFree: true,
    price: 0,
    description: "100% brand-new main-exam IMP PYQ set curated for final rank boost.",
    createdAt: Date.now(),
  };

  return { test, questions };
}

// =====================================================================
// IMP 250+ PRACTICE BANK & 11 FULL MAIN-EXAM-PATTERN TEST SERIES
// =====================================================================

export type MainExamBlueprintId = "NEET_720" | "CET_PCM_200" | "CET_PCB_200" | "JEE_300";

export interface MainExamBlueprint {
  id: MainExamBlueprintId;
  exam: ExamCategory;
  label: string;
  shortLabel: string;
  totalQuestions: number;
  totalMarks: number;
  durationMinutes: number;
  markingLabel: string;
  subjects: SubjectName[];
  distribution: Array<{ subject: SubjectName; count: number; marksEach: number; negEach: number }>;
}

export const MAIN_EXAM_BLUEPRINTS: MainExamBlueprint[] = [
  {
    id: "NEET_720",
    exam: "NEET",
    label: "NEET-UG Full Paper (720 Marks)",
    shortLabel: "NEET 720 Marks",
    totalQuestions: 180,
    totalMarks: 720,
    durationMinutes: 200,
    markingLabel: "+4 Correct / -1 Wrong",
    subjects: ["Biology", "Physics", "Chemistry"],
    distribution: [
      { subject: "Biology", count: 90, marksEach: 4, negEach: 1 },
      { subject: "Physics", count: 45, marksEach: 4, negEach: 1 },
      { subject: "Chemistry", count: 45, marksEach: 4, negEach: 1 },
    ],
  },
  {
    id: "CET_PCM_200",
    exam: "MHT-CET",
    label: "MHT-CET PCM Full Paper (200 Marks)",
    shortLabel: "CET PCM 200",
    totalQuestions: 150,
    totalMarks: 200,
    durationMinutes: 180,
    markingLabel: "Phy/Chem +1, Maths +2 (0 Neg)",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    distribution: [
      { subject: "Physics", count: 50, marksEach: 1, negEach: 0 },
      { subject: "Chemistry", count: 50, marksEach: 1, negEach: 0 },
      { subject: "Mathematics", count: 50, marksEach: 2, negEach: 0 },
    ],
  },
  {
    id: "CET_PCB_200",
    exam: "MHT-CET",
    label: "MHT-CET PCB Full Paper (200 Marks)",
    shortLabel: "CET PCB 200",
    totalQuestions: 200,
    totalMarks: 200,
    durationMinutes: 180,
    markingLabel: "+1 Correct (0 Neg)",
    subjects: ["Physics", "Chemistry", "Biology"],
    distribution: [
      { subject: "Physics", count: 50, marksEach: 1, negEach: 0 },
      { subject: "Chemistry", count: 50, marksEach: 1, negEach: 0 },
      { subject: "Biology", count: 100, marksEach: 1, negEach: 0 },
    ],
  },
  {
    id: "JEE_300",
    exam: "JEE",
    label: "JEE Main Full Paper (300 Marks)",
    shortLabel: "JEE 300 Marks",
    totalQuestions: 75,
    totalMarks: 300,
    durationMinutes: 180,
    markingLabel: "+4 Correct / -1 Wrong",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    distribution: [
      { subject: "Physics", count: 25, marksEach: 4, negEach: 1 },
      { subject: "Chemistry", count: 25, marksEach: 4, negEach: 1 },
      { subject: "Mathematics", count: 25, marksEach: 4, negEach: 1 },
    ],
  },
];

export function getImp250QuestionBank(examFilter: "ALL" | ExamCategory = "ALL"): PlatformQuestion[] {
  const mappedAll = deduplicatePlatformQuestions(
    FULL_IMP_MASTER_POOL.map((q) =>
      toPlatformQuestion(
        q,
        undefined,
        q.exam === "MHT_CET" && q.subject === "Mathematics" ? 2 : q.exam === "MHT_CET" ? 1 : 4,
        q.exam === "MHT_CET" ? 0 : 1
      )
    )
  );
  if (examFilter === "ALL") return mappedAll.slice(0, 250);
  const matching = mappedAll.filter((q) => q.exam === examFilter);
  if (matching.length >= 250) return matching.slice(0, 250);
  // Fill remaining slots cleanly from matching science subjects in the unique bank
  const allowedSubjects =
    examFilter === "NEET"
      ? new Set<SubjectName>(["Biology", "Physics", "Chemistry"])
      : examFilter === "JEE"
      ? new Set<SubjectName>(["Physics", "Chemistry", "Mathematics"])
      : new Set<SubjectName>(["Physics", "Chemistry", "Mathematics", "Biology"]);
  const extras = mappedAll.filter(
    (q) => q.exam !== examFilter && allowedSubjects.has(q.subject)
  );
  return [...matching, ...extras].slice(0, 250);
}

export function getImpUniquePoolCount(): number {
  return FULL_IMP_MASTER_POOL.length;
}

function rotateArray<T>(items: T[], offset: number): T[] {
  if (items.length === 0) return [];
  const shift = ((offset % items.length) + items.length) % items.length;
  return [...items.slice(shift), ...items.slice(0, shift)];
}

export function buildImpMainExamTest(
  blueprintId: MainExamBlueprintId,
  seriesNumber = 1
): { test: PlatformMockTest; questions: PlatformQuestion[] } {
  const bp = MAIN_EXAM_BLUEPRINTS.find((b) => b.id === blueprintId) || MAIN_EXAM_BLUEPRINTS[0];
  const paperNo = Math.max(1, Math.min(11, seriesNumber));
  const testId = `imp_series_${bp.id.toLowerCase()}_${String(paperNo).padStart(2, "0")}`;

  const collected: PlatformQuestion[] = [];
  const globalUsedIds = new Set<string>();

  for (const dist of bp.distribution) {
    const examMatch = FULL_IMP_MASTER_POOL.filter(
      (q) => mapExam(q.exam) === bp.exam && mapSubject(q.subject) === dist.subject
    );
    const sameSubject = FULL_IMP_MASTER_POOL.filter(
      (q) => mapExam(q.exam) !== bp.exam && mapSubject(q.subject) === dist.subject
    );
    const rotatedPool = [
      ...rotateArray(examMatch, (paperNo - 1) * 7),
      ...rotateArray(sameSubject, (paperNo - 1) * 11),
    ];

    const picked: Question[] = [];
    for (const q of rotatedPool) {
      if (picked.length >= dist.count) break;
      if (globalUsedIds.has(q.id)) continue;
      globalUsedIds.add(q.id);
      picked.push(q);
    }

    // If a single subject pool is smaller than the real-exam target (e.g. 100 Bio for PCB),
    // cycle deterministically from the rotated subject pool with unique question instance IDs
    // so the paper always hits the exact official exam count & mark total.
    let wrapIdx = 0;
    while (picked.length < dist.count && rotatedPool.length > 0) {
      picked.push(rotatedPool[wrapIdx % rotatedPool.length]);
      wrapIdx += 1;
    }

    picked.forEach((q, idx) => {
      const base = toPlatformQuestion(q, testId, dist.marksEach, dist.negEach);
      collected.push({
        ...base,
        id: `${testId}_${dist.subject.toLowerCase().slice(0, 3)}_${idx + 1}_${q.id}`,
        exam: bp.exam,
        subject: dist.subject,
        marks: dist.marksEach,
        negativeMarks: dist.negEach,
      });
    });
  }

  const totalMarks = collected.reduce((sum, q) => sum + (q.marks || 0), 0);
  const test: PlatformMockTest = {
    id: testId,
    title: `${bp.label} — IMP Series Paper #${String(paperNo).padStart(2, "0")}`,
    exam: bp.exam,
    testType: "Full-Length",
    subjects: bp.subjects,
    durationMinutes: bp.durationMinutes,
    totalMarks,
    positiveMarks: bp.distribution[0]?.marksEach || 4,
    negativeMarks: bp.distribution[0]?.negEach || 0,
    questionCount: collected.length,
    isPublished: true,
    isBuiltIn: true,
    isFree: true,
    price: 0,
    description: `Main-exam pattern paper #${paperNo} of 11 (${bp.markingLabel}). Single attempt with PDF answer & solution report on submit.`,
    createdAt: 1797000000000,
  };

  return { test, questions: collected };
}

export function getImpMainExamSeries(blueprintId: MainExamBlueprintId): PlatformMockTest[] {
  const bp = MAIN_EXAM_BLUEPRINTS.find((b) => b.id === blueprintId) || MAIN_EXAM_BLUEPRINTS[0];
  return Array.from({ length: 11 }, (_, idx) => {
    const paperNo = idx + 1;
    const testId = `imp_series_${bp.id.toLowerCase()}_${String(paperNo).padStart(2, "0")}`;
    return {
      id: testId,
      title: `${bp.label} — IMP Series Paper #${String(paperNo).padStart(2, "0")}`,
      exam: bp.exam,
      testType: "Full-Length",
      subjects: bp.subjects,
      durationMinutes: bp.durationMinutes,
      totalMarks: bp.totalMarks,
      positiveMarks: bp.distribution[0]?.marksEach || 4,
      negativeMarks: bp.distribution[0]?.negEach || 0,
      questionCount: bp.totalQuestions,
      isPublished: true,
      isBuiltIn: true,
      isFree: true,
      price: 0,
      description: `Official pattern Paper #${paperNo} of 11 · ${bp.markingLabel}`,
      createdAt: 1797000000000 - idx * 1000,
    };
  });
}

let cachedBuiltInTests: PlatformMockTest[] | null = null;

export function getBuiltInMockTests(): PlatformMockTest[] {
  if (cachedBuiltInTests) return cachedBuiltInTests;

  const grandSims = getAllGrandSimulations();
  const baseTime = 1797000000000;

  const grandTests: PlatformMockTest[] = grandSims.map((t, idx) => {
    const exam = mapExam(t.exam);
    // Keep only the very first 2 tests as Free Demo; all remaining full mocks require paid access
    const isFree = idx < 2;
    const price = isFree ? 0 : exam === "MHT-CET" ? 29 : 49;
    return {
      id: t.id,
      title: t.title,
      exam,
      testType: "Full-Length",
      subjects: (t.subjectsIncluded || ["Physics", "Chemistry"]).map(mapSubject),
      durationMinutes: t.durationMinutes || 120,
      totalMarks: t.totalMarks || 200,
      positiveMarks: t.markingScheme?.correct || 4,
      negativeMarks: Math.abs(t.markingScheme?.incorrect || 0),
      questionCount: t.totalQuestions || 50,
      isPublished: true,
      isBuiltIn: true,
      isFree,
      price,
      description: t.syllabusCoverage || t.description || "Full syllabus mock examination.",
      createdAt: baseTime - idx * 3600000,
    };
  });

  // Include all structured Practice Sets (Subject-wise, Chapter-wise, PYQ Sprint)
  PRACTICE_PACK_MAP.clear();
  const practiceTests: PlatformMockTest[] = [];
  const exams: ExamType[] = ["MHT_CET", "NEET", "JEE_MAIN"];
  let pIdx = 0;

  for (const examType of exams) {
    const packs = getPracticeSetsCatalog(examType);
    const exam = mapExam(examType);
    for (const pack of packs) {
      const testId = `pset_${pack.id}`;
      PRACTICE_PACK_MAP.set(testId, { exam: examType, pack });
      practiceTests.push({
        id: testId,
        title: `${exam} · ${pack.title}`,
        exam,
        testType: mapPracticeCategory(pack.category),
        subjects:
          pack.subject === "All"
            ? exam === "NEET"
              ? ["Biology", "Physics", "Chemistry"]
              : ["Physics", "Chemistry", "Mathematics"]
            : [mapSubject(pack.subject)],
        chapter: pack.chapter === "All" ? undefined : pack.chapter,
        durationMinutes: Math.max(20, Math.round(pack.questionCount * 1.2)),
        totalMarks: exam === "MHT-CET" ? pack.questionCount * 2 : pack.questionCount * 4,
        positiveMarks: exam === "MHT-CET" ? 2 : 4,
        negativeMarks: exam === "MHT-CET" ? 0 : 1,
        questionCount: pack.questionCount,
        isPublished: true,
        isBuiltIn: true,
        isFree: false,
        price: exam === "MHT-CET" ? 29 : 49,
        description: pack.subtitle,
        createdAt: baseTime - 500000000 - pIdx * 60000,
      });
      pIdx += 1;
    }
  }

  cachedBuiltInTests = [...grandTests, ...practiceTests];
  return cachedBuiltInTests;
}

export function getBuiltInTestQuestions(testId: string): PlatformQuestion[] {
  // 0a. Check IMP 11-Paper Full Main-Exam Series
  if (testId.startsWith("imp_series_")) {
    const match = testId.match(/^imp_series_(neet_720|cet_pcm_200|cet_pcb_200|jee_300)_(\d{2})$/);
    if (match) {
      const bpId = match[1].toUpperCase() as MainExamBlueprintId;
      const num = parseInt(match[2], 10);
      return buildImpMainExamTest(bpId, num).questions;
    }
  }

  // 0. Check IMP 33 PYQ Setup Tests
  if (testId.startsWith("imp_pyq_")) {
    if (testId.includes("mhtcet")) return buildImp33ExamTest("MHT-CET").questions;
    if (testId.includes("neet")) return buildImp33ExamTest("NEET").questions;
    if (testId.includes("jee")) return buildImp33ExamTest("JEE").questions;
    return buildImp33ExamTest("ALL").questions;
  }

  // 0b. Check Year-wise Previous Year Question Papers
  if (testId.startsWith("pyq_paper_")) {
    return getPreviousYearPaperQuestions(testId);
  }

  // Ensure PRACTICE_PACK_MAP is populated even if called before getBuiltInMockTests()
  if (PRACTICE_PACK_MAP.size === 0) {
    getBuiltInMockTests();
  }

  // 1. Check Practice Set Pack
  const packEntry = PRACTICE_PACK_MAP.get(testId);
  if (packEntry) {
    try {
      const qs = buildQuestionsForPracticeSet(packEntry.pack, packEntry.exam, ALL_LEGACY_QUESTIONS);
      if (Array.isArray(qs) && qs.length > 0) {
        const pos = packEntry.exam === "MHT_CET" ? 2 : 4;
        const neg = packEntry.exam === "MHT_CET" ? 0 : 1;
        return deduplicatePlatformQuestions(qs.map((q) => toPlatformQuestion(q, testId, pos, neg)));
      }
    } catch {}
  }

  // 2. Check all 110+ Grand Mock Simulations (full question count, zero 60-Q truncation)
  const allSims = getAllGrandSimulations();
  const grand = allSims.find((t) => t.id === testId);
  if (grand) {
    try {
      const qs = buildGrandMockQuestionSet(grand, ALL_LEGACY_QUESTIONS);
      if (Array.isArray(qs) && qs.length > 0) {
        return deduplicatePlatformQuestions(
          qs.map((q) =>
            toPlatformQuestion(
              q,
              testId,
              grand.exam === "MHT_CET" && q.subject === "Mathematics"
                ? 2
                : grand.markingScheme?.correct || 4,
              Math.abs(grand.markingScheme?.incorrect || 0)
            )
          )
        );
      }
    } catch {}
  }

  return getBuiltInQuestions().slice(0, 40).map((q) => ({ ...q, testId }));
}

export function getBuiltInNotes(): StudyNote[] {
  return TOPIC_NOTES_DATA.map((n, idx) => ({
    id: `builtin_${n.id}`,
    builtInNoteId: n.id,
    isBuiltIn: true,
    title: n.title || n.chapter,
    subject: mapSubject(n.subject),
    chapter: n.chapter,
    examCategory: mapExam(n.exams?.[0]),
    description: n.summary,
    allowDownload: true,
    importantQuestionsCount: n.solvedExamples?.length || 0,
    pyqCount: n.points100?.length || 0,
    uploadedAt: 1797000000000 - (idx + 1) * 3600 * 1000 * 8,
  }));
}

export function getBuiltInNoteDetail(noteId: string) {
  const rawId = noteId.replace(/^builtin_/, "");
  return TOPIC_NOTES_DATA.find((n) => n.id === rawId) || null;
}

export const SUBJECT_LIST: SubjectName[] = ["Physics", "Chemistry", "Mathematics", "Biology"];
export const EXAM_LIST: ExamCategory[] = ["MHT-CET", "NEET", "JEE", "11th", "12th"];
