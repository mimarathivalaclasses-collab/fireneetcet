import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Download,
  Flag,
  Printer,
  RotateCcw,
  Send,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  PlatformMockTest,
  PlatformQuestion,
  PlatformStudent,
  TestAttempt,
} from "../types";
import {
  clearLocalDraftAttempt,
  loadLocalDraftAttempt,
  platformApi,
  saveLocalDraftAttempt,
  saveLocalSubmittedAttempt,
} from "../api";
import { downloadTestReportPdf } from "../utils/testReportPdf";
import { escapeHtml } from "../../utils/htmlEscape";
import {
  markQuestionsAsSeen,
  normalizeQuestionSignature,
} from "../../utils/proceduralQuestionEngine";

interface MockTestEngineProps {
  test: PlatformMockTest;
  questions: PlatformQuestion[];
  student: PlatformStudent | null;
  onExit: () => void;
  onCompleted?: (attempt: TestAttempt) => void;
}

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export const MockTestEngine: React.FC<MockTestEngineProps> = ({
  test,
  questions,
  student,
  onExit,
  onCompleted,
}) => {
  const totalSeconds = Math.max(60, (test.durationMinutes || 60) * 60);
  const initialDraft = useMemo(() => loadLocalDraftAttempt(test.id), [test.id]);

  const [attemptId] = useState<string>(
    initialDraft?.id || `att_${test.id}_${Date.now()}`
  );
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const raw = initialDraft?.currentQuestionIndex || 0;
    return questions.length > 0 ? Math.max(0, Math.min(raw, questions.length - 1)) : 0;
  });
  const [answers, setAnswers] = useState<Record<string, number>>(
    initialDraft?.answers || {}
  );
  const [marked, setMarked] = useState<string[]>(
    initialDraft?.markedForReview || []
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    initialDraft?.remainingSeconds && initialDraft.remainingSeconds > 0
      ? initialDraft.remainingSeconds
      : totalSeconds
  );
  const [startedAt] = useState<number>(initialDraft?.startedAt || Date.now());
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<TestAttempt | null>(null);
  const [showPaletteMobile, setShowPaletteMobile] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<"all" | "correct" | "incorrect" | "unattempted">("all");
  const syncTimerRef = useRef<number | null>(null);

  const safeQuestions = useMemo(() => {
    const isFullBlueprintSeries = test.id.startsWith("imp_series_");
    const seenSigs = new Set<string>();
    const seenIds = new Set<string>();
    const clean: PlatformQuestion[] = [];
    for (const q of questions) {
      if (!q?.questionText) continue;
      if (q.id && seenIds.has(q.id)) continue;
      if (!isFullBlueprintSeries) {
        const sig = normalizeQuestionSignature(q.questionText);
        if (seenSigs.has(sig)) continue;
        seenSigs.add(sig);
      }
      if (q.id) seenIds.add(q.id);
      clean.push(q);
    }
    return clean;
  }, [questions, test.id]);

  useEffect(() => {
    if (safeQuestions.length > 0 && !test.id.startsWith("imp_pyq_")) {
      markQuestionsAsSeen(safeQuestions);
    }
  }, [safeQuestions, test.id]);

  const currentQ = safeQuestions[currentIndex] || safeQuestions[0];

  const computeResults = (
    ansMap: Record<string, number>,
    remSec: number
  ): TestAttempt => {
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;
    let score = 0;
    let maxMarks = 0;

    const subMap = new Map<
      string,
      {
        subject: string;
        total: number;
        correct: number;
        incorrect: number;
        unattempted: number;
        score: number;
        maxScore: number;
      }
    >();

    safeQuestions.forEach((q) => {
      const pos = Number(q.marks || test.positiveMarks || 4);
      const neg = Number(q.negativeMarks ?? test.negativeMarks ?? 0);
      maxMarks += pos;
      const picked = ansMap[q.id];
      const sub = subMap.get(q.subject) || {
        subject: q.subject,
        total: 0,
        correct: 0,
        incorrect: 0,
        unattempted: 0,
        score: 0,
        maxScore: 0,
      };
      sub.total += 1;
      sub.maxScore += pos;

      if (picked === undefined) {
        unattempted += 1;
        sub.unattempted += 1;
      } else if (picked === q.correctOption) {
        correct += 1;
        score += pos;
        sub.correct += 1;
        sub.score += pos;
      } else {
        incorrect += 1;
        score -= neg;
        sub.incorrect += 1;
        sub.score -= neg;
      }
      subMap.set(q.subject, sub);
    });

    const attempted = correct + incorrect;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const timeTakenSeconds = Math.max(1, totalSeconds - remSec);

    return {
      id: attemptId,
      testId: test.id,
      testTitle: test.title,
      exam: test.exam,
      studentId: student?.id || "guest",
      studentName: student?.name || "Student",
      studentMobile: student?.mobile,
      status: "submitted",
      answers: ansMap,
      markedForReview: marked,
      currentQuestionIndex: currentIndex,
      remainingSeconds: remSec,
      timeTakenSeconds,
      totalQuestions: safeQuestions.length,
      correctCount: correct,
      incorrectCount: incorrect,
      unattemptedCount: unattempted,
      score: Math.max(0, Math.round(score * 100) / 100),
      totalMarks: maxMarks || test.totalMarks,
      accuracy,
      subjectBreakdown: Array.from(subMap.values()),
      startedAt,
      updatedAt: Date.now(),
      submittedAt: Date.now(),
    };
  };

  // Countdown timer
  useEffect(() => {
    if (submittedResult || safeQuestions.length === 0) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [submittedResult, safeQuestions.length]);

  // Auto-submit when timer hits zero
  useEffect(() => {
    if (remainingSeconds === 0 && !submittedResult && safeQuestions.length > 0) {
      finalizeSubmission();
    }
  }, [remainingSeconds]);

  // Keep latest remainingSeconds in a ref so server sync doesn't reset every tick
  const remainingRef = useRef<number>(remainingSeconds);
  remainingRef.current = remainingSeconds;

  const buildDraftPayload = (remSec: number): TestAttempt => ({
    id: attemptId,
    testId: test.id,
    testTitle: test.title,
    exam: test.exam,
    studentId: student?.id || "guest",
    studentName: student?.name || "Student",
    studentMobile: student?.mobile,
    status: "in_progress",
    answers,
    markedForReview: marked,
    currentQuestionIndex: currentIndex,
    remainingSeconds: remSec,
    timeTakenSeconds: Math.max(0, totalSeconds - remSec),
    totalQuestions: safeQuestions.length,
    correctCount: 0,
    incorrectCount: 0,
    unattemptedCount: safeQuestions.length - Object.keys(answers).length,
    score: 0,
    totalMarks: test.totalMarks,
    accuracy: 0,
    startedAt,
    updatedAt: Date.now(),
  });

  // Save draft to localStorage on every change including timer tick
  useEffect(() => {
    if (submittedResult || safeQuestions.length === 0) return;
    saveLocalDraftAttempt(buildDraftPayload(remainingSeconds));
  }, [answers, marked, currentIndex, remainingSeconds, submittedResult]);

  // Debounced server sync on answer/mark/navigation changes (not interrupted by 1s ticks)
  useEffect(() => {
    if (submittedResult || safeQuestions.length === 0 || !student) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      platformApi.saveAttempt(buildDraftPayload(remainingRef.current)).catch(() => {});
    }, 1500);
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [answers, marked, currentIndex, submittedResult, student?.id]);

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQ) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionIndex }));
  };

  const handleClearResponse = () => {
    if (!currentQ) return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQ.id];
      return next;
    });
  };

  const handleToggleMark = () => {
    if (!currentQ) return;
    setMarked((prev) =>
      prev.includes(currentQ.id)
        ? prev.filter((id) => id !== currentQ.id)
        : [...prev, currentQ.id]
    );
  };

  const finalizeSubmission = async () => {
    const result = computeResults(answers, remainingSeconds);
    clearLocalDraftAttempt(test.id);
    saveLocalSubmittedAttempt(result);
    setShowSubmitModal(false);
    setSubmittedResult(result);
    if (student) {
      try {
        await platformApi.saveAttempt(result);
      } catch (err) {
        console.warn("Could not save test attempt to Firebase:", err);
      }
    }
    if (onCompleted) onCompleted(result);
  };

  const handlePrintResult = () => {
    if (!submittedResult) return;
    const w = window.open("", "_blank");
    if (!w) return;
    const cards = safeQuestions
      .map((q, idx) => {
        const picked = submittedResult.answers[q.id];
        const status =
          picked === undefined
            ? "Unattempted"
            : picked === q.correctOption
            ? "Correct"
            : "Incorrect";
        return `
          <div style="border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-bottom:12px;page-break-inside:avoid;">
            <div style="font-size:11px;color:#64748b;margin-bottom:4px;">Q${idx + 1} · ${escapeHtml(q.subject)} · ${status}</div>
            <div style="font-size:13px;font-weight:600;color:#172033;margin-bottom:8px;">${escapeHtml(q.questionText)}</div>
            <div style="font-size:12px;color:#334155;">
              ${q.options
                .map((opt, i) => {
                  const tag =
                    i === q.correctOption
                      ? " [Correct Answer]"
                      : i === picked
                      ? " [Your Answer]"
                      : "";
                  return `<div style="margin:3px 0;${
                    i === q.correctOption ? "color:#15803d;font-weight:600;" : i === picked ? "color:#b91c1c;" : ""
                  }">${String.fromCharCode(65 + i)}. ${escapeHtml(opt)}${tag}</div>`;
                })
                .join("")}
            </div>
            <div style="margin-top:8px;padding:8px;background:#f8fafc;border-radius:6px;font-size:11.5px;color:#334155;">
              <strong>Solution:</strong> ${escapeHtml(q.explanation)}
            </div>
          </div>`;
      })
      .join("");

    w.document.write(`<!DOCTYPE html><html><head><title>${escapeHtml(test.title)} — Result</title>
      <style>body{font-family:Poppins,sans-serif;padding:24px;color:#172033;}@media print{.no-print{display:none;}}</style>
      </head><body>
      <div class="no-print" style="margin-bottom:16px;"><button onclick="window.print()" style="padding:8px 16px;background:#2563EB;color:#fff;border:none;border-radius:8px;font-weight:600;cursor:pointer;">Print / Save PDF</button></div>
      <h1 style="margin:0 0 4px;">Mi Marathiwala Classes — Test Report</h1>
      <p style="color:#64748B;margin:0 0 16px;">${escapeHtml(test.title)} · Score: ${submittedResult.score}/${submittedResult.totalMarks} · Accuracy: ${submittedResult.accuracy}%</p>
      ${cards}
      </body></html>`);
    w.document.close();
  };

  if (safeQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="soft-card rounded-2xl p-8 max-w-md w-full text-center space-y-4">
          <h2 className="text-lg font-bold text-[#172033]">No Questions Added Yet</h2>
          <p className="text-sm text-[#64748B]">
            Questions for this mock test have not been added yet. Please choose another mock test.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold cursor-pointer"
          >
            Back to Mock Tests
          </button>
        </div>
      </div>
    );
  }

  // RESULT VIEW
  if (submittedResult) {
    const filteredReview = safeQuestions
      .map((q, idx) => ({ q, idx, picked: submittedResult.answers[q.id] }))
      .filter(({ q, picked }) => {
        if (reviewFilter === "correct") return picked === q.correctOption;
        if (reviewFilter === "incorrect") return picked !== undefined && picked !== q.correctOption;
        if (reviewFilter === "unattempted") return picked === undefined;
        return true;
      });

    return (
      <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#172033] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Platform</span>
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => downloadTestReportPdf(submittedResult, safeQuestions)}
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF (Answers &amp; Solutions)</span>
              </button>
              <button
                type="button"
                onClick={handlePrintResult}
                className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-[#172033] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#2563EB]" />
                <span>Print Report</span>
              </button>
            </div>
          </div>

          <div className="soft-card rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#2563EB]">
                {submittedResult.exam} · Test Analysis
              </p>
              <h1 className="text-2xl font-bold text-[#172033] mt-1">
                {submittedResult.testTitle}
              </h1>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                {
                  label: "Total Marks",
                  value: `${submittedResult.score} / ${submittedResult.totalMarks}`,
                  color: "text-[#2563EB]",
                },
                { label: "Correct", value: submittedResult.correctCount, color: "text-emerald-600" },
                { label: "Incorrect", value: submittedResult.incorrectCount, color: "text-red-600" },
                { label: "Unattempted", value: submittedResult.unattemptedCount, color: "text-[#64748B]" },
                { label: "Accuracy", value: `${submittedResult.accuracy}%`, color: "text-[#7C3AED]" },
                {
                  label: "Time Taken",
                  value: formatTimer(submittedResult.timeTakenSeconds),
                  color: "text-[#F59E0B]",
                },
              ].map((stat) => (
                <div key={stat.label} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <div className="text-xs text-[#64748B]">{stat.label}</div>
                  <div className={`text-xl font-bold tabular-nums mt-1 ${stat.color}`}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {submittedResult.subjectBreakdown && submittedResult.subjectBreakdown.length > 0 && (
              <div className="space-y-3 pt-2">
                <h2 className="text-base font-semibold text-[#172033]">Subject-wise Performance</h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={submittedResult.subjectBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="subject" tick={{ fontSize: 12, fill: "#64748B" }} />
                      <YAxis tick={{ fontSize: 12, fill: "#64748B" }} />
                      <Tooltip />
                      <Bar dataKey="correct" name="Correct" fill="#2563EB" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="incorrect" name="Incorrect" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="unattempted" name="Skipped" fill="#CBD5E1" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Question-wise Analysis */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#172033]">
                Detailed Solutions &amp; Question-wise Review
              </h2>
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                {(["all", "correct", "incorrect", "unattempted"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setReviewFilter(f)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize cursor-pointer transition-colors ${
                      reviewFilter === f
                        ? "bg-white text-[#172033] shadow-xs"
                        : "text-[#64748B] hover:text-[#172033]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredReview.map(({ q, idx, picked }) => {
              const isCorrect = picked === q.correctOption;
              const isUnattempted = picked === undefined;
              return (
                <article key={q.id} className="soft-card rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span>
                      Question {idx + 1} · {q.subject} · {q.chapter}
                    </span>
                    <span
                      className={`font-semibold inline-flex items-center gap-1 ${
                        isUnattempted
                          ? "text-[#64748B]"
                          : isCorrect
                          ? "text-emerald-700"
                          : "text-red-600"
                      }`}
                    >
                      {isUnattempted ? (
                        "Unattempted"
                      ) : isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Incorrect
                        </>
                      )}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-medium text-[#172033] leading-relaxed">
                    {q.questionText}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const right = optIdx === q.correctOption;
                      const chosen = optIdx === picked;
                      return (
                        <div
                          key={optIdx}
                          className={`p-3 rounded-xl border text-xs sm:text-sm ${
                            right
                              ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-medium"
                              : chosen
                              ? "bg-red-50 border-red-300 text-red-900"
                              : "bg-[#F8FAFC] border-slate-200 text-[#172033]"
                          }`}
                        >
                          <span className="font-semibold mr-2">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          {opt}
                          {right && <span className="ml-2 text-xs font-semibold">(Answer)</span>}
                          {chosen && !right && (
                            <span className="ml-2 text-xs font-semibold">(Your Choice)</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 text-xs sm:text-sm text-[#172033] space-y-1.5">
                    <div className="font-semibold text-[#2563EB]">Explanation</div>
                    {q.formula && (
                      <div className="font-mono-num text-xs bg-white border border-blue-200 rounded-lg px-2.5 py-1.5 inline-block">
                        {q.formula}
                      </div>
                    )}
                    <p className="text-[#172033] leading-relaxed">{q.explanation}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // LIVE EXAM INTERFACE
  const answeredCount = Object.keys(answers).length;
  const isMarked = currentQ ? marked.includes(currentQ.id) : false;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Exam Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="p-2 rounded-lg text-[#64748B] hover:bg-slate-100 cursor-pointer shrink-0"
            title="Pause and exit (progress auto-saved)"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold text-[#172033] truncate">
              {test.title}
            </h1>
            <p className="text-xs text-[#64748B] truncate">
              {test.exam} · Auto-saved progress
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`px-3 py-1.5 rounded-lg font-mono-num text-sm font-bold inline-flex items-center gap-1.5 ${
              remainingSeconds < 300
                ? "bg-red-50 text-red-700 border border-red-200"
                : "bg-blue-50 text-[#2563EB] border border-blue-200"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTimer(remainingSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit Test</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-10 py-4 sm:py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Question Area */}
        <section className="lg:col-span-8 flex flex-col gap-5">
          <div className="soft-card rounded-2xl p-5 sm:p-8 flex-1 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div className="text-xs sm:text-sm font-medium text-[#64748B] tabular-nums">
                  Question {currentIndex + 1} of {safeQuestions.length} ·{" "}
                  <span className="text-[#2563EB] font-semibold">{currentQ.subject}</span> ·{" "}
                  {currentQ.chapter}
                </div>
                <div className="text-xs font-medium text-[#64748B] tabular-nums">
                  +{currentQ.marks || test.positiveMarks} / -{currentQ.negativeMarks ?? test.negativeMarks}
                </div>
              </div>

              <h2 className="text-base sm:text-lg font-medium text-[#172033] leading-relaxed">
                {currentQ.questionText}
              </h2>

              <div className="space-y-3 pt-1">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = answers[currentQ.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                        isSelected
                          ? "bg-blue-50 border-[#2563EB] ring-1 ring-[#2563EB]"
                          : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70"
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "bg-[#2563EB] text-white"
                            : "bg-slate-100 text-[#172033]"
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm text-[#172033] leading-relaxed pt-0.5">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Controls */}
            <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleMark}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
                    isMarked
                      ? "bg-amber-50 border-[#F59E0B] text-amber-800"
                      : "bg-white border-slate-200 text-[#64748B] hover:text-[#172033]"
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>{isMarked ? "Marked" : "Mark for Review"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearResponse}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#64748B] hover:text-[#172033] border border-slate-200 bg-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPaletteMobile((v) => !v)}
                  className="lg:hidden px-3.5 py-2 rounded-lg text-xs font-semibold text-[#2563EB] bg-blue-50 border border-blue-200 cursor-pointer"
                >
                  Questions ({answeredCount}/{safeQuestions.length})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#172033] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (currentIndex < safeQuestions.length - 1) {
                      setCurrentIndex((i) => i + 1);
                    } else {
                      setShowSubmitModal(true);
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{currentIndex < safeQuestions.length - 1 ? "Save & Next" : "Finish"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Question Palette Sidebar */}
        <aside
          className={`lg:col-span-4 ${showPaletteMobile ? "block" : "hidden lg:block"}`}
        >
          <div className="soft-card rounded-2xl p-5 space-y-5 sticky top-24">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#172033]">Question Navigation</h3>
              <span className="text-xs font-medium text-[#64748B] tabular-nums">
                {answeredCount} / {safeQuestions.length} answered
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 max-h-[380px] overflow-y-auto pr-1">
              {safeQuestions.map((q, idx) => {
                const isAns = answers[q.id] !== undefined;
                const isFlag = marked.includes(q.id);
                const isCurr = idx === currentIndex;
                let cls = "bg-slate-100 text-[#172033] border-slate-200";
                if (isFlag) cls = "bg-amber-100 text-amber-900 border-[#F59E0B]";
                else if (isAns) cls = "bg-[#2563EB] text-white border-[#2563EB]";
                if (isCurr) cls += " ring-2 ring-offset-1 ring-[#7C3AED]";
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowPaletteMobile(false);
                    }}
                    className={`h-10 rounded-lg border text-xs font-semibold tabular-nums cursor-pointer transition-colors ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-2.5 text-xs text-[#64748B]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-[#2563EB]" /> Answered ({answeredCount})
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-amber-300 border border-[#F59E0B]" /> Review (
                {marked.length})
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-200" /> Left (
                {safeQuestions.length - answeredCount})
              </div>
              <div className="flex items-center gap-2">
                <Bookmark className="w-3 h-3 text-[#7C3AED]" /> Current (#{currentIndex + 1})
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-5">
            <div>
              <h3 className="text-lg font-bold text-[#172033]">Submit Mock Test?</h3>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                Review your attempt summary before submitting. You will immediately see your score
                and detailed solutions.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
                <div className="text-lg font-bold text-[#2563EB] tabular-nums">
                  {answeredCount}
                </div>
                <div className="text-xs text-[#64748B]">Answered</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                <div className="text-lg font-bold text-[#F59E0B] tabular-nums">
                  {marked.length}
                </div>
                <div className="text-xs text-[#64748B]">For Review</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-lg font-bold text-[#172033] tabular-nums">
                  {safeQuestions.length - answeredCount}
                </div>
                <div className="text-xs text-[#64748B]">Unattempted</div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#172033] hover:bg-slate-50 cursor-pointer"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={finalizeSubmission}
                className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
