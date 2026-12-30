import { INITIAL_QUESTIONS } from "../../data/initialQuestions";
import { GRAND_MOCK_TESTS, buildGrandMockQuestionSet } from "../../data/grandMockTestsData";
import { TOPIC_NOTES_DATA } from "../../data/topicNotesData";
import { PYQ_QUESTIONS } from "../../data/pyqQuestionsData";
import {
  ExamCategory,
  PlatformMockTest,
  PlatformQuestion,
  StudyNote,
  SubjectName,
} from "../types";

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

export function getBuiltInQuestions(): PlatformQuestion[] {
  return INITIAL_QUESTIONS.map((q) => ({
    id: q.id,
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
    marks: q.exam === "MHT_CET" && q.subject === "Mathematics" ? 2 : q.exam === "MHT_CET" ? 1 : 4,
    negativeMarks: q.exam === "MHT_CET" ? 0 : 1,
    pyqYear: q.pyqYear,
  }));
}

export function getBuiltInPyqQuestions(): PlatformQuestion[] {
  return PYQ_QUESTIONS.map((q) => ({
    id: q.id,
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
    explanation: q.explanation || "Step-by-step concept review.",
    formula: q.formula,
    marks: q.exam === "MHT_CET" ? 2 : 4,
    negativeMarks: q.exam === "MHT_CET" ? 0 : 1,
    pyqYear: q.pyqYear || "PYQ",
  }));
}

export function getBuiltInMockTests(): PlatformMockTest[] {
  return GRAND_MOCK_TESTS.slice(0, 12).map((t, idx) => ({
    id: t.id,
    title: t.title,
    exam: mapExam(t.exam),
    testType: "Full-Length",
    subjects: (t.subjectsIncluded || ["Physics", "Chemistry"]).map(mapSubject),
    durationMinutes: t.durationMinutes || 120,
    totalMarks: t.totalMarks || 200,
    positiveMarks: t.markingScheme?.correct || 4,
    negativeMarks: Math.abs(t.markingScheme?.incorrect || 0),
    questionCount: t.totalQuestions || 50,
    isPublished: true,
    isBuiltIn: true,
    description: t.syllabusCoverage || "Full syllabus mock examination.",
    createdAt: Date.now() - (idx + 1) * 86400000,
  }));
}

export function getBuiltInTestQuestions(testId: string): PlatformQuestion[] {
  const grand = GRAND_MOCK_TESTS.find((t) => t.id === testId);
  if (grand) {
    try {
      const qs = buildGrandMockQuestionSet(grand, INITIAL_QUESTIONS);
      if (Array.isArray(qs) && qs.length > 0) {
        return qs.slice(0, Math.min(qs.length, 60)).map((q) => ({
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
          explanation: q.explanation || "",
          formula: q.formula,
          marks:
            grand.exam === "MHT_CET" && q.subject === "Mathematics"
              ? 2
              : grand.markingScheme?.correct || 4,
          negativeMarks: Math.abs(grand.markingScheme?.incorrect || 0),
          pyqYear: q.pyqYear,
        }));
      }
    } catch {}
  }

  // Subject/Chapter fallback slices
  const all = getBuiltInQuestions();
  return all.slice(0, 25).map((q) => ({ ...q, testId }));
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
    uploadedAt: Date.now() - (idx + 1) * 3600 * 1000 * 8,
  }));
}

export function getBuiltInNoteDetail(noteId: string) {
  const rawId = noteId.replace(/^builtin_/, "");
  return TOPIC_NOTES_DATA.find((n) => n.id === rawId) || null;
}

export const SUBJECT_LIST: SubjectName[] = ["Physics", "Chemistry", "Mathematics", "Biology"];
export const EXAM_LIST: ExamCategory[] = ["MHT-CET", "NEET", "JEE", "11th", "12th"];
