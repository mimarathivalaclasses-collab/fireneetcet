import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  FileText,
  GraduationCap,
  LineChart,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { Course, PlatformMockTest, PublicCatalog, StudyNote, TopView } from "../types";
import { MEDIA_ASSETS, getCourseImage } from "../data/mediaAssets";
import { MAIN_EXAM_BLUEPRINTS, getImpUniquePoolCount } from "../data/catalogBridge";
import { getLocalSubmittedAttemptForTest } from "../api";
import { openCookieSettingsBanner } from "../../utils/privacyConsent";

interface HomePageProps {
  catalog: PublicCatalog;
  allTests: PlatformMockTest[];
  allNotes: StudyNote[];
  studentId?: string;
  isStudentPaid?: boolean;
  freeDemoTestIds?: Set<string>;
  onNavigate: (view: TopView) => void;
  onStartTest: (test: PlatformMockTest) => void;
  onDownloadCompletedPdf?: (test: PlatformMockTest) => void;
  onOpenNote: (note: StudyNote) => void;
  onEnrollCourse: (course: Course) => void;
}

const EXAM_CATEGORIES = [
  {
    name: "MHT-CET",
    desc: "PCM & PCB complete Maharashtra CET Cell syllabus, speed drills, and full-length mock tests.",
    accent: "#2563EB",
    targetView: "courses" as TopView,
  },
  {
    name: "NEET",
    desc: "NCERT-focused Biology, Physics, and Chemistry preparation with 180-question full exams.",
    accent: "#7C3AED",
    targetView: "courses" as TopView,
  },
  {
    name: "JEE Main",
    desc: "Conceptual depth and numerical mastery with timed mock analysis and formula revision.",
    accent: "#F59E0B",
    targetView: "courses" as TopView,
  },
  {
    name: "11th & 12th",
    desc: "Board-aligned chapters bridging classroom learning smoothly into entrance exam readiness.",
    accent: "#2563EB",
    targetView: "notes" as TopView,
  },
];

