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
  LogOut,
  Menu,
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
  PlatformStudent,
  StudentTab,
  StudyNote,
  SubjectName,
  TestAttempt,
} from "../types";
import { platformApi, setStudentSession } from "../api";
import {
  getBuiltInPyqQuestions,
  getBuiltInQuestions,
  SUBJECT_LIST,
} from "../data/catalogBridge";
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

  // Profile form state
  const [profName, setProfName] = useState(student.name);
  const [profEmail, setProfEmail] = useState(student.email || "");
  const [profClass, setProfClass] = useState(student.className || "");
  const [profExam, setProfExam] = useState<ExamCategory>(student.examTarget);
  const [currPw, setCurrPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePw, setDeletePw] = useState("");

  const practicePool = useMemo(() => getBuiltInQuestions(), []);
  const pyqPool = useMemo(() => getBuiltInPyqQuestions(), []);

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

  const submittedAttempts = useMemo(
    () => attempts.filter((a) => a.status === "submitted"),
    [attempts]
  );

  const inProgressAttempt = useMemo(
    () => attempts.find((a) => a.status === "in_progress"),
    [attempts]
  );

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
            <div>
              <h1 className="text-2xl font-bold text-[#172033]">My Courses &amp; Catalog</h1>
              <p className="text-sm text-[#64748B] mt-0.5">
                Access enrolled batches or join additional courses below.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.map((c) => {
                const isEnrolled = enrolledCourseIds.has(c.id);
                return (
                  <div key={c.id} className="soft-card rounded-2xl overflow-hidden flex flex-col">
                    <div className="aspect-[16/9] bg-slate-100">
                      <img
                        src={getCourseImage(c.examCategory)}
                        alt={c.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="text-xs text-[#64748B]">
                          {c.examCategory} · {c.batchName}
                        </div>
                        <h3 className="text-base font-semibold text-[#172033]">{c.title}</h3>
                        <p className="text-xs text-[#64748B] line-clamp-2">{c.description}</p>
                      </div>
                      {isEnrolled ? (
                        <button
                          type="button"
                          onClick={() => selectTab("notes")}
                          className="w-full py-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" /> Enrolled · Open Notes
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleEnroll(c.id)}
                          className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                        >
                          Enroll in Batch
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MOCK TESTS */}
        {tab === "mock_tests" && (
          <div className="space-y-6 max-w-6xl">
            <div>
              <h1 className="text-2xl font-bold text-[#172033]">Mock Tests</h1>
              <p className="text-sm text-[#64748B] mt-0.5">
                Full-length, subject-wise, and chapter-wise examinations with auto-save.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {allTests.map((t) => (
                <div key={t.id} className="soft-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-[#64748B]">
                      {t.exam} · {t.testType}
                    </div>
                    <h3 className="text-base font-semibold text-[#172033]">{t.title}</h3>
                    <div className="text-xs text-[#64748B] tabular-nums inline-flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" /> {t.durationMinutes} min · {t.questionCount} Qs ·{" "}
                      {t.totalMarks} Marks
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartTest(t)}
                    className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                  >
                    Start Test
                  </button>
                </div>
              ))}
            </div>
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
              <h1 className="text-2xl font-bold text-[#172033]">Study Notes</h1>
              <p className="text-sm text-[#64748B]">
                Search, filter, read, and bookmark chapter-wise notes.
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

        {/* PREVIOUS YEAR PAPERS */}
        {tab === "pyq" && (
          <div className="space-y-5 max-w-4xl">
            <div>
              <h1 className="text-2xl font-bold text-[#172033]">Previous Year Papers (PYQ)</h1>
              <p className="text-sm text-[#64748B]">
                Solved questions from past MHT-CET, NEET, and JEE Main examinations.
              </p>
            </div>
            {pyqPool.slice(0, 30).map((q, idx) => (
              <article key={q.id} className="soft-card rounded-2xl p-5 space-y-2.5">
                <div className="text-xs font-medium text-[#7C3AED]">
                  Q{idx + 1} · {q.exam} · {q.subject} · {q.pyqYear || "PYQ"}
                </div>
                <p className="text-sm font-medium text-[#172033]">{q.questionText}</p>
                <div className="text-xs text-emerald-700 font-semibold">
                  Correct Answer: {String.fromCharCode(65 + q.correctOption)}. {q.options[q.correctOption]}
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed">{q.explanation}</p>
              </article>
            ))}
          </div>
        )}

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
