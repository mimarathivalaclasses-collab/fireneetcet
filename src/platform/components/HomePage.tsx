import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  GraduationCap,
  LineChart,
  ShieldCheck,
  Target,
  Trophy,
} from "lucide-react";
import { Course, PlatformMockTest, PublicCatalog, StudyNote, TopView } from "../types";
import { MEDIA_ASSETS, getCourseImage } from "../data/mediaAssets";
import { openCookieSettingsBanner } from "../../utils/privacyConsent";

interface HomePageProps {
  catalog: PublicCatalog;
  allTests: PlatformMockTest[];
  allNotes: StudyNote[];
  onNavigate: (view: TopView) => void;
  onStartTest: (test: PlatformMockTest) => void;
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

const TESTIMONIALS = [
  {
    name: "Pranav Deshmukh",
    role: "MHT-CET 2025 · 99.42 Percentile",
    quote:
      "The chapter-wise mock tests and automatic error review helped me cut down silly mistakes in Mathematics and raise my score by 38 marks in two months.",
  },
  {
    name: "Snehal Kulkarni",
    role: "NEET UG · 638 / 720",
    quote:
      "Having all Biology, Physics, and Chemistry revision notes in one clean library saved hours every week during final board and entrance revision.",
  },
  {
    name: "Aditya Jadhav",
    role: "JEE Main · 98.7 Percentile",
    quote:
      "Timed full-length tests never lost my progress even on slow mobile internet, and the accuracy breakdown showed exactly which chapters needed work.",
  },
];

const FAQS = [
  {
    q: "How do I start a mock test on Mi Marathiwala Classes?",
    a: "Click Start Mock Test from the homepage or open the Mock Tests section. You can attempt full-length, subject-wise, or chapter-wise exams with a live countdown timer and automatic answer saving.",
  },
  {
    q: "Are my mock test answers saved if the page refreshes?",
    a: "Yes. Every answer you select and every question marked for review is automatically saved in your browser and synced to your student account when signed in.",
  },
  {
    q: "Are notes available for Physics, Chemistry, Mathematics, and Biology?",
    a: "Yes. The Notes Library covers all four core science subjects across MHT-CET, NEET, JEE, and 11th–12th Standard with search, filtering, PDF viewing, and downloadable revision sheets.",
  },
  {
    q: "How can students under 18 register safely?",
    a: "Our registration form follows DPDP Act 2023 guidelines with clear privacy notice and parental or guardian consent confirmation. Students can export or delete their data anytime from Profile.",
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
  onNavigate,
  onStartTest,
  onOpenNote,
  onEnrollCourse,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const featuredTests = allTests.slice(0, 6);
  const latestNotes = allNotes.slice(0, 6);

  return (
    <div className="bg-[#F8FAFC] text-[#172033]">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold tracking-wide text-[#2563EB] uppercase">
                MHT-CET · NEET · JEE · 11th &amp; 12th Standard
              </p>

              <h1
                className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-[#172033] leading-[1.15]"
                style={{ textWrap: "balance" }}
              >
                Learn Smart. Practice More. Achieve More.
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
                Your complete preparation platform for MHT-CET, NEET and JEE — combining structured
                courses, timed mock tests with auto-save, chapter-wise PDF notes, and clear
                performance analytics.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate("courses")}
                  className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("mock_tests")}
                  className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-[#172033] border border-slate-300 text-sm font-semibold transition-colors cursor-pointer"
                >
                  Start Mock Test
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

          {/* Live Metric Strip below hero split */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#172033] tabular-nums">
                {catalog.courses.length}+
              </div>
              <div className="text-xs sm:text-sm text-[#64748B] mt-0.5">Structured Courses</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#2563EB] tabular-nums">
                {allTests.length}+
              </div>
              <div className="text-xs sm:text-sm text-[#64748B] mt-0.5">Timed Mock Tests</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#7C3AED] tabular-nums">
                {allNotes.length}+
              </div>
              <div className="text-xs sm:text-sm text-[#64748B] mt-0.5">Chapter Notes &amp; PDFs</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#F59E0B] tabular-nums">
                4 Subjects
              </div>
              <div className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                Physics · Chem · Maths · Bio
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exam Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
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

      {/* Popular Courses */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                      ₹{course.fee}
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

      {/* Featured Mock Tests */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
              Featured Mock Tests
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] mt-1.5">
              Real exam timers, mark-for-review navigation, automatic progress saving, and instant
              solutions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("mock_tests")}
            className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            All Mock Tests <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredTests.map((test) => (
            <div
              key={test.id}
              className="soft-card soft-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs font-medium text-[#64748B]">
                  {test.exam} · {test.testType}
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
              <button
                type="button"
                onClick={() => onStartTest(test)}
                className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Start Test
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Notes */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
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
              title: "Auto-Saved Progress",
              text: "Reliable draft saving so refreshing or switching devices never interrupts an exam.",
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

      {/* Student Success & Testimonials */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Student Success &amp; Stories
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] mt-1.5">
                Consistent mock practice and focused revision produce dependable exam results.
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 flex flex-col justify-between gap-4"
              >
                <blockquote className="text-sm text-[#172033] leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="pt-3 border-t border-slate-200/80">
                  <div className="text-sm font-semibold text-[#172033]">{item.name}</div>
                  <div className="text-xs text-[#2563EB] font-medium tabular-nums mt-0.5">
                    {item.role}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Live Recent Top Attempts if available */}
          {catalog.leaderboard.length > 0 && (
            <div className="pt-4">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-4 h-4 text-[#F59E0B]" />
                <h3 className="text-base font-semibold text-[#172033]">
                  Recent Top Mock Test Performers
                </h3>
              </div>
              <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                    <tr>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Exam</th>
                      <th className="px-4 py-3">Mock Test</th>
                      <th className="px-4 py-3 text-right">Score</th>
                      <th className="px-4 py-3 text-right">Accuracy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {catalog.leaderboard.slice(0, 5).map((row, idx) => (
                      <tr key={`${row.name}_${idx}`} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-[#172033]">{row.name}</td>
                        <td className="px-4 py-3 text-[#64748B]">{row.exam}</td>
                        <td className="px-4 py-3 text-[#64748B] truncate max-w-[220px]">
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
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
            <div className="space-y-2.5">
              <div className="font-bold text-[#172033] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#2563EB]" />
                <span>Mi Marathiwala Classes</span>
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