const FAQS = [
  {
    q: "What is actually included in the portal right now?",
    a: "We offer structured courses, timed MHT-CET / NEET / JEE mock tests, chapter-wise study notes & PDFs across Physics, Chemistry, Mathematics & Biology, 28 full official year-wise PYQ papers (2019–2025: NEET 720, MHT-CET PCM/PCB 200, JEE 300), an IMP 250+ practice bank, IMP 33 fresh PYQs, 4 full main-exam patterns with 21 papers each (84 full-length papers), and 40 targeted subject-wise mastery papers.",
  },
  {
    q: "Can I re-attempt a test after submitting it?",
    a: "No. Each test allows one attempt to keep scoring fair. As soon as you submit, the test locks and you can download a complete PDF report containing the answer key and detailed solutions.",
  },
  {
    q: "Are my mock test answers saved if the page refreshes?",
    a: "Yes. Selected answers and questions marked for review are auto-saved in your browser and synced to your account when signed in.",
  },
  {
    q: "How do students sign in and register?",
    a: "Students register and sign in directly using their 10-digit Mobile Number and Password. Registration follows DPDP Act 2023 guidelines with parental consent confirmation for learners under 18, and students can export or delete their data from Profile.",
  },
  {
    q: "Is Mi Marathiwala Classes affiliated with NTA or CET Cell?",
    a: "No. Mi Marathiwala Classes is an independent coaching and exam preparation platform providing original practice tests, analytics, and study notes.",
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  catalog,
  allTests,
  allNotes,
  studentId,
  isStudentPaid = false,
  freeDemoTestIds,
  onNavigate,
  onStartTest,
  onDownloadCompletedPdf,
  onOpenNote,
  onEnrollCourse,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const resolvedFreeIds =
    freeDemoTestIds ??
    new Set(
      allTests
        .filter((t) => t.isFree !== false)
        .slice(0, 2)
        .map((t) => t.id)
    );
  const freeDemoTests = allTests.filter((t) => resolvedFreeIds.has(t.id)).slice(0, 2);
  const lockedDemoTests = allTests.filter((t) => !resolvedFreeIds.has(t.id)).slice(0, 4);
  const featuredTests = [...freeDemoTests, ...lockedDemoTests].slice(0, 6);
  const latestNotes = allNotes.slice(0, 6);
  const uniqueQuestionCount = getImpUniquePoolCount();

  return (
    <div className="bg-[#F8FAFC] text-[#172033] pb-20 lg:pb-0 w-full">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 lg:py-14">
          {/* Full-Width Commanding Brand Heading */}
          <div className="mb-8 lg:mb-10 pb-6 border-b border-slate-100 text-center lg:text-left">
            <p className="text-xs sm:text-sm font-bold tracking-[0.14em] text-[#2563EB] uppercase mb-2">
              MHT-CET · NEET · JEE · 11th &amp; 12th Standard Science
            </p>
            <h1
              className="text-4xl sm:text-5xl md:text-6xl lg:text-[66px] xl:text-[74px] font-black tracking-tight text-[#172033] leading-[1.03]"
              style={{ textWrap: "balance" }}
            >
              Mi Marathiwala <span className="text-[#2563EB]">Classes</span>
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <div className="space-y-2">
                <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#172033] leading-snug">
                  Learn Smart. Practice More. Achieve More.
                </p>
              </div>

              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
                Prepare for MHT-CET, NEET and JEE with timed mock tests, auto-save, chapter-wise
                notes, and instant PDF solution reports after every test.
              </p>

              {/* Big Prominent ₹29 Offer Highlight */}
              <div className="rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] p-5 text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-white/15 backdrop-blur-xs rounded-xl px-4 py-2.5 text-center border border-white/25 shrink-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-blue-100">
                      Only
                    </div>
                    <div className="text-3xl sm:text-4xl font-extrabold leading-none tabular-nums">
                      ₹29
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-base sm:text-lg font-extrabold leading-tight">
                      फक्त ₹29 मध्ये {allTests.length} Mock Tests!
                    </div>
                    <div className="text-xs sm:text-sm text-blue-100">
                      {allTests.length} Mock Tests · {allNotes.length} Notes · {uniqueQuestionCount} Unique Questions
                    </div>
                    <div className="text-[11px] font-medium text-amber-200">
                      2 Free Demo Tests · बाकी सर्व Tests Login + ₹29 ने अनलॉक
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(studentId ? "mock_tests" : "register")}
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#172033] text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                >
                  <span>{isStudentPaid ? "Open All Tests" : studentId ? "Unlock for ₹29" : "Register & Unlock ₹29"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("featured-mock-tests");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                    else onNavigate("mock_tests");
                  }}
                  className="px-6 py-3 rounded-xl bg-[#172033] hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Try 2 Free Demo Tests</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("courses")}
                  className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-[#172033] border border-slate-300 text-sm font-semibold transition-colors cursor-pointer"
                >
                  Explore Courses
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex items-stretch">
              <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-blue-50/40 shadow-sm">
                <img
                  src={MEDIA_ASSETS.heroStudentExam}
                  alt="Students preparing for MHT-CET, NEET, and JEE exams with digital analytics and notebooks"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover min-h-[260px] max-h-[430px]"
                />
              </div>
            </div>
          </div>

          {/* Live Exact Metric Strip (Only What Actually Exists in the Portal) */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#172033] tabular-nums">
                {allTests.length}
              </div>
              <div className="text-xs sm:text-sm text-[#64748B] mt-0.5">Mock Tests Available</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#2563EB] tabular-nums">
                {uniqueQuestionCount}
              </div>
              <div className="text-xs sm:text-sm text-[#64748B] mt-0.5">Unique Questions in Bank</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#7C3AED] tabular-nums">
                {allNotes.length}
              </div>
              <div className="text-xs sm:text-sm text-[#64748B] mt-0.5">Chapter Notes &amp; PDFs</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#F59E0B] tabular-nums">
                {catalog.courses.length}
              </div>
              <div className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                Courses &amp; Batches
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exam Categories */}
      <section className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-14">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
            Exam Categories
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] mt-1.5">
            Dedicated tracks aligned with the latest Maharashtra CET, NCERT NEET, and JEE Main
            syllabi.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EXAM_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => onNavigate(cat.targetView)}
              className="soft-card soft-card-hover rounded-2xl p-6 text-left flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: cat.accent }}
                >
                  {cat.name.slice(0, 1)}
                </div>
                <h3 className="text-lg font-semibold text-[#172033]">{cat.name}</h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">{cat.desc}</p>
              </div>
              <span className="text-xs font-semibold text-[#2563EB] inline-flex items-center gap-1">
                Explore Track <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Real Main-Exam Pattern IMP Series & 250+ Bank Available Inside Portal */}
      <section className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 pb-14">
        <div className="soft-card rounded-2xl p-6 sm:p-8 border border-violet-200 bg-gradient-to-br from-white via-indigo-50/40 to-blue-50/40 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                <Sparkles className="w-3.5 h-3.5" />
                Available Inside Student Dashboard → IMP Series &amp; 250+ Qs
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Main-Exam Pattern Papers &amp; Solution PDFs
              </h2>
              <p className="text-sm text-[#64748B]">
                4 official exam blueprints with 21 rotated papers each (84 full-length papers built from our{" "}
                <strong className="text-[#172033]">{uniqueQuestionCount} unique question bank</strong>),
                plus 40 subject-wise mastery papers, 28 full official PYQ papers (2019–2025), 250+ practice questions,
                and 33 fresh IMP PYQs. One attempt per test — PDF answer key &amp; solutions unlock immediately after submit.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(studentId ? "student_dashboard" : "login")}
              className="px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{studentId ? "Open IMP Series" : "Login to Access IMP Series"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MAIN_EXAM_BLUEPRINTS.map((bp) => (
              <div
                key={bp.id}
                className="rounded-xl bg-white border border-slate-200 p-4 space-y-1.5"
              >
                <div className="text-xs font-bold text-[#2563EB] tabular-nums">
                  {bp.totalQuestions} Qs · {bp.totalMarks} Marks · {bp.durationMinutes} min
                </div>
                <div className="text-base font-bold text-[#172033]">{bp.shortLabel}</div>
                <div className="text-xs text-[#64748B]">{bp.markingLabel}</div>
                <div className="text-[11px] font-semibold text-[#7C3AED] pt-1">
                  21 Full Papers · Single Attempt + PDF
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Courses */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Popular Courses
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] mt-1.5">
                Focused batches combining syllabus notes, practice sets, and mock exam analysis.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("courses")}
              className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              View All Courses <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {catalog.courses.slice(0, 3).map((course) => (
              <article
                key={course.id}
                className="soft-card soft-card-hover rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                  <img
                    src={getCourseImage(course.examCategory)}
                    alt={`${course.title} preparation banner`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-[#64748B]">
                      {course.examCategory} · {course.batchName}
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-[#172033] leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed line-clamp-2">
                      {course.description}
                    </p>
                    <div className="text-xs text-[#64748B] pt-1 tabular-nums">
                      {course.totalLessons} Lessons · {course.totalTests} Mock Tests ·{" "}
                      {course.durationLabel}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="text-lg font-bold text-[#172033] tabular-nums">
                      {course.fee > 0 ? `₹${course.fee}` : "Free"}
                    </div>
                    <button
                      type="button"
                      onClick={() => onEnrollCourse(course)}
                      className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Enroll Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Mock Tests (Strictly 2 Free Demos, Rest Locked Behind Login + ₹29) */}
      <section id="featured-mock-tests" className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
              Featured Mock Tests (2 Free Demo · Rest Locked ₹29)
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] mt-1.5">
              फक्त 2 डेमो टेस्ट मोफत आहेत. बाकी सर्व <strong className="text-[#172033]">{allTests.length} Mock Tests</strong>{" "}
              लॉक आहेत — Login करून फक्त <strong className="text-[#2563EB]">₹29</strong> मध्ये अनलॉक करा.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("mock_tests")}
            className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            All {allTests.length} Mock Tests <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredTests.map((test) => {
            const completedAttempt = getLocalSubmittedAttemptForTest(test.id, studentId);
            const isFreeDemo = resolvedFreeIds.has(test.id);
            const isUnlocked = isFreeDemo || isStudentPaid;
            return (
              <div
                key={test.id}
                className={`soft-card soft-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                  !isUnlocked && !completedAttempt ? "border-amber-200/80 bg-white" : ""
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#64748B]">
                      {test.exam} · {test.testType}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums inline-flex items-center gap-1 ${
                        completedAttempt
                          ? "bg-emerald-50 text-emerald-700"
                          : isFreeDemo
                          ? "bg-emerald-50 text-emerald-700"
                          : isUnlocked
                          ? "bg-blue-50 text-[#2563EB]"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {!isUnlocked && !completedAttempt && <Lock className="w-3 h-3" />}
                      {completedAttempt
                        ? `Done (${completedAttempt.score}/${completedAttempt.totalMarks})`
                        : isFreeDemo
                        ? "Free Demo"
                        : isUnlocked
                        ? "Unlocked"
                        : "Locked · ₹29"}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#172033] leading-snug">
                    {test.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] tabular-nums pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {test.durationMinutes} min
                    </span>
                    <span>·</span>
                    <span>{test.questionCount} Qs</span>
                    <span>·</span>
                    <span>{test.totalMarks} Marks</span>
                  </div>
                </div>
                {completedAttempt ? (
                  <button
                    type="button"
                    onClick={() =>
                      onDownloadCompletedPdf
                        ? onDownloadCompletedPdf(test)
                        : onStartTest(test)
                    }
                    className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF (Solutions)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onStartTest(test)}
                    className={`w-full py-2.5 rounded-lg text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isUnlocked
                        ? "bg-[#2563EB] hover:bg-[#1D4ED8]"
                        : "bg-amber-500 hover:bg-amber-600"
                    }`}
                  >
                    {!isUnlocked && <Lock className="w-3.5 h-3.5" />}
                    <span>
                      {isFreeDemo
                        ? "Start Free Demo Test"
                        : isUnlocked
                        ? "Start Mock Test"
                        : studentId
                        ? "Unlock All Tests (₹29)"
                        : "Login to Unlock (₹29)"}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Latest Notes */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Latest Study Notes
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] mt-1.5">
                Chapter-wise concepts, formula tables, solved examples, and downloadable PDFs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("notes")}
              className="text-sm font-semibold text-[#7C3AED] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Browse Notes Library <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {latestNotes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => onOpenNote(note)}
                className="soft-card soft-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#7C3AED]">
                    {note.subject} · {note.examCategory}
                  </div>
                  <h3 className="text-base font-semibold text-[#172033] leading-snug line-clamp-2">
                    {note.title}
                  </h3>
                  <p className="text-xs text-[#64748B] line-clamp-2">
                    Chapter: {note.chapter}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#2563EB] inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> Read Note
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-14">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
            Why Choose Mi Marathiwala Classes?
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] mt-1.5">
            Built for clarity, steady revision, and measurable exam improvement.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Target,
              title: "Exam-Accurate Practice",
              text: "Question formats and marking rules aligned with MHT-CET, NEET, and JEE Main.",
              color: "text-[#2563EB] bg-blue-50",
            },
            {
              icon: LineChart,
              title: "Clear Analytics",
              text: "Instant subject accuracy, time spent, and question-by-question solution reviews.",
              color: "text-[#7C3AED] bg-violet-50",
            },
            {
              icon: BookOpen,
              title: "Structured Notes Library",
              text: "Organised PDF and interactive notes across Physics, Chemistry, Maths, and Biology.",
              color: "text-[#F59E0B] bg-amber-50",
            },
            {
              icon: ShieldCheck,
              title: "Single Attempt + PDF Solutions",
              text: "Auto-saved exam drafts, one-time submission lock, and instant PDF answer keys with solutions.",
              color: "text-[#2563EB] bg-blue-50",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="soft-card rounded-2xl p-5 space-y-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#172033]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Leaderboard (Only Real Submitted Test Attempts — No Fake Testimonials) */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Live Student Leaderboard
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] mt-1.5">
                Real scores submitted on Mi Marathiwala Classes. Complete a test while signed in to
                appear here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("results")}
              className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              View Results Board <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {catalog.leaderboard.length > 0 ? (
            <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Exam</th>
                    <th className="px-4 py-3">Mock Test</th>
                    <th className="px-4 py-3 text-right">Score</th>
                    <th className="px-4 py-3 text-right">Accuracy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {catalog.leaderboard.slice(0, 8).map((row, idx) => (
                    <tr key={`${row.name}_${idx}`} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold tabular-nums text-[#2563EB]">
                        #{idx + 1}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#172033]">{row.name}</td>
                      <td className="px-4 py-3 text-[#64748B]">{row.exam}</td>
                      <td className="px-4 py-3 text-[#64748B] truncate max-w-[240px]">
                        {row.testTitle}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#172033]">
                        {row.score} / {row.totalMarks}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#2563EB]">
                        {row.accuracy}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-8 text-center space-y-3">
              <Trophy className="w-8 h-8 text-[#F59E0B] mx-auto" />
              <div className="text-base font-semibold text-[#172033]">
                No submitted leaderboard attempts yet
              </div>
              <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto">
                We only display real verified test scores here. Sign in and finish any mock test to
                get your score and PDF solutions on the board.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("mock_tests")}
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                Start a Free Demo Test
              </button>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
            Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] mt-1.5">
            Quick answers for students and parents getting started.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="soft-card rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/60 transition-colors"
                >
                  <span className="text-sm font-semibold text-[#172033]">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-[#64748B] leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
            <div className="space-y-2.5">
              <div className="text-xl sm:text-2xl font-black tracking-tight text-[#172033] flex items-center gap-2 leading-tight">
                <GraduationCap className="w-7 h-7 text-[#2563EB] shrink-0" />
                <span>Mi Marathiwala <span className="text-[#2563EB]">Classes</span></span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Structured preparation for MHT-CET, NEET, JEE, and 11th–12th Standard students.
                Ambad, District Jalna, Maharashtra.
              </p>
              <p className="text-xs text-[#64748B]">
                +91 93072 20454 · mimarathivalaclasses@gmail.com
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-[#172033] text-xs uppercase tracking-wider">
                Platform
              </div>
              <div className="flex flex-col items-start gap-1.5 text-xs text-[#64748B]">
                <button type="button" onClick={() => onNavigate("courses")} className="hover:text-[#2563EB] cursor-pointer">
                  Courses
                </button>
                <button type="button" onClick={() => onNavigate("mock_tests")} className="hover:text-[#2563EB] cursor-pointer">
                  Mock Tests
                </button>
                <button type="button" onClick={() => onNavigate("notes")} className="hover:text-[#2563EB] cursor-pointer">
                  Notes Library
                </button>
                <button type="button" onClick={() => onNavigate("results")} className="hover:text-[#2563EB] cursor-pointer">
                  Results
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-[#172033] text-xs uppercase tracking-wider">
                Policies
              </div>
              <div className="flex flex-col items-start gap-1.5 text-xs text-[#64748B]">
                <button type="button" onClick={() => onNavigate("privacy_policy")} className="hover:text-[#2563EB] cursor-pointer">
                  Privacy Policy
                </button>
                <button type="button" onClick={() => onNavigate("terms_conditions")} className="hover:text-[#2563EB] cursor-pointer">
                  Terms &amp; Conditions
                </button>
                <button type="button" onClick={() => onNavigate("refund_policy")} className="hover:text-[#2563EB] cursor-pointer">
                  Refund Policy
                </button>
                <button type="button" onClick={() => onNavigate("cookie_policy")} className="hover:text-[#2563EB] cursor-pointer">
                  Cookie Policy
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-[#172033] text-xs uppercase tracking-wider">
                Support &amp; Access
              </div>
              <div className="flex flex-col items-start gap-1.5 text-xs text-[#64748B]">
                <button type="button" onClick={() => onNavigate("contact_us")} className="hover:text-[#2563EB] cursor-pointer">
                  Contact &amp; Grievance
                </button>
                <button type="button" onClick={() => onNavigate("about_us")} className="hover:text-[#2563EB] cursor-pointer">
                  About Us &amp; Disclaimer
                </button>
                <button type="button" onClick={openCookieSettingsBanner} className="hover:text-[#2563EB] cursor-pointer">
                  Cookie Preferences
                </button>
                <button type="button" onClick={() => onNavigate("admin_login")} className="hover:text-[#7C3AED] font-medium cursor-pointer">
                  Admin Console
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
            <span>© {new Date().getFullYear()} Mi Marathiwala Classes. All rights reserved.</span>
            <span>Independent educational platform · Not affiliated with NTA or CET Cell.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
