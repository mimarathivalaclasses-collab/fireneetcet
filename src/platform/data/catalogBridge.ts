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
import { ExamType, Question } from "../../types";
import {
  ExamCategory,
  PlatformMockTest,
  PlatformQuestion,
  StudyNote,
  SubjectName,
  TestCategory,
} from "../types";

const ALL_LEGACY_QUESTIONS: Question[] = [
  ...SPECIAL_1_QUESTIONS,
  ...NEET_180_FULL_QUESTIONS,
  ...INITIAL_QUESTIONS,
  ...EXTRA_QUESTIONS,
  ...PYQ_QUESTIONS,
];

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
  const seen = new Set<string>();
  const out: PlatformQuestion[] = [];
  for (const q of ALL_LEGACY_QUESTIONS) {
    if (!q?.id || seen.has(q.id)) continue;
    seen.add(q.id);
    out.push(toPlatformQuestion(q));
  }
  return out;
}

export function getBuiltInPyqQuestions(): PlatformQuestion[] {
  return PYQ_QUESTIONS.map((q) =>
    toPlatformQuestion(q, undefined, q.exam === "MHT_CET" ? 2 : 4, q.exam === "MHT_CET" ? 0 : 1)
  );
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
        return qs.map((q) => toPlatformQuestion(q, testId, pos, neg));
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
        return qs.map((q) =>
          toPlatformQuestion(
            q,
            testId,
            grand.exam === "MHT_CET" && q.subject === "Mathematics"
              ? 2
              : grand.markingScheme?.correct || 4,
            Math.abs(grand.markingScheme?.incorrect || 0)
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
