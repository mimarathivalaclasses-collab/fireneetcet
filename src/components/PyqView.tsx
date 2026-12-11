import React, { useState, useMemo } from "react";
import {
  Calendar,
  HelpCircle,
  Play,
  Printer,
  Sparkles,
  Search,
  Bookmark,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Timer,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from "lucide-react";
import { Question, ExamType, LanguageMode, SubjectType } from "../types";
import {
  deduplicateQuestionsList,
  buildGuaranteedNonRepeatingMock,
  normalizeQuestionSignature,
} from "../utils/proceduralQuestionEngine";
import { printQuestionsBankReport } from "../utils/pdfExport";

interface PyqViewProps {
  questions: Question[];
  currentExam: ExamType;
  language: LanguageMode;
  onStartPracticeWithList: (customQuestions: Question[]) => void;
  onStartMockTestWithList?: (customQuestions: Question[], title: string) => void;
  bookmarkedIds: Set<string>;
  onToggleBookmark: (id: string) => void;
  onBack?: () => void;
}

const PYQ_YEARS = ["2025", "2024", "2023", "2022", "2021", "2020", "2019"] as const;

export const PyqView: React.FC<PyqViewProps> = ({
  questions,
  currentExam,
  language,
  onStartPracticeWithList,
  onStartMockTestWithList,
  bookmarkedIds,
  onToggleBookmark,
  onBack,
}) => {
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});
  const [inlineSelectedAnswers, setInlineSelectedAnswers] = useState<Record<string, number>>({});

  // Filter only PYQ questions for current exam with strict deduplication
  const examPyqQuestions = useMemo(() => {
    const raw = questions.filter((q) => Boolean(q.pyqYear) && q.exam === currentExam);
    return deduplicateQuestionsList(raw);
  }, [questions, currentExam]);

  // Filter based on UI selections
  const filteredPyqs = useMemo(() => {
    return examPyqQuestions.filter((q) => {
      if (selectedYear !== "all") {
        if (!q.pyqYear || !q.pyqYear.includes(selectedYear)) {
          return false;
        }
      }

      if (selectedSubject !== "all" && q.subject !== selectedSubject) {
        return false;
      }

      if (selectedDifficulty !== "all" && q.difficulty !== selectedDifficulty) {
        return false;
      }

      if (searchQuery.trim()) {
        const qText = `${q.questionText} ${q.chapter} ${q.topic || ""} ${q.pyqYear || ""}`.toLowerCase();
        if (!qText.includes(searchQuery.toLowerCase().trim())) {
          return false;
        }
      }

      return true;
    });
  }, [examPyqQuestions, selectedYear, selectedSubject, selectedDifficulty, searchQuery]);

  // Helper to launch a PYQ Mock Test (either exact filtered list or topped-up 25Q / 50Q full paper)
  const launchPyqMockTest = (yearFilter: string, targetCount?: number) => {
    if (!onStartMockTestWithList) return;
    const examLabel = currentExam === "NEET" ? "NEET (UG)" : currentExam === "JEE_MAIN" ? "JEE Main" : "MHT-CET";
    const subjectLabel = selectedSubject === "all" ? "All Subjects" : selectedSubject;

    let baseList = examPyqQuestions.filter((q) => {
      if (yearFilter !== "all" && (!q.pyqYear || !q.pyqYear.includes(yearFilter))) return false;
      if (selectedSubject !== "all" && q.subject !== selectedSubject) return false;
      return true;
    });

    if (!targetCount) {
      const finalExact = baseList.length > 0 ? baseList : filteredPyqs;
      if (finalExact.length === 0) return;
      const yearTag = yearFilter === "all" ? "2019–2025 Combined" : yearFilter;
      onStartMockTestWithList(
        finalExact,
        `${examLabel} ${yearTag} PYQ Mock (${subjectLabel} · ${finalExact.length} Qs)`
      );
      return;
    }

    // Build exact size (25Q or 50Q) prioritizing matching year PYQs first, then other year PYQs, then exam-aligned questions
    let assembled = [...baseList];
    const seenSigs = new Set<string>(assembled.map((q) => normalizeQuestionSignature(q.questionText)));

    if (assembled.length < targetCount) {
      // Fill from other PYQs of same exam/subject first
      for (const q of examPyqQuestions) {
        if (assembled.length >= targetCount) break;
        if (selectedSubject !== "all" && q.subject !== selectedSubject) continue;
        const sig = normalizeQuestionSignature(q.questionText);
        if (!seenSigs.has(sig)) {
          seenSigs.add(sig);
          assembled.push(q);
        }
      }
    }

    if (assembled.length < targetCount) {
      const deficit = targetCount - assembled.length;
      const subjArg: SubjectType | "All" =
        selectedSubject === "all" ? "All" : (selectedSubject as SubjectType);
      const topUp = buildGuaranteedNonRepeatingMock(
        currentExam,
        subjArg,
        "All",
        deficit,
        questions,
        seenSigs
      );
      assembled = deduplicateQuestionsList([...assembled, ...topUp]);
    }

    const finalPaper = assembled.slice(0, targetCount);
    const yearTag = yearFilter === "all" ? "Master PYQ" : `${yearFilter} PYQ`;
    onStartMockTestWithList(
      finalPaper,
      `${examLabel} ${yearTag} Full Paper (${subjectLabel} · ${finalPaper.length} Qs)`
    );
  };

  const toggleSolution = (id: string) => {
    setExpandedSolutions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleInlineOptionClick = (qId: string, optIndex: number) => {
    setInlineSelectedAnswers((prev) => ({ ...prev, [qId]: optIndex }));
    setExpandedSolutions((prev) => ({ ...prev, [qId]: true }));
  };

  const handleResetInlineAnswer = (qId: string) => {
    setInlineSelectedAnswers((prev) => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
    setExpandedSolutions((prev) => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
  };

  const handlePrintPyqPaper = () => {
    const titlePrefix = currentExam === "NEET" ? "NEET (UG)" : currentExam === "JEE_MAIN" ? "JEE Main" : "MHT-CET";
    const yearLabel = selectedYear === "all" ? "All Years (2019-2025)" : selectedYear;
    printQuestionsBankReport(filteredPyqs, `${titlePrefix} PYQ Archive (${yearLabel})`, language);
  };

  const getSubjectOptions = () => {
    if (currentExam === "NEET") return ["All", "Physics", "Chemistry", "Biology"];
    if (currentExam === "JEE_MAIN") return ["All", "Physics", "Chemistry", "Mathematics"];
    return ["All", "Physics", "Chemistry", "Mathematics", "Biology"];
  };

  const examTitle = currentExam === "NEET" ? "NEET (UG)" : currentExam === "JEE_MAIN" ? "JEE Main" : "MHT-CET";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-in fade-in">
      {/* Top Banner */}
      <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {onBack && (
                <button
                  onClick={onBack}
                  className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ring-1 ring-white/20"
                  title="Back"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-300" />
                  <span>Back</span>
                </button>
              )}
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/30 text-blue-200 text-xs font-bold uppercase tracking-wider border border-blue-400/30 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                PYQ Archive &amp; Timed Mock Papers (2019 - 2025)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-400/30">
                {filteredPyqs.length} Matching PYQs
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {examTitle} Previous Year Question Papers
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
              Attempt previous years&apos; exam questions as real timed CBT Mock Tests with instant OMR evaluation, or solve interactively below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onStartMockTestWithList && filteredPyqs.length > 0 && (
              <button
                onClick={() => launchPyqMockTest(selectedYear)}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg flex items-center gap-2 transition-all cursor-pointer hover:scale-102"
              >
                <Timer className="w-4 h-4" />
                <span>Solve Filtered PYQs as Mock Test ({filteredPyqs.length} Qs)</span>
              </button>
            )}
            {filteredPyqs.length > 0 && (
              <>
                <button
                  onClick={() => onStartPracticeWithList(filteredPyqs)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Practice Mode</span>
                </button>
                <button
                  onClick={handlePrintPyqPaper}
                  className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-amber-300" />
                  <span>Print PYQ PDF</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Year-Wise Solvable Mock Papers Grid */}
      {onStartMockTestWithList && (
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                <Timer className="w-4 h-4 text-indigo-600" />
                <span>Solve Year-Wise Previous Papers as Timed Mock Tests ({examTitle})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Choose any exam year below to launch a timed CBT Mock Test with real marking scheme &amp; detailed PDF scorecard.
              </p>
            </div>
            <button
              onClick={() => launchPyqMockTest("all", 50)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>All-Years 50Q PYQ Mock</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PYQ_YEARS.map((yr) => {
              const yearQs = examPyqQuestions.filter((q) => {
                if (!q.pyqYear || !q.pyqYear.includes(yr)) return false;
                if (selectedSubject !== "all" && q.subject !== selectedSubject) return false;
                return true;
              });
              return (
                <div
                  key={yr}
                  className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-white transition-all flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-slate-900">
                      {examTitle} {yr} Paper
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-black">
                      {yearQs.length} PYQs
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {yearQs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => launchPyqMockTest(yr)}
                        className="flex-1 py-1.5 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black cursor-pointer"
                      >
                        Solve {yearQs.length} PYQs
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => launchPyqMockTest(yr, 25)}
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black cursor-pointer"
                    >
                      25Q Mock Paper
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter Controls Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Year Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-blue-600" /> Year:
            </span>
            <button
              onClick={() => setSelectedYear("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedYear === "all"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Years
            </button>
            {PYQ_YEARS.map((year) => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedYear === year
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {year}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search PYQ or topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Secondary Filters: Subject & Difficulty */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500">Subject:</span>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-800 text-xs focus:ring-2 focus:ring-blue-500"
            >
              {getSubjectOptions().map((sub) => (
                <option key={sub} value={sub === "All" ? "all" : sub}>
                  {sub === "All" ? "All Subjects" : sub}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500">Difficulty:</span>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-800 text-xs focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>
      </div>

      {/* Questions List (Interactive Attempt + Step Solutions) */}
      {filteredPyqs.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
          <HelpCircle className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No PYQs matched your selected filters</h3>
          <p className="text-xs text-slate-500">
            Try changing the year, subject, or difficulty filter above, or launch a 25Q PYQ Mock Paper above.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPyqs.map((q, index) => {
            const isBookmarked = bookmarkedIds.has(q.id);
            const isExpanded = Boolean(expandedSolutions[q.id]);
            const userSelected = inlineSelectedAnswers[q.id];
            const hasAttempted = userSelected !== undefined;

            return (
              <div
                key={q.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-blue-200 transition-all space-y-4"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-slate-900 text-white font-bold text-xs flex items-center justify-center font-mono-numbers">
                      {index + 1}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-xs font-bold border border-blue-200">
                      {q.pyqYear || "PYQ"}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                      {q.subject}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">• {q.chapter}</span>
                  </div>

                  <button
                    onClick={() => onToggleBookmark(q.id)}
                    className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                      isBookmarked
                        ? "bg-amber-50 border-amber-300 text-amber-600"
                        : "border-slate-200 text-slate-400 hover:text-slate-700"
                    }`}
                    title={isBookmarked ? "Remove bookmark" : "Bookmark question"}
                  >
                    <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-amber-500" : ""}`} />
                  </button>
                </div>

                {/* Question Text */}
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-900 leading-relaxed">{q.questionText}</p>
                </div>

                {/* Interactive Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIndex) => {
                    const isCorrect = optIndex === q.correctOption;
                    const isChosen = userSelected === optIndex;
                    const letter = String.fromCharCode(65 + optIndex);

                    let optionStyle =
                      "bg-slate-50 hover:bg-indigo-50/70 border-slate-200 hover:border-indigo-300 text-slate-800 cursor-pointer";
                    let badgeStyle = "bg-white border border-slate-300 text-slate-700";

                    if ((hasAttempted || isExpanded) && isCorrect) {
                      optionStyle = "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold";
                      badgeStyle = "bg-emerald-600 text-white";
                    } else if (hasAttempted && isChosen && !isCorrect) {
                      optionStyle = "bg-rose-50 border-rose-400 text-rose-950 font-bold";
                      badgeStyle = "bg-rose-600 text-white";
                    }

                    return (
                      <button
                        type="button"
                        key={optIndex}
                        onClick={() => handleInlineOptionClick(q.id, optIndex)}
                        className={`p-3 rounded-xl border text-xs font-medium transition-all text-left flex items-center justify-between gap-2 ${optionStyle}`}
                      >
                        <div className="flex items-start gap-2">
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 font-bold text-[11px] ${badgeStyle}`}
                          >
                            {letter}
                          </span>
                          <div>{opt}</div>
                        </div>
                        {(hasAttempted || isExpanded) && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {hasAttempted && isChosen && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Solution Toggle */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleSolution(q.id)}
                      className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      <span>{isExpanded ? "Hide Answer & Solution" : "View Answer & Step Solution"}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {hasAttempted && (
                      <button
                        type="button"
                        onClick={() => handleResetInlineAnswer(q.id)}
                        className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Try Again</span>
                      </button>
                    )}
                  </div>

                  {(hasAttempted || isExpanded) ? (
                    <span className={`text-[11px] font-black ${
                      userSelected === q.correctOption ? "text-emerald-600" : "text-slate-600"
                    }`}>
                      Correct Answer: Option {String.fromCharCode(65 + q.correctOption)}
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-slate-400">
                      Click any option above to check your answer
                    </span>
                  )}
                </div>

                {/* Expanded Solution Box */}
                {isExpanded && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2.5 animate-in fade-in">
                    <div className="flex items-center gap-1.5 font-bold text-indigo-900">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Detailed Step Solution:</span>
                    </div>

                    {q.formula && (
                      <div className="p-2 rounded-lg bg-indigo-50/80 border border-indigo-200 font-mono text-[11px] text-indigo-950">
                        <strong>Formula:</strong> {q.formula}
                      </div>
                    )}

                    <p className="text-slate-800 leading-relaxed">{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
