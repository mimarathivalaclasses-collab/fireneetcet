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
} from "lucide-react";
import { Question, ExamType, LanguageMode } from "../types";
import { deduplicateQuestionsList } from "../utils/proceduralQuestionEngine";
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

export const PyqView: React.FC<PyqViewProps> = ({
  questions,
  currentExam,
  language,
  onStartPracticeWithList,
  bookmarkedIds,
  onToggleBookmark,
  onBack,
}) => {
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  // Filter only PYQ questions with strict deduplication
  const pyqQuestions = useMemo(() => {
    const raw = questions.filter((q) => Boolean(q.pyqYear));
    return deduplicateQuestionsList(raw);
  }, [questions]);

  // Filter based on UI selections
  const filteredPyqs = useMemo(() => {
    return pyqQuestions.filter((q) => {
      const matchesExam = q.exam === currentExam || (currentExam === "MHT_CET" && q.exam === "MHT_CET");
      if (!matchesExam) return false;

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
  }, [pyqQuestions, currentExam, selectedYear, selectedSubject, selectedDifficulty, searchQuery]);

  const toggleSolution = (id: string) => {
    setExpandedSolutions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handlePrintPyqPaper = () => {
    const titlePrefix = currentExam === "NEET" ? "NEET (UG)" : currentExam === "JEE_MAIN" ? "JEE Main" : "MHT-CET";
    const yearLabel = selectedYear === "all" ? "All Years (2019-2024)" : selectedYear;
    printQuestionsBankReport(filteredPyqs, `${titlePrefix} PYQ Archive (${yearLabel})`, language);
  };

  const getSubjectOptions = () => {
    if (currentExam === "NEET") return ["All", "Physics", "Chemistry", "Biology"];
    if (currentExam === "JEE_MAIN") return ["All", "Physics", "Chemistry", "Mathematics"];
    return ["All", "Physics", "Chemistry", "Mathematics", "Biology"];
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-in fade-in">
      {/* Top Banner */}
      <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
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
                PYQ Archive (2019 - 2024)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-400/30">
                {filteredPyqs.length} Questions Available
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {currentExam === "NEET" ? "NEET (UG)" : currentExam === "JEE_MAIN" ? "JEE Main" : "MHT-CET"} Previous Year Papers
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
              Official exam questions from 2019 to 2024 complete with formulas and step-by-step explanations.
            </p>
          </div>

          {filteredPyqs.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={handlePrintPyqPaper}
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-amber-300" />
                <span>Print PYQ PDF</span>
              </button>
              <button
                onClick={() => onStartPracticeWithList(filteredPyqs)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md flex items-center gap-2 transition-all cursor-pointer hover:scale-102"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Practice Filtered PYQs</span>
              </button>
            </div>
          )}
        </div>
      </div>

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
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedYear === "all"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Years
            </button>
            {["2024", "2023", "2022", "2021", "2020", "2019"].map((year) => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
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

      {/* Questions List */}
      {filteredPyqs.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No PYQs matched your selected filters</h3>
          <p className="text-xs text-slate-500 mt-1">Try changing the year, subject, or difficulty filter above.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPyqs.map((q, index) => {
            const isBookmarked = bookmarkedIds.has(q.id);
            const isExpanded = Boolean(expandedSolutions[q.id]);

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

                {/* Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIndex) => {
                    const isCorrect = optIndex === q.correctOption;
                    const letter = String.fromCharCode(65 + optIndex);

                    return (
                      <div
                        key={optIndex}
                        className={`p-3 rounded-xl border text-xs font-medium transition-all ${
                          isExpanded && isCorrect
                            ? "bg-emerald-50 border-emerald-300 text-emerald-950 font-bold"
                            : "bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 font-bold text-[11px] ${
                              isExpanded && isCorrect
                                ? "bg-emerald-600 text-white"
                                : "bg-white border border-slate-300 text-slate-700"
                            }`}
                          >
                            {letter}
                          </span>
                          <div>{opt}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Solution Toggle */}
                <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                  <button
                    onClick={() => toggleSolution(q.id)}
                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    <span>{isExpanded ? "Hide Answer & Solution" : "View Answer & Step Solution"}</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  <span className="text-[11px] font-medium text-slate-400">
                    Correct Answer: Option {String.fromCharCode(65 + q.correctOption)}
                  </span>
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
