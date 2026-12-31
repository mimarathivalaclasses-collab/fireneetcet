import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  FileText,
  GraduationCap,
  HelpCircle,
  History,
  LayoutDashboard,
  LineChart as LineChartIcon,
  Lock,
  LogOut,
  Menu,
  PlayCircle,
  Search,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Announcement,
  Course,
  Enrollment,
  ExamCategory,
  PlatformMockTest,
  PlatformQuestion,
  PlatformStudent,
  StudentTab,
  StudyNote,
  SubjectName,
  TestAttempt,
  TestCategory,
} from "../types";
import { loadLocalSubmittedAttempts, platformApi, setStudentSession } from "../api";
import {
  buildImp33ExamTest,
  buildImpMainExamTest,
  buildImpSubjectTestQuestions,
  DEFAULT_COURSES,
  getBuiltInQuestions,
  getBuiltInTestQuestions,
  getImp250QuestionBank,
  getImp33Questions,
  getImpMainExamSeries,
  getImpSubjectBoosterSeries,
  getImpUniquePoolCount,
  getPreviousYearPaperQuestions,
  getPreviousYearPapers,
  MAIN_EXAM_BLUEPRINTS,
  MainExamBlueprintId,
  SUBJECT_LIST,
} from "../data/catalogBridge";
import { downloadTestReportPdf } from "../utils/testReportPdf";
import { getCourseImage } from "../data/mediaAssets";
import { NotesLibrary } from "./NotesLibrary";
import { BrandMark } from "./BrandMark";

interface StudentDashboardProps {
  student: PlatformStudent;
  courses: Course[];
  allTests: PlatformMockTest[];
  allNotes: StudyNote[];
  announcements: Announcement[];
  onStudentUpdate: (student: PlatformStudent) => void;
  onStartTest: (test: PlatformMockTest) => void;
  onStartCustomTest?: (test: PlatformMockTest, questions: PlatformQuestion[]) => void;
  onLogout: () => void;
  onGoHome: () => void;
}

