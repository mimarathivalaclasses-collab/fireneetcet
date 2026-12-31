import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  GraduationCap,
  Loader2,
  Lock,
  MessageCircle,
  Search,
  Trophy,
  X,
} from "lucide-react";
import {
  Course,
  ExamCategory,
  PlatformAdmin,
  PlatformMockTest,
  PlatformQuestion,
  PlatformStudent,
  PublicCatalog,
  StudyNote,
  TestCategory,
  TopView,
} from "./platform/types";
import {
  getLocalSubmittedAttemptForTest,
  getStudentToken,
  loadSavedStudentSession,
  platformApi,
  setAdminSessionToken,
  setStudentSession,
} from "./platform/api";
import { downloadTestReportPdf } from "./platform/utils/testReportPdf";
import {
  ADMIN_EMAIL,
  firebaseLoadStudentProfile,
  firebaseSignOut,
  isExplicitAuthInFlight,
  isFirebaseAdminUser,
  subscribeFirebaseAuth,
} from "./platform/firebaseBackend";
import {
  DEFAULT_COURSES,
  EXAM_LIST,
  getBuiltInMockTests,
  getBuiltInNotes,
  getBuiltInTestQuestions,
} from "./platform/data/catalogBridge";
import { getCourseImage } from "./platform/data/mediaAssets";
import { PublicHeader } from "./platform/components/PublicHeader";
import { HomePage } from "./platform/components/HomePage";
import { AuthPage } from "./platform/components/AuthPage";
import { NotesLibrary } from "./platform/components/NotesLibrary";
import { MockTestEngine } from "./platform/components/MockTestEngine";
import { StudentDashboard } from "./platform/components/StudentDashboard";
import { PendingApprovalPaywall } from "./platform/components/PendingApprovalPaywall";
import { AdminDashboard } from "./platform/components/AdminDashboard";
import { UpiPaymentModal } from "./platform/components/UpiPaymentModal";
import { LegalPageKey, LegalPolicyPages } from "./components/LegalPolicyPages";
import { CookieConsentBanner } from "./components/CookieConsentBanner";

const EMPTY_CATALOG: PublicCatalog = {
  courses: [],
  mockTests: [],
  notes: [],
  announcements: [],
  stats: {
    totalStudents: 0,
    totalCourses: 0,
    totalMockTests: 0,
    totalNotes: 0,
  },
  leaderboard: [],
};

const LEGAL_VIEWS: TopView[] = [
  "about_us",
  "privacy_policy",
  "terms_conditions",
  "refund_policy",
  "cookie_policy",
  "contact_us",
];

export function App() {
  const [view, setView] = useState<TopView>("home");
  const [catalog, setCatalog] = useState<PublicCatalog>(EMPTY_CATALOG);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [student, setStudent] = useState<PlatformStudent | null>(() => {
    const saved = loadSavedStudentSession();
    return saved?.student || null;
  });
  const [admin, setAdmin] = useState<PlatformAdmin | null>(null);

  const [bookmarkedNoteIds, setBookmarkedNoteIds] = useState<Set<string>>(new Set());
  const [initialNote, setInitialNote] = useState<StudyNote | null>(null);

  // Mock test runner state
  const [activeTest, setActiveTest] = useState<PlatformMockTest | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<PlatformQuestion[]>([]);
  const [loadingTest, setLoadingTest] = useState(false);
  const [paywallTest, setPaywallTest] = useState<PlatformMockTest | null>(null);

  // Filter states for public catalog pages
  const [courseExamFilter, setCourseExamFilter] = useState<ExamCategory | "All">("All");
  const [testExamFilter, setTestExamFilter] = useState<ExamCategory | "All">("All");
  const [testTypeFilter, setTestTypeFilter] = useState<TestCategory | "All">("All");
  const [testSearch, setTestSearch] = useState("");

  // Non-blocking toast message
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await platformApi.getPublicCatalog();
      setCatalog({
        courses: res.courses || [],
        mockTests: res.mockTests || [],
        notes: res.notes || [],
        announcements: res.announcements || [],
        stats: res.stats || EMPTY_CATALOG.stats,
        leaderboard: res.leaderboard || [],
      });
    } catch {
      // Keep UI responsive even if backend is waking up
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsubscribe = subscribeFirebaseAuth(async (user) => {
      if (!user) {
        if (getStudentToken() === "firebase") {
          setStudentSession(null, null);
          setStudent(null);
        }
        return;
      }
      if (isExplicitAuthInFlight()) {
        return;
      }
      if (isFirebaseAdminUser(user)) {
        setAdminSessionToken("firebase");
        setAdmin({
          id: user.uid,
          name: user.displayName || "Super Admin",
          email: (user.email || "").toLowerCase(),
          role: "super_admin",
          createdAt: Date.now(),
        });
      } else if ((user.email || "").trim().toLowerCase() === ADMIN_EMAIL) {
        // Admin account exists with unverified email — do not create a student doc for it
        await firebaseSignOut().catch(() => {});
      } else {
        try {
          const profile = await firebaseLoadStudentProfile(user);
          setStudentSession("firebase", profile);
          setStudent(profile);
        } catch (err) {
          console.warn("Unable to sync student profile on auth restore:", err);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!student) {
      setBookmarkedNoteIds(new Set());
      return;
    }
    platformApi
      .getBookmarks()
      .then((res) => {
        const ids = new Set(
          (res.bookmarks || []).filter((b) => b.itemType === "note").map((b) => b.itemId)
        );
        setBookmarkedNoteIds(ids);
      })
      .catch(() => {});
  }, [student]);

  // Browser / Mobile Back button navigation:
  // Pressing Back from any sub-page returns to Home first; pressing Back from Home exits normally.
  useEffect(() => {
    try {
      const currentState = window.history.state;
      if (!currentState || !currentState.mmView) {
        window.history.replaceState({ mmView: "home" }, "", window.location.href);
      }
    } catch {}

    const handlePopState = (event: PopStateEvent) => {
      const stateView = event.state?.mmView as TopView | undefined;
      if (stateView) {
        setView(stateView);
        window.scrollTo({ top: 0, behavior: "auto" });
      } else {
        setView("home");
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((nextView: TopView) => {
    setView((prev) => {
      if (prev === nextView) return prev;
      try {
        if (nextView === "home") {
          window.history.replaceState({ mmView: "home" }, "", window.location.href);
        } else if (prev === "home") {
          window.history.pushState({ mmView: nextView }, "", window.location.href);
        } else {
          // Keep "home" directly behind the current sub-page so one Back press goes Home
          window.history.replaceState({ mmView: nextView }, "", window.location.href);
        }
      } catch {}
      return nextView;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const allTests = useMemo<PlatformMockTest[]>(() => {
    const builtIn = getBuiltInMockTests();
    return [...(catalog.mockTests || []), ...builtIn];
  }, [catalog.mockTests]);

  // Strictly only 2 mock tests are free demo tests without login; every other test is locked
  const freeDemoTestIds = useMemo(() => {
    const ids = new Set<string>();
    for (const t of allTests) {
      if (t.isFree !== false) {
        ids.add(t.id);
        if (ids.size >= 2) break;
      }
    }
    return ids;
  }, [allTests]);

  const isStudentPaid =
    Boolean(admin) ||
    student?.isApproved === true ||
    student?.paymentStatus === "paid" ||
    student?.paymentStatus === "approved";

  const allNotes = useMemo<StudyNote[]>(() => {
    const builtIn = getBuiltInNotes();
    return [...(catalog.notes || []), ...builtIn];
  }, [catalog.notes]);

  const [completedVersion, setCompletedVersion] = useState(0);

  const handleDownloadCompletedPdf = useCallback(
    async (test: PlatformMockTest) => {
      const attempt = getLocalSubmittedAttemptForTest(test.id, student?.id);
      if (!attempt) return;
      try {
        let qs: PlatformQuestion[] = [];
        if (test.isBuiltIn) {
          qs = getBuiltInTestQuestions(test.id);
        } else {
          const res = await platformApi.getMockTestQuestions(test.id);
          qs = res.questions || [];
        }
        if (qs.length === 0) {
          showToast("err", "Could not load questions to generate PDF.");
          return;
        }
        downloadTestReportPdf(attempt, qs);
        showToast("ok", `Downloaded solution PDF for ${test.title}.`);
      } catch (err: any) {
        showToast("err", err?.message || "Could not generate PDF.");
      }
    },
    [student?.id, showToast]
  );

  const handleStartTest = useCallback(
    async (test: PlatformMockTest) => {
      const alreadyDone = getLocalSubmittedAttemptForTest(test.id, student?.id);
      if (alreadyDone) {
        showToast(
          "ok",
          `Already completed (${alreadyDone.score}/${alreadyDone.totalMarks}). Download the PDF with answers & solutions.`
        );
        await handleDownloadCompletedPdf(test);
        return;
      }

      const isFreeDemo = freeDemoTestIds.has(test.id);
      if (!isFreeDemo && !admin) {
        if (!student) {
          showToast(
            "ok",
            `Please login to unlock "${test.title}" (Only ₹29 for all ${allTests.length} mock tests).`
          );
          navigate("login");
          return;
        }
        if (!isStudentPaid) {
          showToast(
            "ok",
            `"${test.title}" व इतर सर्व टेस्ट्स सुरू करण्यासाठी कृपया ₹29 फी भरून मंजुरी मिळवा.`
          );
          navigate("student_dashboard");
          return;
        }
      }

      setLoadingTest(true);
      try {
        let qs: PlatformQuestion[] = [];
        if (test.isBuiltIn) {
          qs = getBuiltInTestQuestions(test.id);
        } else {
          const res = await platformApi.getMockTestQuestions(test.id);
          qs = res.questions || [];
          if (qs.length === 0) {
            showToast("err", "This test does not have questions yet. Please try another mock test.");
            return;
          }
        }
        setActiveTest(test);
        setActiveQuestions(qs);
        navigate("take_test");
      } catch (err: any) {
        showToast("err", err?.message || "Could not load test questions.");
      } finally {
        setLoadingTest(false);
      }
    },
    [admin, student, isStudentPaid, freeDemoTestIds, allTests.length, navigate, showToast, handleDownloadCompletedPdf]
  );

  const handleStartCustomTest = useCallback(
    (test: PlatformMockTest, questions: PlatformQuestion[]) => {
      const alreadyDone = getLocalSubmittedAttemptForTest(test.id, student?.id);
      if (alreadyDone) {
        showToast(
          "ok",
          `Already completed (${alreadyDone.score}/${alreadyDone.totalMarks}). Downloading solution PDF...`
        );
        downloadTestReportPdf(alreadyDone, questions);
        return;
      }
      if (!admin && !isStudentPaid) {
        showToast("ok", "हे टेस्ट सुरू करण्यासाठी कृपया ₹29 फी भरून मंजुरी मिळवा.");
        navigate("student_dashboard");
        return;
      }
      if (!questions || questions.length === 0) {
        showToast("err", "No questions found for this exam setup.");
        return;
      }
      setActiveTest(test);
      setActiveQuestions(questions);
      navigate("take_test");
    },
    [admin, isStudentPaid, navigate, showToast, student?.id]
  );

  const handleOpenNote = useCallback(
    (note: StudyNote) => {
      setInitialNote(note);
      navigate("notes");
    },
    [navigate]
  );

  const handleToggleNoteBookmark = useCallback(
    async (note: StudyNote) => {
      if (!student) {
        showToast("err", "Please sign in as a student to save bookmarks.");
        navigate("login");
        return;
      }
      try {
        const res = await platformApi.toggleBookmark({
          itemId: note.id,
          itemType: "note",
          title: note.title,
          meta: `${note.subject} · ${note.examCategory}`,
        });
        setBookmarkedNoteIds((prev) => {
          const next = new Set(prev);
          if (res.bookmarked) next.add(note.id);
          else next.delete(note.id);
          return next;
        });
        showToast("ok", res.bookmarked ? "Added to your bookmarks." : "Removed from bookmarks.");
      } catch (err: any) {
        showToast("err", err?.message || "Could not update bookmark.");
      }
    },
    [student, navigate, showToast]
  );

  const handleEnrollCourse = useCallback(
    async (course: Course) => {
      if (!student) {
        showToast("ok", "Please sign in or register to enroll in this course.");
        navigate("login");
        return;
      }
      try {
        await platformApi.enrollInCourse(course.id);
        showToast("ok", `Enrolled in ${course.title}.`);
        navigate("student_dashboard");
      } catch (err: any) {
        showToast("err", err?.message || "Could not enroll in course.");
      }
    },
    [student, navigate, showToast]
  );

  const handleStudentLogout = async () => {
    try {
      await firebaseSignOut();
    } catch {}
    setStudentSession(null, null);
    setStudent(null);
    showToast("ok", "You have been signed out.");
    navigate("home");
  };

  const handleAdminLogout = async () => {
    try {
      await firebaseSignOut();
    } catch {}
    try {
      await platformApi.logoutAdmin();
    } catch {}
    setAdminSessionToken(null);
    setAdmin(null);
    showToast("ok", "Admin session ended.");
    navigate("home");
  };

  const effectiveCourses = useMemo(() => {
    return catalog.courses && catalog.courses.length > 0 ? catalog.courses : DEFAULT_COURSES;
  }, [catalog.courses]);

  const filteredCourses = useMemo(() => {
    return effectiveCourses.filter(
      (c) =>
        c.isPublished !== false &&
        (courseExamFilter === "All" || c.examCategory === courseExamFilter)
    );
  }, [effectiveCourses, courseExamFilter]);

  const filteredTests = useMemo(() => {
    const q = testSearch.trim().toLowerCase();
    return allTests.filter((t) => {
      if (testExamFilter !== "All" && t.exam !== testExamFilter) return false;
      if (testTypeFilter !== "All" && t.testType !== testTypeFilter) return false;
      if (q && !`${t.title} ${t.exam} ${t.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allTests, testExamFilter, testTypeFilter, testSearch]);

  // Protected route fallback rendering
  let effectiveView: TopView = view;
  if (view === "student_dashboard" && !student) effectiveView = "login";
  if (view === "admin_dashboard" && !admin) effectiveView = "admin_login";
  if (view === "take_test" && (!activeTest || activeQuestions.length === 0)) {
    effectiveView = student ? "student_dashboard" : "mock_tests";
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033]">
      {/* Global Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-4 z-[80] max-w-sm rounded-xl px-4 py-3 text-sm font-medium shadow-lg border flex items-center gap-3 ${
            toast.type === "ok"
              ? "bg-white text-emerald-800 border-emerald-200"
              : "bg-white text-rose-800 border-rose-200"
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Fullscreen test loading overlay */}
      {loadingTest && (
        <div className="fixed inset-0 z-[85] bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-[#2563EB]" />
          <p className="text-sm font-medium text-[#172033]">Preparing exam environment...</p>
        </div>
      )}

      {/* Route: Auth Pages */}
      {(effectiveView === "login" ||
        effectiveView === "register" ||
        effectiveView === "admin_login") && (
        <AuthPage
          mode={effectiveView}
          onNavigate={navigate}
          onStudentSuccess={(s) => {
            setStudent(s);
            const isApproved =
              s.isApproved === true || s.paymentStatus === "paid" || s.paymentStatus === "approved";
            showToast(
              "ok",
              isApproved
                ? `Welcome back, ${s.name}!`
                : `नोंदणी यशस्वी! कृपया ₹29 स्कॅनर स्कॅन करून पेमेंट WhatsApp वर शेअर करा.`
            );
            navigate("student_dashboard");
          }}
          onAdminSuccess={(a) => {
            setAdmin(a);
            showToast("ok", `Signed in as ${a.name}.`);
            navigate("admin_dashboard");
          }}
        />
      )}

      {/* Route: Student Dashboard */}
      {effectiveView === "student_dashboard" && student && (
        !isStudentPaid ? (
          <PendingApprovalPaywall
            student={student}
            onStudentUpdate={(updated) => {
              setStudent(updated);
              const tok = getStudentToken();
              if (tok) setStudentSession(tok, updated);
            }}
            onLogout={handleStudentLogout}
            onGoHome={() => navigate("home")}
          />
        ) : (
          <StudentDashboard
            student={student}
            courses={effectiveCourses}
            allTests={allTests}
            allNotes={allNotes}
            announcements={catalog.announcements}
            onStudentUpdate={(updated) => {
              setStudent(updated);
              const tok = getStudentToken();
              if (tok) setStudentSession(tok, updated);
            }}
            onStartTest={handleStartTest}
            onStartCustomTest={handleStartCustomTest}
            onLogout={handleStudentLogout}
            onGoHome={() => navigate("home")}
          />
        )
      )}

      {/* Route: Admin Dashboard */}
      {effectiveView === "admin_dashboard" && admin && (
        <AdminDashboard
          admin={admin}
          onLogout={handleAdminLogout}
          onGoHome={() => navigate("home")}
          onCatalogChanged={refreshCatalog}
        />
      )}

      {/* Route: Mock Test Engine */}
      {effectiveView === "take_test" && activeTest && (
        <MockTestEngine
          test={activeTest}
          questions={activeQuestions}
          student={student}
          onExit={() => navigate(student ? "student_dashboard" : "mock_tests")}
          onCompleted={() => {
            setCompletedVersion((v) => v + 1);
            refreshCatalog();
          }}
        />
      )}

      {/* Route: Public Pages */}
      {effectiveView !== "login" &&
        effectiveView !== "register" &&
        effectiveView !== "admin_login" &&
        effectiveView !== "student_dashboard" &&
        effectiveView !== "admin_dashboard" &&
        effectiveView !== "take_test" && (
          <>
            <PublicHeader
              activeView={effectiveView}
              student={student}
              isStudentPaid={isStudentPaid}
              onNavigate={navigate}
            />

            {effectiveView === "home" && (
              <HomePage
                catalog={{ ...catalog, courses: effectiveCourses }}
                allTests={allTests}
                allNotes={allNotes}
                studentId={student?.id}
                isStudentPaid={isStudentPaid}
                freeDemoTestIds={freeDemoTestIds}
                onNavigate={navigate}
                onStartTest={handleStartTest}
                onDownloadCompletedPdf={handleDownloadCompletedPdf}
                onOpenNote={handleOpenNote}
                onEnrollCourse={handleEnrollCourse}
              />
            )}

            {effectiveView === "courses" && (
              <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 pb-24 lg:pb-12 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                      Courses & Batches
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-1">
                      Structured preparation for MHT-CET, NEET & JEE
                    </h1>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(["All", ...EXAM_LIST] as const).map((ex) => (
                      <button
                        key={ex}
                        type="button"
                        onClick={() => setCourseExamFilter(ex)}
                        className={`px-3.5 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                          courseExamFilter === ex
                            ? "bg-[#2563EB] text-white"
                            : "bg-white border border-slate-200 text-[#64748B] hover:text-[#172033]"
                        }`}
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>

                {catalogLoading ? (
                  <div className="py-16 flex justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
                  </div>
                ) : filteredCourses.length === 0 ? (
                  <div className="soft-card rounded-2xl p-10 text-center text-[#64748B]">
                    No published courses found for this category.
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCourses.map((course) => (
                      <article
                        key={course.id}
                        className="soft-card soft-card-hover rounded-2xl overflow-hidden flex flex-col"
                      >
                        <img
                          src={getCourseImage(course.examCategory)}
                          alt={course.title}
                          className="w-full h-44 object-cover"
                        />
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-[#2563EB]">
                              {course.examCategory} · {course.batchName}
                            </p>
                            <h2 className="text-lg font-semibold text-[#172033]">
                              {course.title}
                            </h2>
                            <p className="text-sm text-[#64748B]">{course.description}</p>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#64748B] pt-1">
                              <span>{course.subjects.join(", ")}</span>
                              <span className="tabular-nums">{course.totalLessons} lessons</span>
                              <span className="tabular-nums">{course.totalTests} tests</span>
                            </div>
                          </div>
                          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-lg font-bold text-[#172033] tabular-nums">
                                {course.fee > 0
                                  ? `₹${course.fee.toLocaleString("en-IN")}`
                                  : "Free"}
                              </p>
                              <p className="text-xs text-[#64748B]">{course.durationLabel}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleEnrollCourse(course)}
                              className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>Enroll Now</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </main>
            )}

            {effectiveView === "mock_tests" && (
              <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 pb-24 lg:pb-12 space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    Mock Test Series
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-1">
                    Full-length, subject-wise & chapter-wise exams
                  </h1>
                </div>

                <div className="soft-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={testSearch}
                      onChange={(e) => setTestSearch(e.target.value)}
                      placeholder="Search mock tests..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <select
                    value={testExamFilter}
                    onChange={(e) => setTestExamFilter(e.target.value as ExamCategory | "All")}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="All">All Exams</option>
                    {EXAM_LIST.map((ex) => (
                      <option key={ex} value={ex}>
                        {ex}
                      </option>
                    ))}
                  </select>
                  <select
                    value={testTypeFilter}
                    onChange={(e) => setTestTypeFilter(e.target.value as TestCategory | "All")}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="All">All Categories</option>
                    <option value="Full-Length">Full-Length</option>
                    <option value="Subject-wise">Subject-wise</option>
                    <option value="Chapter-wise">Chapter-wise</option>
                    <option value="Previous Year">Previous Year</option>
                  </select>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredTests.slice(0, 120).map((t) => {
                    const isFreeDemo = freeDemoTestIds.has(t.id);
                    const isUnlocked = isFreeDemo || isStudentPaid;
                    const completedAttempt =
                      completedVersion >= 0
                        ? getLocalSubmittedAttemptForTest(t.id, student?.id)
                        : null;
                    return (
                      <article
                        key={t.id}
                        className="soft-card soft-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-[#7C3AED]">
                              {t.exam} · {t.testType}
                            </p>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                                completedAttempt
                                  ? "bg-emerald-50 text-emerald-700"
                                  : isFreeDemo
                                  ? "bg-emerald-50 text-emerald-700"
                                  : isUnlocked
                                  ? "bg-blue-50 text-[#2563EB]"
                                  : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {completedAttempt
                                ? `Done (${completedAttempt.score}/${completedAttempt.totalMarks})`
                                : isFreeDemo
                                ? "Free Demo"
                                : isUnlocked
                                ? "Unlocked"
                                : "Locked · ₹29"}
                            </span>
                          </div>
                          <h2 className="text-base font-semibold text-[#172033]">{t.title}</h2>
                          <p className="text-sm text-[#64748B] line-clamp-2">{t.description}</p>
                          <div className="flex items-center gap-4 text-xs text-[#64748B] pt-1 tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {t.durationMinutes} min
                            </span>
                            <span>{t.questionCount} Qs</span>
                            <span>{t.totalMarks} marks</span>
                          </div>
                        </div>
                        {completedAttempt ? (
                          <button
                            type="button"
                            onClick={() => handleDownloadCompletedPdf(t)}
                            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                            <span>Download PDF (Solutions)</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStartTest(t)}
                            className={`w-full py-2.5 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer ${
                              isUnlocked
                                ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                                : "bg-amber-500 hover:bg-amber-600 text-white"
                            }`}
                          >
                            {!isUnlocked && <Lock className="w-3.5 h-3.5" />}
                            <span>
                              {isFreeDemo
                                ? "Start Free Demo Test"
                                : isUnlocked
                                ? "Start Mock Test"
                                : student
                                ? "Unlock All Tests (₹29)"
                                : "Login to Unlock (₹29)"}
                            </span>
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              </main>
            )}

            {effectiveView === "notes" && (
              <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 pb-24 lg:pb-12 space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    Notes Library
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-1">
                    Chapter-wise notes, PDFs & formula sheets
                  </h1>
                </div>
                <NotesLibrary
                  notes={allNotes}
                  bookmarkedIds={bookmarkedNoteIds}
                  onToggleBookmark={handleToggleNoteBookmark}
                  initialOpenNote={initialNote}
                  onClearInitialNote={() => setInitialNote(null)}
                />
              </main>
            )}

            {effectiveView === "results" && (
              <main className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 pb-24 lg:pb-12 space-y-8">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    Student Results & Toppers
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#172033]">
                    Consistent accuracy across MHT-CET, NEET & JEE mocks
                  </h1>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="soft-card rounded-2xl p-5 flex items-center gap-4">
                    <Trophy className="w-8 h-8 text-[#F59E0B] shrink-0" />
                    <div>
                      <p className="text-xs text-[#64748B]">Registered Learners</p>
                      <p className="text-xl font-bold text-[#172033] tabular-nums">
                        {Math.max(catalog.stats.totalStudents, 1)}+
                      </p>
                    </div>
                  </div>
                  <div className="soft-card rounded-2xl p-5 flex items-center gap-4">
                    <GraduationCap className="w-8 h-8 text-[#2563EB] shrink-0" />
                    <div>
                      <p className="text-xs text-[#64748B]">Mock Exams Available</p>
                      <p className="text-xl font-bold text-[#172033] tabular-nums">
                        {allTests.length}
                      </p>
                    </div>
                  </div>
                  <div className="soft-card rounded-2xl p-5 flex items-center gap-4">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <p className="text-xs text-[#64748B]">Chapter Study Notes</p>
                      <p className="text-xl font-bold text-[#172033] tabular-nums">
                        {allNotes.length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="soft-card rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#172033]">
                      Recent Mock Test Leaderboard
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate("mock_tests")}
                      className="text-sm font-medium text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Attempt a test
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                        <tr>
                          <th className="px-5 py-3">Rank</th>
                          <th className="px-5 py-3">Student</th>
                          <th className="px-5 py-3">Exam</th>
                          <th className="px-5 py-3">Mock Test</th>
                          <th className="px-5 py-3">Score</th>
                          <th className="px-5 py-3">Accuracy</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {catalog.leaderboard.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-5 py-10 text-center text-[#64748B]">
                              Complete a mock test while signed in to appear on the live leaderboard.
                            </td>
                          </tr>
                        ) : (
                          catalog.leaderboard.map((row, idx) => (
                            <tr key={`${row.name}_${idx}`} className="hover:bg-slate-50/70">
                              <td className="px-5 py-3 font-semibold tabular-nums text-[#2563EB]">
                                #{idx + 1}
                              </td>
                              <td className="px-5 py-3 font-medium text-[#172033]">{row.name}</td>
                              <td className="px-5 py-3 text-[#64748B]">{row.exam}</td>
                              <td className="px-5 py-3 text-[#64748B]">{row.testTitle}</td>
                              <td className="px-5 py-3 font-medium tabular-nums text-[#172033]">
                                {row.score}/{row.totalMarks}
                              </td>
                              <td className="px-5 py-3 tabular-nums text-emerald-700 font-medium">
                                {row.accuracy}%
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </main>
            )}

            {LEGAL_VIEWS.includes(effectiveView) && (
              <main className="py-4">
                <LegalPolicyPages
                  activePage={effectiveView as LegalPageKey}
                  onSelectPage={(page) => navigate(page as TopView)}
                  onBack={() => navigate("home")}
                />
              </main>
            )}
          </>
        )}

      <CookieConsentBanner
        onOpenCookiePolicy={() => navigate("cookie_policy")}
        onOpenPrivacyPolicy={() => navigate("privacy_policy")}
      />

      {paywallTest && student && (
        <UpiPaymentModal
          isOpen={Boolean(paywallTest)}
          onClose={() => setPaywallTest(null)}
          title={paywallTest.title}
          amount={29}
          student={student}
          onSubmitted={(updated) => {
            setStudent(updated);
            const tok = getStudentToken();
            if (tok) setStudentSession(tok, updated);
            showToast("ok", "UTR submitted! Admin will approve your account shortly.");
          }}
        />
      )}

      {/* Floating WhatsApp Helpline / Support Button */}
      <a
        href="https://wa.me/919307220454?text=Hello%20Sir,%20I%20need%20help%20with%20Mi%20Marathiwala%20Classes%20portal."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with Mi Marathiwala Classes"
        className="fixed bottom-5 right-5 z-50 bg-emerald-600 hover:bg-emerald-500 text-white p-3.5 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
}

export default App;