const SIDEBAR_ITEMS: Array<{
  key: StudentTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "overview", label: "Dashboard", icon: LayoutDashboard },
  { key: "my_courses", label: "My Courses", icon: GraduationCap },
  { key: "mock_tests", label: "Mock Tests", icon: ClipboardList },
  { key: "imp_pyq", label: "IMP Series & 250+ Qs", icon: Sparkles },
  { key: "practice", label: "Practice Questions", icon: HelpCircle },
  { key: "notes", label: "Study Notes", icon: FileText },
  { key: "pyq", label: "Previous Year Papers", icon: History },
  { key: "results", label: "Results & Analytics", icon: LineChartIcon },
  { key: "bookmarks", label: "Bookmarks", icon: Bookmark },
  { key: "profile", label: "Profile", icon: User },
];

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  student,
  courses,
  allTests,
  allNotes,
  announcements,
  onStudentUpdate,
  onStartTest,
  onStartCustomTest,
  onLogout,
  onGoHome,
}) => {
  const [tab, setTab] = useState<StudentTab>("overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [bookmarks, setBookmarks] = useState<
    Array<{ id: string; itemId: string; itemType: "note" | "question"; title: string; meta: string; createdAt: number }>
  >([]);
  const [practiceSubject, setPracticeSubject] = useState<SubjectName | "All">("All");
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Mock Tests exam & category filters
  const [mockExamFilter, setMockExamFilter] = useState<"All" | "MHT-CET" | "NEET" | "JEE">("All");
  const [mockTypeFilter, setMockTypeFilter] = useState<"All" | TestCategory>("All");
  const [mockSearch, setMockSearch] = useState("");

  // Previous Year Papers exam & preview state
  const [pyqExamFilter, setPyqExamFilter] = useState<"All" | "MHT-CET" | "NEET" | "JEE">("All");
  const [pyqStreamFilter, setPyqStreamFilter] = useState<"All" | "PCM" | "PCB">("All");
  const [pyqYearFilter, setPyqYearFilter] = useState<string>("All");
  const [previewPaperId, setPreviewPaperId] = useState<string | null>(null);
  const [previewVisibleCount, setPreviewVisibleCount] = useState<number>(25);

  // IMP Main-Exam Blueprints, 21-Paper Series, Subject Boosters & 250+ Bank state
  const [impBlueprintId, setImpBlueprintId] = useState<MainExamBlueprintId>("NEET_720");
  const [impSubjectFilter, setImpSubjectFilter] = useState<SubjectName>("Physics");
  const [impBankFilter, setImpBankFilter] = useState<"ALL" | "MHT-CET" | "NEET" | "JEE">("ALL");
  const [showImpBank, setShowImpBank] = useState<boolean>(false);
  const [impBankVisibleCount, setImpBankVisibleCount] = useState<number>(25);
  const [impBankAnswers, setImpBankAnswers] = useState<Record<string, number>>({});
  const [downloadingPdfId, setDownloadingPdfId] = useState<string | null>(null);

  // IMP 33 PYQs Main-Exam Setup state
  const [impMode, setImpMode] = useState<"ALL" | "MHT-CET" | "NEET" | "JEE">("ALL");
  const [impDuration, setImpDuration] = useState<number>(45);
  const [impNegMarking, setImpNegMarking] = useState<boolean>(true);
  const [showImpSolutions, setShowImpSolutions] = useState<boolean>(false);
  const [impAnswers, setImpAnswers] = useState<Record<string, number>>({});

  // Profile form state
  const [profName, setProfName] = useState(student.name);
  const [profEmail, setProfEmail] = useState(student.email || "");
  const [profClass, setProfClass] = useState(student.className || "");
  const [profExam, setProfExam] = useState<ExamCategory>(student.examTarget);
  const [currPw, setCurrPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePw, setDeletePw] = useState("");

  const effectiveCourses = useMemo(
    () => (courses && courses.length > 0 ? courses : DEFAULT_COURSES),
    [courses]
  );
  const practicePool = useMemo(() => getBuiltInQuestions(), []);
  const qotdQuestion = useMemo(() => practicePool[0] || null, [practicePool]);
  const [qotdOpt, setQotdOpt] = useState<number | null>(null);
  const pyqPapers = useMemo(() => getPreviousYearPapers(), []);
  const impQuestions = useMemo(() => getImp33Questions(impMode), [impMode]);
  const impUniquePoolCount = useMemo(() => getImpUniquePoolCount(), []);
  const activeImpBlueprint = useMemo(
    () => MAIN_EXAM_BLUEPRINTS.find((b) => b.id === impBlueprintId) || MAIN_EXAM_BLUEPRINTS[0],
    [impBlueprintId]
  );
  const impSeriesPapers = useMemo(
    () => getImpMainExamSeries(impBlueprintId, 21),
    [impBlueprintId]
  );
  const impSubjectPapers = useMemo(
    () => getImpSubjectBoosterSeries(impSubjectFilter),
    [impSubjectFilter]
  );
  const impBank250 = useMemo(
    () => getImp250QuestionBank(impBankFilter),
    [impBankFilter]
  );

  useEffect(() => {
    Promise.all([
      platformApi.getEnrollments().catch(() => ({ enrollments: [] })),
      platformApi.getAttempts().catch(() => ({ attempts: [] })),
      platformApi.getBookmarks().catch(() => ({ bookmarks: [] })),
    ]).then(([enr, att, bm]) => {
      setEnrollments(enr.enrollments || []);
      setAttempts(att.attempts || []);
      setBookmarks(bm.bookmarks || []);
    });
  }, [student.id]);

  // Combine Firestore attempts with localStorage cache so solved tests stay locked immediately
  const submittedAttempts = useMemo(() => {
    const map = new Map<string, TestAttempt>();
    for (const a of loadLocalSubmittedAttempts(student.id)) {
      if (a.status === "submitted" && a.testId) map.set(a.testId, a);
    }
    for (const a of attempts) {
      if (a.status === "submitted" && a.testId) {
        const prev = map.get(a.testId);
        if (!prev || (a.submittedAt || a.updatedAt) >= (prev.submittedAt || prev.updatedAt)) {
          map.set(a.testId, a);
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => (b.submittedAt || b.updatedAt || 0) - (a.submittedAt || a.updatedAt || 0)
    );
  }, [attempts, student.id]);

  const submittedByTestId = useMemo(() => {
    const map = new Map<string, TestAttempt>();
    for (const a of submittedAttempts) {
      if (a.testId && !map.has(a.testId)) map.set(a.testId, a);
    }
    return map;
  }, [submittedAttempts]);

  const inProgressAttempt = useMemo(
    () => attempts.find((a) => a.status === "in_progress" && !submittedByTestId.has(a.testId)),
    [attempts, submittedByTestId]
  );

  const handleDownloadAttemptPdf = async (attempt: TestAttempt) => {
    setError(null);
    setDownloadingPdfId(attempt.testId);
    try {
      const matchedTest = allTests.find((t) => t.id === attempt.testId);
      let qs: PlatformQuestion[] = [];
      if (
        attempt.testId.startsWith("imp_series_") ||
        attempt.testId.startsWith("imp_sub_") ||
        attempt.testId.startsWith("imp_pyq_") ||
        attempt.testId.startsWith("pyq_paper_") ||
        attempt.testId.startsWith("pset_") ||
        matchedTest?.isBuiltIn
      ) {
        qs = getBuiltInTestQuestions(attempt.testId);
      } else {
        const res = await platformApi.getMockTestQuestions(attempt.testId);
        qs = res.questions || [];
        if (qs.length === 0) {
          qs = getBuiltInTestQuestions(attempt.testId);
        }
      }
      if (qs.length === 0) {
        setError("Could not load questions to generate PDF for this test.");
        return;
      }
      downloadTestReportPdf(attempt, qs);
      setNotice(`PDF downloaded: ${attempt.testTitle}`);
    } catch (err: any) {
      setError(err?.message || "Could not generate PDF report.");
    } finally {
      setDownloadingPdfId(null);
    }
  };

  const avgScore = useMemo(() => {
    if (submittedAttempts.length === 0) return 0;
    const sum = submittedAttempts.reduce((acc, a) => {
      return acc + (a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : a.accuracy || 0);
    }, 0);
    return Math.round(sum / submittedAttempts.length);
  }, [submittedAttempts]);

  const chartData = useMemo(() => {
    return submittedAttempts
      .slice(0, 8)
      .reverse()
      .map((a, idx) => ({
        name: `T${idx + 1}`,
        scorePct: a.totalMarks > 0 ? Math.round((a.score / a.totalMarks) * 100) : 0,
        accuracy: a.accuracy || 0,
      }));
  }, [submittedAttempts]);

  const enrolledCourseIds = useMemo(
    () => new Set(enrollments.map((e) => e.courseId)),
    [enrollments]
  );

  const bookmarkedNoteIds = useMemo(
    () => new Set(bookmarks.filter((b) => b.itemType === "note").map((b) => b.itemId)),
    [bookmarks]
  );

  const handleEnroll = async (courseId: string) => {
    setError(null);
    setNotice(null);
    try {
      const res = await platformApi.enrollInCourse(courseId, student.id, student.mobile);
      setEnrollments((prev) =>
        prev.some((e) => e.courseId === courseId) ? prev : [res.enrollment, ...prev]
      );
      setNotice("Successfully enrolled in course.");
    } catch (err: any) {
      setError(err?.message || "Could not enroll right now.");
    }
  };

  const handleToggleNoteBookmark = async (note: StudyNote) => {
    try {
      const res = await platformApi.toggleBookmark({
        itemId: note.id,
        itemType: "note",
        title: note.title,
        meta: `${note.subject} · ${note.examCategory}`,
      });
      if (res.bookmarked) {
        setBookmarks((prev) => [
          {
            id: `bm_${Date.now()}`,
            itemId: note.id,
            itemType: "note",
            title: note.title,
            meta: `${note.subject} · ${note.examCategory}`,
            createdAt: Date.now(),
          },
          ...prev,
        ]);
      } else {
        setBookmarks((prev) => prev.filter((b) => !(b.itemId === note.id && b.itemType === "note")));
      }
    } catch {}
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const res = await platformApi.updateStudentProfile({
        name: profName.trim(),
        email: profEmail.trim(),
        className: profClass.trim(),
        examTarget: profExam,
      });
      onStudentUpdate(res.student);
      setNotice("Profile updated successfully.");
    } catch (err: any) {
      setError(err?.message || "Failed to update profile.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await platformApi.changeStudentPassword(currPw, newPw);
      setCurrPw("");
      setNewPw("");
      setNotice("Password updated successfully.");
    } catch (err: any) {
      setError(err?.message || "Could not change password.");
    }
  };

  const handleExportMyData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: student,
      enrollments,
      attempts,
      bookmarks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mimarathiwala_student_data_${student.mobile}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Your personal data export (JSON) has been downloaded.");
  };

  const handleConfirmDeleteAccount = async () => {
    setError(null);
    try {
      await platformApi.deleteSelfAccount(student.mobile, deletePw);
      setStudentSession(null, null);
      onLogout();
    } catch (err: any) {
      setError(err?.message || "Could not delete account. Verify your password.");
    }
  };

  const filteredPractice = useMemo(
    () =>
      practicePool
        .filter((q) => practiceSubject === "All" || q.subject === practiceSubject)
        .slice(0, 30),
    [practicePool, practiceSubject]
  );

  const filteredMockTests = useMemo(() => {
    const q = mockSearch.trim().toLowerCase();
    return allTests.filter((t) => {
      if (mockExamFilter !== "All" && t.exam !== mockExamFilter) return false;
      if (mockTypeFilter !== "All" && t.testType !== mockTypeFilter) return false;
      if (q && !`${t.title} ${t.exam} ${t.description} ${t.chapter || ""}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allTests, mockExamFilter, mockTypeFilter, mockSearch]);

  const mockExamCounts = useMemo(
    () => ({
      All: allTests.length,
      "MHT-CET": allTests.filter((t) => t.exam === "MHT-CET").length,
      NEET: allTests.filter((t) => t.exam === "NEET").length,
      JEE: allTests.filter((t) => t.exam === "JEE").length,
    }),
    [allTests]
  );

  const isStudentPaid =
    student.isApproved === true ||
    student.paymentStatus === "paid" ||
    student.paymentStatus === "approved";

  const launchCustomExam = (test: PlatformMockTest, questions: PlatformQuestion[]) => {
    if (onStartCustomTest) {
      onStartCustomTest(test, questions);
    } else {
      onStartTest(test);
    }
  };

  const handleSelectImpMode = (mode: "ALL" | "MHT-CET" | "NEET" | "JEE") => {
    setImpMode(mode);
    setImpDuration(mode === "ALL" ? 45 : mode === "JEE" ? 22 : 18);
    setImpNegMarking(mode === "NEET" || mode === "JEE" || mode === "ALL");
  };

  const selectTab = (next: StudentTab) => {
    setTab(next);
    setMobileMenu(false);
    setNotice(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-slate-200 shrink-0 sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center gap-2.5">
          <button type="button" onClick={onGoHome} className="flex items-center gap-2 cursor-pointer">
            <BrandMark className="w-8 h-8 shrink-0" />
            <span className="text-sm font-bold text-[#172033] truncate">Mi Marathiwala</span>
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => selectTab(item.key)}
                className={`w-full px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-50 text-[#2563EB]"
                    : "text-[#64748B] hover:bg-slate-50 hover:text-[#172033]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onLogout}
            className="w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 flex items-center gap-2.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrandMark className="w-7 h-7" />
          <span className="text-sm font-bold text-[#172033]">Student Portal</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenu((v) => !v)}
          className="p-2 rounded-lg text-[#172033] hover:bg-slate-100 cursor-pointer"
        >
          {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {mobileMenu && (
        <div className="lg:hidden bg-white border-b border-slate-200 p-3 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => selectTab(item.key)}
                className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2.5 cursor-pointer ${
                  tab === item.key ? "bg-blue-50 text-[#2563EB]" : "text-[#172033]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={onLogout}
            className="w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 flex items-center gap-2.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 space-y-6">
        {notice && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6 max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-[#172033]">
                  Welcome back, {student.name}
                </h1>
                <p className="text-sm text-[#64748B] mt-0.5">
                  Target: {student.examTarget} · {student.className || "12th Standard"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectTab("mock_tests")}
                className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
              >
                Start Mock Test
              </button>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Enrolled Courses", value: enrollments.length, color: "text-[#2563EB]" },
                { label: "Total Mock Tests", value: allTests.length, color: "text-[#7C3AED]" },
                {
                  label: "Tests Completed",
                  value: submittedAttempts.length,
                  color: "text-[#172033]",
                },
                { label: "Average Score", value: `${avgScore}%`, color: "text-[#F59E0B]" },
              ].map((kpi) => (
                <div key={kpi.label} className="soft-card rounded-2xl p-5">
                  <div className="text-xs text-[#64748B]">{kpi.label}</div>
                  <div className={`text-2xl sm:text-3xl font-bold tabular-nums mt-1 ${kpi.color}`}>
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Spotlight Card for IMP Main-Exam Series & 250+ Bank */}
            <div className="soft-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-indigo-50 via-blue-50 to-violet-50 border border-indigo-200">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Main-Exam Pattern Series
                </div>
                <div className="text-base sm:text-lg font-bold text-[#172033]">
                  NEET 720 · MHT-CET 200 · JEE 300 (11 Full Papers + 250+ IMP Bank)
                </div>
                <p className="text-xs text-[#64748B]">
                  Single-attempt CBT papers with automatic PDF answer key &amp; detailed solutions on submit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectTab("imp_pyq")}
                className="px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open IMP Series</span>
              </button>
            </div>

            {/* Question of the Day (QOTD) Daily Practice Challenge */}
            {qotdQuestion && (() => {
              const isCorrect = qotdOpt === qotdQuestion.correctOption;
              return (
                <div className="soft-card rounded-2xl p-5 space-y-3.5 border border-emerald-200 bg-gradient-to-br from-white to-emerald-50/30">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Question of the Day (Daily Challenge)
                    </span>
                    <span className="text-xs font-semibold text-[#64748B]">
                      {qotdQuestion.exam} · {qotdQuestion.subject}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-[#172033]">
                    {qotdQuestion.questionText}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {qotdQuestion.options.map((opt, optIdx) => {
                      const answered = qotdOpt !== null;
                      const right = optIdx === qotdQuestion.correctOption;
                      const chosen = optIdx === qotdOpt;
                      let cls = "bg-white border-slate-200 hover:border-emerald-500 text-[#172033]";
                      if (answered && right) {
                        cls = "bg-emerald-50 border-emerald-400 text-emerald-900 font-medium";
                      } else if (answered && chosen && !right) {
                        cls = "bg-red-50 border-red-300 text-red-900";
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setQotdOpt(optIdx)}
                          className={`p-3 rounded-xl border text-left text-xs sm:text-sm cursor-pointer transition-colors ${cls}`}
                        >
                          <strong className="mr-1.5">{String.fromCharCode(65 + optIdx)}.</strong>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {qotdOpt !== null && (
                    <div
                      className={`p-3 rounded-xl text-xs sm:text-sm font-medium ${
                        isCorrect
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-red-50 text-red-800 border border-red-200"
                      }`}
                    >
                      {isCorrect ? "Correct! Great job." : "Incorrect."} {qotdQuestion.explanation}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Continue Learning banner if in-progress attempt exists */}
            {inProgressAttempt && (
              <div className="soft-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 bg-blue-50/50 border-blue-200">
                <div>
                  <div className="text-xs font-semibold text-[#2563EB]">Continue Learning</div>
                  <div className="text-base font-semibold text-[#172033] mt-0.5">
                    {inProgressAttempt.testTitle}
                  </div>
                  <div className="text-xs text-[#64748B] tabular-nums">
                    Saved progress · {Object.keys(inProgressAttempt.answers || {}).length} answered
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const match = allTests.find((t) => t.id === inProgressAttempt.testId);
                    if (match) onStartTest(match);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  Resume Test
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Performance Chart */}
              <div className="lg:col-span-8 soft-card rounded-2xl p-5 space-y-4">
                <h2 className="text-base font-semibold text-[#172033]">Performance Analytics</h2>
                {chartData.length === 0 ? (
                  <div className="h-56 flex flex-col items-center justify-center text-center gap-2 text-[#64748B]">
                    <p className="text-sm font-medium text-[#172033]">No test attempts yet</p>
                    <p className="text-xs">Complete your first mock test to view score trends.</p>
                  </div>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748B" }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#64748B" }} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="scorePct"
                          name="Score %"
                          stroke="#2563EB"
                          fill="#DBEAFE"
                          strokeWidth={2}
                        />
                        <Area
                          type="monotone"
                          dataKey="accuracy"
                          name="Accuracy %"
                          stroke="#7C3AED"
                          fill="#EDE9FE"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Announcements */}
              <div className="lg:col-span-4 soft-card rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#F59E0B]" />
                  <h2 className="text-base font-semibold text-[#172033]">Announcements</h2>
                </div>
                <div className="space-y-3">
                  {announcements.slice(0, 4).map((ann) => (
                    <div key={ann.id} className="pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                      <div className="text-sm font-semibold text-[#172033]">{ann.title}</div>
                      <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{ann.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MY COURSES */}
        {tab === "my_courses" && (
          <div className="space-y-6 max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[#172033]">My Courses &amp; Batches</h1>
                <p className="text-sm text-[#64748B] mt-0.5">
                  All Mi Marathiwala Classes batches for MHT-CET, NEET, JEE, and 11th–12th Science.
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-50 text-[#2563EB] tabular-nums">
                {enrolledCourseIds.size} Enrolled · {effectiveCourses.length} Total Courses
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {effectiveCourses.map((c) => {
                const isEnrolled = enrolledCourseIds.has(c.id);
                return (
                  <div key={c.id} className="soft-card soft-card-hover rounded-2xl overflow-hidden flex flex-col">
                    <div className="aspect-[16/9] bg-slate-100 relative">
                      <img
                        src={getCourseImage(c.examCategory)}
                        alt={c.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-xs ${
                          isEnrolled
                            ? "bg-emerald-600 text-white"
                            : "bg-white/95 text-[#172033]"
                        }`}
                      >
                        {isEnrolled ? "Enrolled ✓" : c.fee > 0 ? `₹${c.fee}` : "Free"}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-[#2563EB]">
                          {c.examCategory} · {c.batchName}
                        </div>
                        <h3 className="text-base font-bold text-[#172033]">{c.title}</h3>
                        <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                          {c.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {(c.subjects || []).map((sub) => (
                            <span
                              key={sub}
                              className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-[#172033] font-medium"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#64748B] pt-1 tabular-nums">
                          <span>{c.totalLessons} Lessons · {c.totalTests} Tests</span>
                          <span>{c.durationLabel}</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                        {isEnrolled ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                if (c.examCategory === "MHT-CET" || c.examCategory === "NEET" || c.examCategory === "JEE") {
                                  setMockExamFilter(c.examCategory);
                                } else {
                                  setMockExamFilter("All");
                                }
                                selectTab("mock_tests");
                              }}
                              className="flex-1 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <ClipboardList className="w-3.5 h-3.5" /> Mock Tests
                            </button>
                            <button
                              type="button"
                              onClick={() => selectTab("notes")}
                              className="px-3.5 py-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5" /> Notes
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleEnroll(c.id)}
                              className="flex-1 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                            >
                              Enroll in Batch {c.fee > 0 ? `(₹${c.fee})` : ""}
                            </button>
                            <button
                              type="button"
                              onClick={() => selectTab("notes")}
                              className="px-3 py-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#172033] hover:bg-slate-50 cursor-pointer"
                            >
                              Notes
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MOCK TESTS (With CET | NEET | JEE Options at Top) */}
        {tab === "mock_tests" && (
          <div className="space-y-6 max-w-6xl">
            <div>
              <h1 className="text-2xl font-bold text-[#172033]">Mock Tests</h1>
              <p className="text-sm text-[#64748B] mt-0.5">
                Select your exam (MHT-CET, NEET, JEE) to view full-length, subject-wise &amp; chapter-wise tests.
              </p>
            </div>

            {/* Exam Selection Bar (CET / NEET / JEE) */}
            <div className="soft-card rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(["All", "MHT-CET", "NEET", "JEE"] as const).map((ex) => {
                  const active = mockExamFilter === ex;
                  const count = mockExamCounts[ex];
                  return (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setMockExamFilter(ex)}
                      className={`px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? "bg-[#2563EB] border-[#2563EB] text-white shadow-xs"
                          : "bg-[#F8FAFC] border-slate-200 text-[#172033] hover:border-[#2563EB]/50"
                      }`}
                    >
                      <div className="text-sm font-bold">
                        {ex === "All" ? "All Exams" : ex}
                      </div>
                      <div
                        className={`text-xs tabular-nums mt-0.5 ${
                          active ? "text-blue-100" : "text-[#64748B]"
                        }`}
                      >
                        {count} Mock Tests
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex flex-wrap gap-1.5">
                  {(["All", "Full-Length", "Subject-wise", "Chapter-wise", "Previous Year"] as const).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setMockTypeFilter(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          mockTypeFilter === cat
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-[#64748B] hover:text-[#172033]"
                        }`}
                      >
                        {cat === "All" ? "All Types" : cat}
                      </button>
                    )
                  )}
                </div>
                <div className="relative sm:w-64">
                  <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={mockSearch}
                    onChange={(e) => setMockSearch(e.target.value)}
                    placeholder="Search test or chapter..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
              </div>
            </div>

            {filteredMockTests.length === 0 ? (
              <div className="soft-card rounded-2xl p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-[#172033]">No tests match this filter</p>
                <p className="text-xs text-[#64748B]">Try switching to All Types or clearing the search box.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredMockTests.slice(0, 120).map((t) => {
                  const isUnlocked = t.isFree !== false || isStudentPaid;
                  const completedAttempt = submittedByTestId.get(t.id);
                  return (
                    <div
                      key={t.id}
                      className="soft-card soft-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#7C3AED]">
                            {t.exam} · {t.testType}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                              completedAttempt
                                ? "bg-emerald-50 text-emerald-700"
                                : t.isFree !== false
                                ? "bg-emerald-50 text-emerald-700"
                                : isUnlocked
                                ? "bg-blue-50 text-[#2563EB]"
                                : "bg-amber-50 text-amber-800"
                            }`}
                          >
                            {completedAttempt
                              ? `Completed (${completedAttempt.score}/${completedAttempt.totalMarks})`
                              : t.isFree !== false
                              ? "Free Demo"
                              : isUnlocked
                              ? "Unlocked"
                                : `₹${t.price || 29} Paid`}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-[#172033]">{t.title}</h3>
                        <p className="text-xs text-[#64748B] line-clamp-2">{t.description}</p>
                        <div className="text-xs text-[#64748B] tabular-nums inline-flex items-center gap-2 pt-1">
                          <Clock className="w-3.5 h-3.5" /> {t.durationMinutes} min · {t.questionCount} Qs ·{" "}
                          {t.totalMarks} Marks
                        </div>
                      </div>
                      {completedAttempt ? (
                        <button
                          type="button"
                          disabled={downloadingPdfId === t.id}
                          onClick={() => handleDownloadAttemptPdf(completedAttempt)}
                          className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {downloadingPdfId === t.id
                              ? "Generating PDF..."
                              : "Download PDF (Answers & Solutions)"}
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onStartTest(t)}
                          className={`w-full py-2.5 rounded-lg text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                            isUnlocked
                              ? "bg-[#2563EB] hover:bg-[#1D4ED8]"
                              : "bg-amber-500 hover:bg-amber-600"
                          }`}
                        >
                          {!isUnlocked && <Lock className="w-3.5 h-3.5" />}
                          <span>
                            {isUnlocked
                              ? "Start Mock Test"
                              : `Unlock All Mock Tests (₹${t.price || 29})`}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* EXTRA TAB: IMP MAIN-EXAM SERIES (21 PAPERS), SUBJECT BOOSTERS (40), 250+ BANK & IMP 33 PYQs */}
        {tab === "imp_pyq" && (
          <div className="space-y-8 max-w-6xl">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Official Main-Exam Pattern Series
                </div>
                <h1 className="text-2xl font-bold text-[#172033] mt-1">
                  IMP Full Test Series (21 Papers Each) &amp; Subject Mastery Series (40 Papers)
                </h1>
                <p className="text-sm text-[#64748B] mt-0.5">
                  Solve full-mark main-exam papers (NEET 720, MHT-CET PCM/PCB 200, JEE 300) plus 40 targeted
                  subject-wise mastery papers. Each paper allows one attempt and locks with an instant PDF
                  answer &amp; solution report after submission.
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-violet-50 border border-violet-200 text-xs font-bold text-[#7C3AED] tabular-nums">
                84 Full Papers + 40 Subject Papers · {impUniquePoolCount}+ Unique Qs
              </span>
            </div>

            {/* 1. 4 Main-Exam Blueprints */}
            <div className="space-y-3">
              <h2 className="text-base font-bold text-[#172033]">
                1. Choose Main Exam Pattern (21 Full-Length Papers Each)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {MAIN_EXAM_BLUEPRINTS.map((bp) => {
                  const active = impBlueprintId === bp.id;
                  return (
                    <button
                      key={bp.id}
                      type="button"
                      onClick={() => setImpBlueprintId(bp.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? "bg-[#2563EB] border-[#2563EB] text-white shadow-sm"
                          : "soft-card hover:border-[#2563EB]/50"
                      }`}
                    >
                      <div
                        className={`text-[11px] font-bold uppercase tracking-wider tabular-nums ${
                          active ? "text-blue-100" : "text-[#2563EB]"
                        }`}
                      >
                        {bp.totalQuestions} Qs · {bp.totalMarks} Marks · {bp.durationMinutes} min
                      </div>
                      <div className="text-base font-bold mt-1">{bp.shortLabel}</div>
                      <div
                        className={`text-xs mt-1 ${active ? "text-blue-100" : "text-[#64748B]"}`}
                      >
                        {bp.markingLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#64748B] bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2">
                Note: All 21 full-length papers ({activeImpBlueprint.totalQuestions} questions each) are
                assembled by deterministically rotating our curated bank of{" "}
                <strong className="text-[#172033]">{impUniquePoolCount} unique questions</strong> to match
                the exact subject split and official marking scheme ({activeImpBlueprint.markingLabel}).
              </p>
            </div>

            {/* 2. 21-Paper Full Test Series Grid */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#172033]">
                  2. {activeImpBlueprint.label} — 21 Test Series
                </h2>
                <span className="text-xs text-[#64748B] tabular-nums">
                  {activeImpBlueprint.distribution
                    .map((d) => `${d.subject}: ${d.count}`)
                    .join(" · ")}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {impSeriesPapers.map((paper, idx) => {
                  const completedAttempt = submittedByTestId.get(paper.id);
                  return (
                    <article
                      key={paper.id}
                      className="soft-card soft-card-hover rounded-2xl p-4 flex flex-col justify-between gap-3.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#7C3AED]">
                            Paper #{String(idx + 1).padStart(2, "0")} of 21
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                              completedAttempt
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-blue-50 text-[#2563EB]"
                            }`}
                          >
                            {completedAttempt
                              ? `Done · ${completedAttempt.score}/${completedAttempt.totalMarks}`
                              : "1 Attempt Only"}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#172033]">{paper.title}</h3>
                        <div className="text-xs text-[#64748B] tabular-nums inline-flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5" />
                          {paper.durationMinutes} min · {paper.questionCount} Qs · {paper.totalMarks} Marks
                        </div>
                      </div>

                      {completedAttempt ? (
                        <button
                          type="button"
                          disabled={downloadingPdfId === paper.id}
                          onClick={() => handleDownloadAttemptPdf(completedAttempt)}
                          className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {downloadingPdfId === paper.id
                              ? "Generating PDF..."
                              : "Download PDF (Answers & Solutions)"}
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const built = buildImpMainExamTest(impBlueprintId, idx + 1);
                            launchCustomExam(built.test, built.questions);
                          }}
                          className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>Start Paper #{String(idx + 1).padStart(2, "0")}</span>
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            {/* 3. Subject-wise IMP Mastery Test Series (40 Papers — 10 per Subject) */}
            <div className="soft-card rounded-2xl p-5 sm:p-6 space-y-4 border border-emerald-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Extra IMP Test Series (40 Targeted Papers)
                  </div>
                  <h2 className="text-base font-bold text-[#172033] mt-0.5">
                    3. Subject-wise IMP Mastery Series — 10 Papers Each
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Dedicated full-subject speed &amp; accuracy series (Biology 100 Qs / 400 Marks · Physics/Chemistry 50 Qs / 200 Marks · Maths 50 Qs / 100 Marks).
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUBJECT_LIST.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setImpSubjectFilter(sub)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        impSubjectFilter === sub
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-[#64748B] hover:text-[#172033]"
                      }`}
                    >
                      {sub} (10)
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                {impSubjectPapers.map((paper, idx) => {
                  const completedAttempt = submittedByTestId.get(paper.id);
                  return (
                    <article
                      key={paper.id}
                      className="rounded-2xl border border-slate-200 bg-[#F8FAFC] hover:border-emerald-400 p-4 flex flex-col justify-between gap-3 transition-colors"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-emerald-700">
                            {impSubjectFilter} · Set #{String(idx + 1).padStart(2, "0")} of 10
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                              completedAttempt
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-white border border-slate-200 text-[#172033]"
                            }`}
                          >
                            {completedAttempt
                              ? `Done · ${completedAttempt.score}/${completedAttempt.totalMarks}`
                              : `${paper.questionCount} Qs`}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#172033]">{paper.title}</h3>
                        <div className="text-xs text-[#64748B] tabular-nums inline-flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5" />
                          {paper.durationMinutes} min · {paper.totalMarks} Marks · +{paper.positiveMarks}
                          {paper.negativeMarks > 0 ? ` / -${paper.negativeMarks}` : " (0 Neg)"}
                        </div>
                      </div>

                      {completedAttempt ? (
                        <button
                          type="button"
                          disabled={downloadingPdfId === paper.id}
                          onClick={() => handleDownloadAttemptPdf(completedAttempt)}
                          className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {downloadingPdfId === paper.id ? "Generating PDF..." : "Download PDF"}
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const qs = buildImpSubjectTestQuestions(paper.id);
                            launchCustomExam(paper, qs);
                          }}
                          className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>Start {impSubjectFilter} #{String(idx + 1).padStart(2, "0")}</span>
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            {/* 4. IMP 250+ Question Bank */}
            <div className="soft-card rounded-2xl p-5 sm:p-6 space-y-4 border border-blue-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#172033]">
                    4. IMP 250+ Practice Question Bank ({impBank250.length} Unique Questions)
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Practice high-yield questions with instant answers, formulas, and explanations.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {(["ALL", "MHT-CET", "NEET", "JEE"] as const).map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => {
                        setImpBankFilter(ex);
                        setImpBankVisibleCount(25);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        impBankFilter === ex
                          ? "bg-[#2563EB] text-white"
                          : "bg-slate-100 text-[#64748B] hover:text-[#172033]"
                      }`}
                    >
                      {ex}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowImpBank((v) => !v)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                  >
                    {showImpBank ? "Hide 250 Bank" : `Open ${impBank250.length} Qs`}
                  </button>
                </div>
              </div>

              {showImpBank && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  {impBank250.slice(0, impBankVisibleCount).map((q, idx) => {
                    const picked = impBankAnswers[q.id];
                    return (
                      <article
                        key={`bank_${impBankFilter}_${q.id}`}
                        className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#2563EB]">
                            Q{idx + 1} · {q.exam} · {q.subject} · {q.chapter}
                          </span>
                          {q.pyqYear && (
                            <span className="text-[#64748B] font-medium">{q.pyqYear}</span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-[#172033]">{q.questionText}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const answered = picked !== undefined;
                            const isRight = optIdx === q.correctOption;
                            const isMine = optIdx === picked;
                            let cls = "bg-white border-slate-200 hover:border-[#2563EB]";
                            if (answered && isRight)
                              cls = "bg-emerald-50 border-emerald-400 text-emerald-900 font-medium";
                            else if (answered && isMine)
                              cls = "bg-red-50 border-red-300 text-red-900";
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() =>
                                  setImpBankAnswers((p) => ({ ...p, [q.id]: optIdx }))
                                }
                                className={`p-2.5 rounded-lg border text-left text-xs sm:text-sm cursor-pointer transition-colors ${cls}`}
                              >
                                <strong className="mr-1.5">
                                  {String.fromCharCode(65 + optIdx)}.
                                </strong>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {picked !== undefined && (
                          <div className="p-3 rounded-lg bg-blue-50 border border-blue-100 text-xs text-[#172033] space-y-1">
                            {q.formula && (
                              <div className="font-mono-num text-[#7C3AED]">
                                <strong>Formula:</strong> {q.formula}
                              </div>
                            )}
                            <div>
                              <strong className="text-[#2563EB]">Explanation:</strong>{" "}
                              {q.explanation}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}

                  {impBankVisibleCount < impBank250.length && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setImpBankVisibleCount((c) => Math.min(impBank250.length, c + 25))
                        }
                        className="px-5 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-[#172033] cursor-pointer"
                      >
                        Load More Questions ({impBankVisibleCount} / {impBank250.length} shown)
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 5. Exclusive IMP 33 Brand-New PYQs Quick Setup */}
            <div className="soft-card rounded-2xl p-6 space-y-5 border border-violet-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                    5. Quick Revision Set (33 Brand-New PYQs)
                  </div>
                  <h2 className="text-base font-bold text-[#172033] mt-0.5">
                    IMP 33 PYQs — 11 MHT-CET + 11 NEET + 11 JEE
                  </h2>
                </div>
                {(() => {
                  const imp33Id = `imp_pyq_${impMode.toLowerCase().replace(/[^a-z]/g, "")}_${impQuestions.length}`;
                  const doneAttempt = submittedByTestId.get(imp33Id);
                  return doneAttempt ? (
                    <button
                      type="button"
                      disabled={downloadingPdfId === imp33Id}
                      onClick={() => handleDownloadAttemptPdf(doneAttempt)}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>
                        Completed ({doneAttempt.score}/{doneAttempt.totalMarks}) · Download PDF
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const built = buildImp33ExamTest(impMode, {
                          durationMinutes: impDuration,
                          negativeMarking: impNegMarking,
                        });
                        launchCustomExam(built.test, built.questions);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xs"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>Start {impMode === "ALL" ? "33" : "11"} PYQ Quick Test</span>
                    </button>
                  );
                })()}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(["ALL", "MHT-CET", "NEET", "JEE"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleSelectImpMode(mode)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      impMode === mode
                        ? "bg-[#7C3AED] border-[#7C3AED] text-white"
                        : "bg-[#F8FAFC] border-slate-200 text-[#172033]"
                    }`}
                  >
                    {mode === "ALL" ? "All 33 PYQs" : `${mode} (11)`}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                  <div className="font-semibold text-[#172033]">Exam Duration (Timer)</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[15, 20, 30, 45].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setImpDuration(mins)}
                        className={`px-3 py-1.5 rounded-lg font-semibold tabular-nums cursor-pointer ${
                          impDuration === mins
                            ? "bg-[#2563EB] text-white"
                            : "bg-white border border-slate-200 text-[#64748B]"
                        }`}
                      >
                        {mins} min
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                  <div className="font-semibold text-[#172033]">Marking Scheme</div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setImpNegMarking(true)}
                      className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                        impNegMarking
                          ? "bg-[#2563EB] text-white"
                          : "bg-white border border-slate-200 text-[#64748B]"
                      }`}
                    >
                      Main Exam (-1 NEET/JEE)
                    </button>
                    <button
                      type="button"
                      onClick={() => setImpNegMarking(false)}
                      className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                        !impNegMarking
                          ? "bg-[#2563EB] text-white"
                          : "bg-white border border-slate-200 text-[#64748B]"
                      }`}
                    >
                      No Negative
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                  <div className="font-semibold text-[#172033]">Practice &amp; Review Mode</div>
                  <button
                    type="button"
                    onClick={() => setShowImpSolutions((v) => !v)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 font-semibold text-[#172033] cursor-pointer"
                  >
                    {showImpSolutions
                      ? "Hide IMP 33 Preview"
                      : `Preview All ${impQuestions.length} IMP Questions`}
                  </button>
                </div>
              </div>
            </div>

            {showImpSolutions && (
              <div className="space-y-4">
                {impQuestions.map((q, idx) => {
                  const picked = impAnswers[q.id];
                  return (
                    <article key={q.id} className="soft-card rounded-2xl p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#7C3AED]">
                          IMP Q{idx + 1} · {q.exam} · {q.subject} · {q.chapter}
                        </span>
                        <span className="text-[#64748B] font-medium">{q.pyqYear}</span>
                      </div>
                      <p className="text-sm font-medium text-[#172033]">{q.questionText}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const answered = picked !== undefined;
                          const isRight = optIdx === q.correctOption;
                          const isMine = optIdx === picked;
                          let cls = "bg-[#F8FAFC] border-slate-200 hover:border-[#7C3AED]";
                          if (answered && isRight)
                            cls = "bg-emerald-50 border-emerald-400 text-emerald-900 font-medium";
                          else if (answered && isMine)
                            cls = "bg-red-50 border-red-300 text-red-900";
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => setImpAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                              className={`p-3 rounded-xl border text-left text-xs sm:text-sm cursor-pointer transition-colors ${cls}`}
                            >
                              <strong className="mr-1.5">{String.fromCharCode(65 + optIdx)}.</strong>
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {picked !== undefined && (
                        <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-xs text-[#172033] space-y-1 leading-relaxed">
                          {q.formula && (
                            <div className="font-mono-num text-[#7C3AED]">
                              <strong>Formula:</strong> {q.formula}
                            </div>
                          )}
                          <div>
                            <strong className="text-[#2563EB]">Explanation:</strong> {q.explanation}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* PRACTICE QUESTIONS */}
        {tab === "practice" && (
          <div className="space-y-5 max-w-4xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[#172033]">Practice Questions</h1>
                <p className="text-sm text-[#64748B]">
                  Instant feedback and step-by-step explanations.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["All", ...SUBJECT_LIST] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPracticeSubject(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      practiceSubject === s
                        ? "bg-[#2563EB] text-white"
                        : "bg-white border border-slate-200 text-[#64748B]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {filteredPractice.map((q, idx) => {
              const picked = practiceAnswers[q.id];
              return (
                <article key={q.id} className="soft-card rounded-2xl p-5 space-y-3">
                  <div className="text-xs text-[#64748B]">
                    Q{idx + 1} · {q.exam} · {q.subject} · {q.chapter}
                  </div>
                  <p className="text-sm font-medium text-[#172033]">{q.questionText}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const answered = picked !== undefined;
                      const isRight = optIdx === q.correctOption;
                      const isMine = optIdx === picked;
                      let cls = "bg-[#F8FAFC] border-slate-200 hover:border-[#2563EB]";
                      if (answered && isRight) cls = "bg-emerald-50 border-emerald-400 text-emerald-900 font-medium";
                      else if (answered && isMine) cls = "bg-red-50 border-red-300 text-red-900";
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setPracticeAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                          className={`p-3 rounded-xl border text-left text-xs sm:text-sm cursor-pointer transition-colors ${cls}`}
                        >
                          <strong className="mr-1.5">{String.fromCharCode(65 + optIdx)}.</strong>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && (
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs text-[#172033] leading-relaxed">
                      <strong className="text-[#2563EB]">Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* STUDY NOTES */}
        {tab === "notes" && (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-[#172033]">
                Study Notes (Subject → Chapter → Notes)
              </h1>
              <p className="text-sm text-[#64748B]">
                Choose a Subject, open a Chapter, and read formulas, solved examples, and notes.
              </p>
            </div>
            <NotesLibrary
              notes={allNotes}
              bookmarkedIds={bookmarkedNoteIds}
              onToggleBookmark={handleToggleNoteBookmark}
              compact
            />
          </div>
        )}

        {/* PREVIOUS YEAR QUESTION PAPERS (Full Official Question Papers 2019–2025) */}
        {tab === "pyq" && (() => {
          const filteredPyqPapers = pyqPapers.filter((p) => {
            if (pyqExamFilter !== "All" && p.meta.exam !== pyqExamFilter) return false;
            if (pyqStreamFilter !== "All" && p.meta.exam === "MHT-CET" && p.meta.stream !== pyqStreamFilter) return false;
            if (pyqStreamFilter !== "All" && pyqExamFilter === "All" && p.meta.stream && p.meta.stream !== pyqStreamFilter) return false;
            if (pyqYearFilter !== "All" && !p.meta.yearMatchers.includes(pyqYearFilter)) return false;
            return true;
          });
          return (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#172033]">
                    Full Previous Year Question Papers (2019–2025)
                  </h1>
                  <p className="text-sm text-[#64748B] mt-0.5">
                    Complete official-length papers with exact subject distribution, exam timer, marking scheme &amp; full answer keys.
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-[#2563EB] tabular-nums">
                  {filteredPyqPapers.length} of {pyqPapers.length} Full Papers Shown
                </span>
              </div>

              {/* Official Pattern Quick Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <div className="font-bold text-[#172033]">NEET-UG (7 Papers)</div>
                  <div className="text-[#64748B] tabular-nums mt-0.5">180 Qs · 720 Marks · 200 min</div>
                  <div className="text-[11px] text-[#7C3AED] mt-0.5">Bio 90 · Phy 45 · Chem 45 (+4/-1)</div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <div className="font-bold text-[#172033]">MHT-CET PCM (7 Papers)</div>
                  <div className="text-[#64748B] tabular-nums mt-0.5">150 Qs · 200 Marks · 180 min</div>
                  <div className="text-[11px] text-[#7C3AED] mt-0.5">Maths 50@2m · Phy 50 · Chem 50</div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <div className="font-bold text-[#172033]">MHT-CET PCB (7 Papers)</div>
                  <div className="text-[#64748B] tabular-nums mt-0.5">200 Qs · 200 Marks · 180 min</div>
                  <div className="text-[11px] text-[#7C3AED] mt-0.5">Bio 100 · Phy 50 · Chem 50 (0 Neg)</div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <div className="font-bold text-[#172033]">JEE Main (7 Papers)</div>
                  <div className="text-[#64748B] tabular-nums mt-0.5">75 Qs · 300 Marks · 180 min</div>
                  <div className="text-[11px] text-[#7C3AED] mt-0.5">Phy 25 · Chem 25 · Maths 25 (+4/-1)</div>
                </div>
              </div>

              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-3.5">
                <div className="flex flex-wrap gap-1.5">
                  {(["All", "MHT-CET", "NEET", "JEE"] as const).map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => {
                        setPyqExamFilter(ex);
                        if (ex !== "MHT-CET" && ex !== "All") setPyqStreamFilter("All");
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        pyqExamFilter === ex
                          ? "bg-[#2563EB] text-white"
                          : "bg-slate-100 text-[#64748B] hover:text-[#172033]"
                      }`}
                    >
                      {ex === "All" ? "All Exams" : ex}
                    </button>
                  ))}
                  {(pyqExamFilter === "MHT-CET" || pyqExamFilter === "All") && (
                    <div className="flex items-center gap-1 pl-2 ml-1 border-l border-slate-200">
                      {(["All", "PCM", "PCB"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setPyqStreamFilter(st)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            pyqStreamFilter === st
                              ? "bg-[#7C3AED] text-white"
                              : "bg-violet-50 text-[#7C3AED] hover:bg-violet-100"
                          }`}
                        >
                          {st === "All" ? "PCM+PCB" : st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(["All", "2025", "2024", "2023", "2022", "2021", "2020", "2019"] as const).map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setPyqYearFilter(yr)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold tabular-nums cursor-pointer ${
                        pyqYearFilter === yr
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-[#64748B] hover:text-[#172033]"
                      }`}
                    >
                      {yr === "All" ? "All Years" : yr}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredPyqPapers.map(({ meta, test, actualCount }) => {
                  const isPreviewing = previewPaperId === meta.id;
                  const completedAttempt = submittedByTestId.get(test.id);
                  return (
                    <article
                      key={meta.id}
                      className="soft-card soft-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#7C3AED]">
                            {meta.exam} · {meta.yearLabel}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                              completedAttempt
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-blue-50 text-[#2563EB]"
                            }`}
                          >
                            {completedAttempt
                              ? `Done (${completedAttempt.score}/${completedAttempt.totalMarks})`
                              : "Full Official Paper"}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#172033]">{meta.title}</h3>
                        <p className="text-xs text-[#64748B] leading-relaxed">{meta.description}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {meta.distribution.map((d) => (
                            <span
                              key={d.subject}
                              className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-[#172033] font-medium tabular-nums"
                            >
                              {d.subject}: {d.count} Qs
                            </span>
                          ))}
                        </div>
                        <div className="text-xs text-[#172033] font-semibold tabular-nums inline-flex items-center gap-2 pt-1">
                          <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                          {meta.durationMinutes} min · {actualCount} Qs · {test.totalMarks} Marks
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                        {completedAttempt ? (
                          <button
                            type="button"
                            disabled={downloadingPdfId === test.id}
                            onClick={() => handleDownloadAttemptPdf(completedAttempt)}
                            className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>
                              {downloadingPdfId === test.id ? "Generating..." : "Download PDF"}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const qs = getPreviousYearPaperQuestions(meta.id);
                              launchCustomExam(test, qs);
                            }}
                            className="flex-1 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Solve Full Paper</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (isPreviewing) {
                              setPreviewPaperId(null);
                            } else {
                              setPreviewPaperId(meta.id);
                              setPreviewVisibleCount(25);
                            }
                          }}
                          className="px-3 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#172033] cursor-pointer"
                        >
                          {isPreviewing ? "Hide Key" : "Answer Key"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Optional Full Paper Question Sheet & Paginated Answer Key Drawer */}
              {previewPaperId && (() => {
                const selected = pyqPapers.find((p) => p.meta.id === previewPaperId);
                if (!selected) return null;
                const qs = getPreviousYearPaperQuestions(selected.meta.id);
                const visibleQs = qs.slice(0, previewVisibleCount);
                return (
                  <div className="soft-card rounded-2xl p-6 space-y-4 border border-blue-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <div className="text-xs font-bold text-[#7C3AED]">
                          {selected.meta.exam} · {selected.meta.yearLabel} · {qs.length} Questions · {selected.test.totalMarks} Marks
                        </div>
                        <h2 className="text-lg font-bold text-[#172033]">
                          {selected.meta.title} — Full Paper &amp; Answer Key
                        </h2>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => launchCustomExam(selected.test, qs)}
                          className="px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                        >
                          Solve Full Paper ({qs.length} Qs)
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewPaperId(null)}
                          className="p-2 rounded-lg hover:bg-slate-100 text-[#64748B] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {visibleQs.map((q, idx) => (
                        <div key={q.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#7C3AED]">
                            <span>
                              Q{idx + 1} · {q.subject} · {q.pyqYear || selected.meta.yearLabel}
                            </span>
                            <span className="tabular-nums text-[#64748B]">
                              +{q.marks} {q.negativeMarks > 0 ? `/ -${q.negativeMarks}` : "(0 Neg)"}
                            </span>
                          </div>
                          <p className="text-sm font-medium text-[#172033]">{q.questionText}</p>
                          <div className="text-xs font-semibold text-emerald-700">
                            Answer: {String.fromCharCode(65 + q.correctOption)}. {q.options[q.correctOption]}
                          </div>
                          <p className="text-xs text-[#64748B] leading-relaxed">{q.explanation}</p>
                        </div>
                      ))}
                    </div>
                    {previewVisibleCount < qs.length && (
                      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setPreviewVisibleCount((c) => Math.min(qs.length, c + 30))}
                          className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-[#172033] cursor-pointer"
                        >
                          Show Next 30 ({visibleQs.length} / {qs.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewVisibleCount(qs.length)}
                          className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                        >
                          Show All {qs.length} Questions
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          );
        })()}

        {/* RESULTS & ANALYTICS */}
        {tab === "results" && (
          <div className="space-y-6 max-w-5xl">
            <div>
              <h1 className="text-2xl font-bold text-[#172033]">Results &amp; Analytics</h1>
              <p className="text-sm text-[#64748B]">Your submitted mock test attempts and scores.</p>
            </div>
            {submittedAttempts.length === 0 ? (
              <div className="soft-card rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm font-semibold text-[#172033]">No submitted tests yet</p>
                <button
                  type="button"
                  onClick={() => selectTab("mock_tests")}
                  className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  Take Your First Test
                </button>
              </div>
            ) : (
              <div className="soft-card rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                      <tr>
                        <th className="px-4 py-3">Test</th>
                        <th className="px-4 py-3">Exam</th>
                        <th className="px-4 py-3 text-right">Score</th>
                        <th className="px-4 py-3 text-right">Accuracy</th>
                        <th className="px-4 py-3 text-right">Date</th>
                        <th className="px-4 py-3 text-right">Solutions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {submittedAttempts.map((a) => (
                        <tr key={a.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-medium text-[#172033]">{a.testTitle}</td>
                          <td className="px-4 py-3 text-[#64748B]">{a.exam}</td>
                          <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#172033]">
                            {a.score} / {a.totalMarks}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#2563EB]">
                            {a.accuracy}%
                          </td>
                          <td className="px-4 py-3 text-right text-xs text-[#64748B] tabular-nums">
                            {new Date(a.submittedAt || a.updatedAt).toLocaleDateString("en-IN")}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              disabled={downloadingPdfId === a.testId}
                              onClick={() => handleDownloadAttemptPdf(a)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>{downloadingPdfId === a.testId ? "..." : "PDF"}</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* BOOKMARKS */}
        {tab === "bookmarks" && (
          <div className="space-y-5 max-w-4xl">
            <h1 className="text-2xl font-bold text-[#172033]">Saved Bookmarks</h1>
            {bookmarks.length === 0 ? (
              <div className="soft-card rounded-2xl p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-[#172033]">No bookmarks saved yet</p>
                <p className="text-xs text-[#64748B]">
                  Tap the bookmark icon on any note in the Notes Library to save it here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookmarks.map((bm) => (
                  <div key={bm.id} className="soft-card rounded-xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#7C3AED]">{bm.meta}</div>
                      <div className="text-sm font-semibold text-[#172033]">{bm.title}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => selectTab("notes")}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#2563EB] text-xs font-semibold cursor-pointer"
                    >
                      Open
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE */}
        {tab === "profile" && (
          <div className="space-y-6 max-w-3xl">
            <h1 className="text-2xl font-bold text-[#172033]">Profile &amp; Privacy Settings</h1>

            <form onSubmit={handleSaveProfile} className="soft-card rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#172033]">Personal Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#172033]">Full Name</label>
                  <input
                    type="text"
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#172033]">Mobile Number</label>
                  <input
                    type="text"
                    disabled
                    value={student.mobile}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-[#64748B]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#172033]">Email</label>
                  <input
                    type="email"
                    value={profEmail}
                    onChange={(e) => setProfEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#172033]">Target Exam</label>
                  <select
                    value={profExam}
                    onChange={(e) => setProfExam(e.target.value as ExamCategory)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    <option value="MHT-CET">MHT-CET</option>
                    <option value="NEET">NEET</option>
                    <option value="JEE">JEE</option>
                    <option value="11th">11th</option>
                    <option value="12th">12th</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </form>

            <form onSubmit={handleChangePassword} className="soft-card rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#172033]">Change Password</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="password"
                  required
                  value={currPw}
                  onChange={(e) => setCurrPw(e.target.value)}
                  placeholder="Current password"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="password"
                  required
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                Update Password
              </button>
            </form>

            <div className="soft-card rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#172033]">
                Data &amp; Privacy Controls (DPDP Act 2023)
              </h2>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportMyData}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#172033] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Download My Data (JSON)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm((v) => !v)}
                  className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete My Account</span>
                </button>
              </div>
              {showDeleteConfirm && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-3">
                  <p className="text-xs text-red-800">
                    Confirm your current password to permanently delete your account.
                  </p>
                  <input
                    type="password"
                    value={deletePw}
                    onChange={(e) => setDeletePw(e.target.value)}
                    placeholder="Current password"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-red-300 text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmDeleteAccount}
                      className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Student mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 grid grid-cols-5 h-16 safe-area-bottom"
      >
        {[
          { key: "overview" as StudentTab, label: "Home", icon: LayoutDashboard },
          { key: "mock_tests" as StudentTab, label: "Tests", icon: ClipboardList },
          { key: "notes" as StudentTab, label: "Notes", icon: FileText },
          { key: "results" as StudentTab, label: "Results", icon: LineChartIcon },
          { key: "profile" as StudentTab, label: "Profile", icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => selectTab(item.key)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                active ? "text-[#2563EB]" : "text-[#64748B]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
