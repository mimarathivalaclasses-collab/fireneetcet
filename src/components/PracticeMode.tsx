import React, { useState, useMemo, useEffect } from "react";
import {
  CheckCircle2,
  XCircle,
  Bookmark,
  BookmarkCheck,
  HelpCircle,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  BookOpen,
  Filter,
  Search,
  Check,
  Send,
  Loader2,
  Lightbulb,
  Award,
  ArrowLeft,
  Zap,
  Layers,
  X,
  Play,
  Pause,
  Timer,
  Flame,
  BellRing,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Question, ExamType, SubjectType, DifficultyLevel, LanguageMode } from "../types";
import { CHAPTERS_DATA, getSubjectsForExam, getMarkingScheme } from "../data/chaptersData";
import { generateProceduralQuestions } from "../utils/proceduralQuestionGenerator";
import { deduplicateQuestionsList } from "../utils/proceduralQuestionEngine";
import {
  getPracticeSetsCatalog,
  buildQuestionsForPracticeSet,
  PracticeSetPack,
} from "../data/practiceSetsCatalog";
import { recordDailyActivity } from "../utils/achievementSystem";
import { speakExplanation, stopExplanation } from "../utils/audioSpeechHelper";
import { triggerHaptic } from "../utils/haptics";

interface PracticeModeProps {
  questions: Question[];
  currentExam: ExamType;
  language: LanguageMode;
  initialSubject?: SubjectType | "All";
  initialChapter?: string;
  bookmarkedIds: Set<string>;
  onToggleBookmark: (question: Question, note?: string) => void;
  onRecordAnswer?: (questionId: string, isCorrect: boolean) => void;
  onRecordAttempt?: (subject: string, isCorrect: boolean) => void;
  onRecordMistake?: (question: Question, selectedOption: number) => void;
  onOpenAiGenerator: () => void;
  onBack?: () => void;
  customPracticeQuestions?: Question[] | null;
  onClearCustomPractice?: () => void;
}

export const PracticeMode: React.FC<PracticeModeProps> = ({
  questions,
  currentExam,
  language,
  initialSubject = "All",
  initialChapter = "All",
  bookmarkedIds,
  onToggleBookmark,
  onRecordAnswer,
  onRecordAttempt,
  onRecordMistake,
  onOpenAiGenerator,
  onBack,
  customPracticeQuestions,
  onClearCustomPractice,
}) => {
  // Filter States
  const [selectedSubject, setSelectedSubject] = useState<SubjectType | "All">(initialSubject);
  const [selectedChapter, setSelectedChapter] = useState<string>(initialChapter);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | "All">("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [onlyBookmarks, setOnlyBookmarks] = useState<boolean>(false);
  const [onlyUnattempted, setOnlyUnattempted] = useState<boolean>(false);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);

  useEffect(() => {
    setSelectedSubject(initialSubject || "All");
    setSelectedChapter(initialChapter || "All");
    setActivePracticeSetPack(null);
    setCurrentIndex(0);
  }, [initialSubject, initialChapter, currentExam]);

  // Active question index in filtered list
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // User interactions for current question
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showExplanations, setShowExplanations] = useState<Record<string, boolean>>({});

  // AI Doubt Dialog State
  const [isAiDoubtOpen, setIsAiDoubtOpen] = useState<boolean>(false);
  const [doubtQuery, setDoubtQuery] = useState<string>("");
  const [aiDoubtResponse, setAiDoubtResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Bookmark note dialog state
  const [bookmarkNote, setBookmarkNote] = useState<string>("");
  const [showNoteModal, setShowNoteModal] = useState<boolean>(false);

  // Auto Question Set Generator Modal State (12,50,000+ Procedural Questions)
  const [showAutoSetModal, setShowAutoSetModal] = useState<boolean>(false);
  const [autoSubj, setAutoSubj] = useState<SubjectType>("Physics");
  const [autoCount, setAutoCount] = useState<number>(25);
  const [autoDiff, setAutoDiff] = useState<DifficultyLevel>("Medium");
  const [extraGeneratedQuestions, setExtraGeneratedQuestions] = useState<Question[]>([]);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);

  // Curated 100+ Practice Sets Library State
  const [showSetsLibrary, setShowSetsLibrary] = useState<boolean>(
    !customPracticeQuestions && initialChapter === "All"
  );
  const [setCategoryFilter, setSetCategoryFilter] = useState<
    "All" | PracticeSetPack["category"]
  >("All");
  const [showAllSetsGrid, setShowAllSetsGrid] = useState<boolean>(false);
  const [activePracticeSetPack, setActivePracticeSetPack] = useState<{
    pack: PracticeSetPack;
    questions: Question[];
  } | null>(null);

  // Stop audio on question change
  useEffect(() => {
    stopExplanation();
    setIsAudioPlaying(false);
  }, [currentIndex]);

  const handleToggleAudio = (q: Question) => {
    if (isAudioPlaying) {
      stopExplanation();
      setIsAudioPlaying(false);
    } else {
      const textToSpeak = `Explanation: ${q.explanation}`;

      speakExplanation(textToSpeak, {
        lang: "en-IN",
        onStart: () => setIsAudioPlaying(true),
        onEnd: () => setIsAudioPlaying(false),
        onError: () => setIsAudioPlaying(false),
      });
    }
  };

  const handleGenerateAutoSet = () => {
    const newQs = generateProceduralQuestions(currentExam, autoSubj, autoCount, autoDiff);
    setExtraGeneratedQuestions((prev) => [...newQs, ...prev]);
    setActivePracticeSetPack(null);
    setSelectedSubject(autoSubj);
    setSelectedChapter("All");
    setSelectedDifficulty("All");
    setCurrentIndex(0);
    setShowAutoSetModal(false);
  };

  const practiceSetsCatalog = useMemo(() => getPracticeSetsCatalog(currentExam), [currentExam]);

  const filteredPracticeSets = useMemo(() => {
    return practiceSetsCatalog.filter((pack) => {
      if (selectedSubject !== "All" && pack.subject !== "All" && pack.subject !== selectedSubject) {
        return false;
      }
      if (setCategoryFilter !== "All" && pack.category !== setCategoryFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !pack.title.toLowerCase().includes(q) &&
          !pack.chapter.toLowerCase().includes(q) &&
          !pack.subject.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [practiceSetsCatalog, selectedSubject, setCategoryFilter, searchQuery]);

  const handleLaunchPracticeSet = (pack: PracticeSetPack) => {
    triggerHaptic("selection");
    const builtQuestions = buildQuestionsForPracticeSet(pack, currentExam, allPracticeQuestions);
    setActivePracticeSetPack({ pack, questions: builtQuestions });
    setCurrentIndex(0);
    setShowSetsLibrary(false);
    setAiDoubtResponse(null);
    setIsAiDoubtOpen(false);
  };

  // Available subjects for current exam
  const availableSubjects = useMemo(() => getSubjectsForExam(currentExam), [currentExam]);

  // Available chapters for the selected subject and exam
  const availableChapters = useMemo(() => {
    return CHAPTERS_DATA.filter((ch) => {
      const matchExam = ch.exams.includes(currentExam);
      const matchSubject = selectedSubject === "All" || ch.subject === selectedSubject;
      return matchExam && matchSubject;
    });
  }, [currentExam, selectedSubject]);

  // Filtered Questions (combining base questions + procedural extra generated, OR custom selected subset)
  const allPracticeQuestions = useMemo(() => {
    return [...extraGeneratedQuestions, ...questions];
  }, [extraGeneratedQuestions, questions]);

  const recentAttemptedSet = useMemo(() => {
    try {
      const raw = localStorage.getItem("mcq_recently_attempted_qids_v1");
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set<string>(arr);
      }
    } catch {}
    return new Set<string>();
  }, [selectedAnswers]);

  const filteredQuestions = useMemo(() => {
    if (activePracticeSetPack && activePracticeSetPack.questions.length > 0) {
      return deduplicateQuestionsList(activePracticeSetPack.questions);
    }

    if (customPracticeQuestions && customPracticeQuestions.length > 0) {
      let baseCustom = customPracticeQuestions;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        baseCustom = baseCustom.filter(
          (q) =>
            q.questionText.toLowerCase().includes(query) ||
            q.chapter.toLowerCase().includes(query) ||
            (q.topic?.toLowerCase().includes(query) || false)
        );
      }
      return deduplicateQuestionsList(baseCustom);
    }

    const filterPass = (allowCrossExamChapterMatch: boolean) =>
      allPracticeQuestions.filter((q) => {
        if (!allowCrossExamChapterMatch && q.exam !== currentExam) return false;
        if (allowCrossExamChapterMatch && currentExam === "NEET" && q.subject === "Mathematics") {
          return false;
        }

        // Subject match
        if (selectedSubject !== "All" && q.subject !== selectedSubject) return false;

        // Chapter match
        if (selectedChapter !== "All" && q.chapter.toLowerCase() !== selectedChapter.toLowerCase()) {
          return false;
        }

        // Difficulty match
        if (selectedDifficulty !== "All" && q.difficulty !== selectedDifficulty) return false;

        // Bookmarks only
        if (onlyBookmarks && !bookmarkedIds.has(q.id)) return false;

        // Unattempted only (checks active session answers AND past attempts for zero repetition)
        if (onlyUnattempted && (selectedAnswers[q.id] !== undefined || recentAttemptedSet.has(q.id))) {
          return false;
        }

        // Search query
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchEn = q.questionText.toLowerCase().includes(query);
          const matchChap = q.chapter.toLowerCase().includes(query);
          const matchTopic = q.topic?.toLowerCase().includes(query) || false;
          if (!matchEn && !matchChap && !matchTopic) return false;
        }

        return true;
      });

    let rawMatches = filterPass(false);
    // If specific chapter/subject filter returns few matches for currentExam, include shared syllabus MCQs
    if (rawMatches.length < 5 && !onlyBookmarks && (selectedChapter !== "All" || selectedSubject !== "All")) {
      const expanded = filterPass(true);
      if (expanded.length > rawMatches.length) {
        rawMatches = expanded;
      }
    }

    const deduplicated = deduplicateQuestionsList(rawMatches);

    // If student requested shuffling, apply randomized order
    if (shuffleSeed > 0) {
      const copy = [...deduplicated];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    return deduplicated;
  }, [
    activePracticeSetPack,
    customPracticeQuestions,
    allPracticeQuestions,
    currentExam,
    selectedSubject,
    selectedChapter,
    selectedDifficulty,
    onlyBookmarks,
    onlyUnattempted,
    selectedAnswers,
    bookmarkedIds,
    searchQuery,
    shuffleSeed,
    recentAttemptedSet,
  ]);

  // Reset index if out of bounds
  const currentQuestion = filteredQuestions[currentIndex] || filteredQuestions[0];

  // Pomodoro 25-Minute Study Timer State
  const [isPomodoroActive, setIsPomodoroActive] = useState<boolean>(false);
  const [pomodoroSeconds, setPomodoroSeconds] = useState<number>(25 * 60);
  const [isPomodoroRunning, setIsPomodoroRunning] = useState<boolean>(false);
  const [pomodoroMode, setPomodoroMode] = useState<"study" | "break">("study");
  const [pomodoroNotice, setPomodoroNotice] = useState<string | null>(null);

  useEffect(() => {
    let timer: any = null;
    if (isPomodoroActive && isPomodoroRunning && pomodoroSeconds > 0) {
      timer = setInterval(() => {
        setPomodoroSeconds((prev) => prev - 1);
      }, 1000);
    } else if (pomodoroSeconds === 0 && isPomodoroRunning) {
      if (pomodoroMode === "study") {
        setPomodoroNotice("25-minute practice session complete! Take a 5-minute break.");
        setPomodoroMode("break");
        setPomodoroSeconds(5 * 60);
      } else {
        setPomodoroNotice("Break complete! Start a new 25-minute study session.");
        setPomodoroMode("study");
        setPomodoroSeconds(25 * 60);
      }
      setIsPomodoroRunning(false);
    }
    return () => clearInterval(timer);
  }, [isPomodoroActive, isPomodoroRunning, pomodoroSeconds, pomodoroMode]);

  const togglePomodoroRunning = () => {
    setIsPomodoroRunning(!isPomodoroRunning);
  };

  const resetPomodoro = () => {
    setIsPomodoroRunning(false);
    setPomodoroSeconds(pomodoroMode === "study" ? 25 * 60 : 5 * 60);
  };

  const handleOptionSelect = (optionIndex: number) => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    if (selectedAnswers[qId] !== undefined) return; // already answered

    const isCorrect = optionIndex === currentQuestion.correctOption;
    if (isCorrect) {
      triggerHaptic("success");
    } else {
      triggerHaptic("warning");
    }
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIndex }));
    setShowExplanations((prev) => ({ ...prev, [qId]: true }));
    
    // Record daily activity streak
    recordDailyActivity();

    try {
      const recRaw = localStorage.getItem("mcq_recently_attempted_qids_v1");
      const recList: string[] = recRaw ? JSON.parse(recRaw) : [];
      if (!recList.includes(qId)) {
        recList.unshift(qId);
        if (recList.length > 500) recList.pop();
        localStorage.setItem("mcq_recently_attempted_qids_v1", JSON.stringify(recList));
      }
    } catch {}

    if (onRecordAnswer) onRecordAnswer(qId, isCorrect);
    if (onRecordAttempt) onRecordAttempt(currentQuestion.subject, isCorrect);
    if (!isCorrect && onRecordMistake) onRecordMistake(currentQuestion, optionIndex);
  };

  const handleResetCurrent = () => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    setSelectedAnswers((prev) => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
    setShowExplanations((prev) => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
  };

  const handleNext = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setAiDoubtResponse(null);
      setIsAiDoubtOpen(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setAiDoubtResponse(null);
      setIsAiDoubtOpen(false);
    }
  };

  const handleAskAiDoubt = async () => {
    if (!currentQuestion) return;
    setIsAiLoading(true);
    setAiDoubtResponse(null);

    try {
      const response = await fetch("/api/gemini/explain-doubt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: currentQuestion.questionText,
          options: currentQuestion.options,
          correctOption: currentQuestion.correctOption,
          userSelectedOption: selectedAnswers[currentQuestion.id],
          studentQuery: doubtQuery || "Please explain this concept in simple terms and provide a shortcut trick to remember it.",
          language: language,
        }),
      });

      const data = await response.json();
      if (data.success && data.explanation) {
        setAiDoubtResponse(data.explanation);
      } else {
        setAiDoubtResponse("Sorry, there was an error solving the doubt. Please try again.");
      }
    } catch (err) {
      setAiDoubtResponse("Could not connect to the server. Please check your internet.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const isBookmarked = currentQuestion ? bookmarkedIds.has(currentQuestion.id) : false;
  const userAnswer = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;
  const isAnswered = userAnswer !== undefined;
  const isCorrect = isAnswered && userAnswer === currentQuestion.correctOption;
  const showExplanation = currentQuestion ? showExplanations[currentQuestion.id] : false;

  const marking = currentQuestion ? getMarkingScheme(currentExam, currentQuestion.subject) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {activePracticeSetPack && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs font-bold">
          <div className="flex items-center gap-2 flex-wrap">
            <Layers className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Active Practice Set: <strong>{activePracticeSetPack.pack.title}</strong> ({filteredQuestions.length} Questions)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSetsLibrary(true)}
              className="px-3 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-bold cursor-pointer"
            >
              Browse All {practiceSetsCatalog.length} Sets
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePracticeSetPack(null);
                setCurrentIndex(0);
              }}
              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
            >
              Exit Set
            </button>
          </div>
        </div>
      )}
      {customPracticeQuestions && customPracticeQuestions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs font-bold">
          <span>
            Practicing Selected Custom Set ({customPracticeQuestions.length} Questions)
          </span>
          {onClearCustomPractice && (
            <button
              type="button"
              onClick={() => {
                onClearCustomPractice();
                setCurrentIndex(0);
              }}
              className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-black cursor-pointer"
            >
              Switch to All Questions
            </button>
          )}
        </div>
      )}
      {pomodoroNotice && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
          <span>{pomodoroNotice}</span>
          <button
            type="button"
            onClick={() => setPomodoroNotice(null)}
            className="text-emerald-700 hover:text-emerald-950 font-black cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}
      {/* Top Filter Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
        {/* Subject Selection Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {onBack && (
              <button
                onClick={onBack}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1.5 mr-2 transition-all cursor-pointer border border-slate-300"
                title="Back"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-indigo-600" />
                <span>← Back</span>
              </button>
            )}
            <span className="text-xs font-bold text-slate-500 mr-1">Subject:</span>
            <button
              id="filter-subj-all"
              onClick={() => {
                setActivePracticeSetPack(null);
                setSelectedSubject("All");
                setSelectedChapter("All");
                setCurrentIndex(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedSubject === "All"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All Subjects
            </button>
            {availableSubjects.map((sub) => (
              <button
                key={sub}
                id={`filter-subj-${sub.toLowerCase()}`}
                onClick={() => {
                  setActivePracticeSetPack(null);
                  setSelectedSubject(sub);
                  setSelectedChapter("All");
                  setCurrentIndex(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedSubject === sub
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          {/* Action Buttons: Practice Sets Library, Pomodoro Timer, Auto Question Set Generator & AI Generator */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-toggle-practice-sets"
              type="button"
              onClick={() => setShowSetsLibrary((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black transition-all shadow-xs cursor-pointer ${
                showSetsLibrary
                  ? "bg-orange-600 text-white ring-2 ring-orange-300"
                  : "bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200"
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Practice Sets ({practiceSetsCatalog.length})</span>
            </button>

            {/* Pomodoro Timer Toggle */}
            <button
              id="btn-pomodoro-toggle"
              onClick={() => setIsPomodoroActive(!isPomodoroActive)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all shadow-xs cursor-pointer ${
                isPomodoroActive
                  ? "bg-gradient-to-r from-rose-600 to-orange-600 text-white ring-2 ring-rose-400"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
              }`}
              title="25-minute practice Pomodoro timer"
            >
              <Timer className={`w-4 h-4 ${isPomodoroActive ? "text-amber-300 animate-spin" : "text-slate-500"}`} />
              <span>⏱️ Pomodoro ({Math.floor(pomodoroSeconds / 60)}:{String(pomodoroSeconds % 60).padStart(2, "0")})</span>
            </button>

            <button
              id="btn-auto-question-set"
              onClick={() => setShowAutoSetModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-black transition-all shadow-xs cursor-pointer ring-1 ring-emerald-400"
              title="Create Custom Unlimited Practice Sets"
            >
              <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
              <span>⚡ Custom Set Builder</span>
            </button>

            {/* Quick AI Generator Shortcut */}
            <button
              id="btn-quick-ai-gen"
              onClick={onOpenAiGenerator}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 hover:bg-purple-100 text-xs font-bold transition-all shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-purple-600 fill-purple-200" />
              <span className="hidden sm:inline">AI Practice Sets</span>
            </button>
          </div>
        </div>

        {/* Pomodoro Interactive Banner when active */}
        {isPomodoroActive && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-3 border border-purple-800/60 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-600/30 flex items-center justify-center border border-purple-400/40">
                <Timer className="w-5 h-5 text-amber-300 animate-pulse" />
              </div>
              <div>
                <div className="text-xs font-black text-white flex items-center gap-2">
                  <span>{pomodoroMode === "study" ? "🎯 25-minute Focused Practice Session" : "☕ 5-minute Short Break"}</span>
                  <span className="px-2 py-0.2 rounded-full text-[9px] font-black uppercase bg-purple-500/30 text-purple-200 border border-purple-400/30">
                    {isPomodoroRunning ? "Running" : "Paused"}
                  </span>
                </div>
                <div className="text-[11px] text-purple-200">
                  {pomodoroMode === "study"
                    ? "Solve questions with full focus for 25 minutes to improve accuracy."
                    : "Rest your eyes and drink some water."}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-xl font-black font-mono-numbers px-3 py-1 rounded-xl bg-black/40 text-amber-300 border border-white/10">
                {Math.floor(pomodoroSeconds / 60)}:{String(pomodoroSeconds % 60).padStart(2, "0")}
              </div>
              <button
                onClick={togglePomodoroRunning}
                className={`px-3 py-1.5 rounded-xl font-black text-xs transition-colors cursor-pointer flex items-center gap-1 ${
                  isPomodoroRunning ? "bg-amber-500 text-slate-950" : "bg-emerald-600 text-white"
                }`}
              >
                {isPomodoroRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPomodoroRunning ? "Pause" : "Start"}</span>
              </button>
              <button
                onClick={resetPomodoro}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 font-bold text-xs transition-colors cursor-pointer"
                title="Reset"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Secondary Filters: Chapter, Difficulty, Search, Bookmarks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-xs">
          {/* Chapter Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Chapter:
            </label>
            <select
              id="filter-chapter"
              value={selectedChapter}
              onChange={(e) => {
                setActivePracticeSetPack(null);
                setSelectedChapter(e.target.value);
                setCurrentIndex(0);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Chapters</option>
              {availableChapters.map((ch) => (
                <option key={ch.name} value={ch.name}>
                  {ch.name}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Difficulty:
            </label>
            <select
              id="filter-difficulty"
              value={selectedDifficulty}
              onChange={(e) => {
                setSelectedDifficulty(e.target.value as any);
                setCurrentIndex(0);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium (Exam-level)</option>
              <option value="Hard">Hard (Advanced)</option>
            </select>
          </div>

          {/* Search Box */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Search:
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="search-questions-input"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentIndex(0);
                }}
                placeholder="Search chapter, subject, keyword..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Quick Filter Actions: Unattempted, Shuffle, Bookmarks */}
          <div className="flex items-end gap-1.5 flex-wrap">
            <button
              id="filter-unattempted-only"
              type="button"
              onClick={() => {
                setOnlyUnattempted(!onlyUnattempted);
                setCurrentIndex(0);
              }}
              className={`py-2 px-2.5 rounded-lg border font-bold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer ${
                onlyUnattempted
                  ? "bg-emerald-600 text-white border-emerald-700 shadow-xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
              title="Show unattempted questions only"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Unattempted</span>
            </button>

            <button
              id="btn-shuffle-questions"
              type="button"
              onClick={() => {
                setShuffleSeed((prev) => prev + 1);
                setCurrentIndex(0);
              }}
              className="py-2 px-2.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer shadow-xs"
              title="Shuffle question order"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Shuffle</span>
            </button>

            <button
              id="filter-bookmarks-only"
              type="button"
              onClick={() => {
                setOnlyBookmarks(!onlyBookmarks);
                setCurrentIndex(0);
              }}
              className={`py-2 px-2.5 rounded-lg border font-semibold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer ${
                onlyBookmarks
                  ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved ({bookmarkedIds.size})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ready-Made Practice Sets Library (90–105 Structured Sets Across All Subjects) */}
      {showSetsLibrary && (
        <div className="bg-white rounded-2xl border border-orange-200 shadow-sm p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-orange-600" />
                <span>
                  {filteredPracticeSets.length} Ready-Made Practice Sets ({currentExam.replace("_", "-")})
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pick any Subject Mega Set, Speed Booster, PYQ Sprint, or Chapter Drill to launch 25–50 non-repeating MCQs.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(["All", "Subject Mega Set", "Chapter Drill", "Speed Booster", "PYQ Sprint"] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSetCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      setCategoryFilter === cat
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => setShowSetsLibrary(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
              >
                Hide
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
            {(showAllSetsGrid ? filteredPracticeSets : filteredPracticeSets.slice(0, 12)).map(
              (pack) => (
                <div
                  key={pack.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-orange-300 transition-all flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-orange-100 text-orange-800">
                        {pack.subject === "All" ? "Mixed" : pack.subject} · {pack.category}
                      </span>
                      <span className="text-[10px] font-bold text-slate-600 font-mono">
                        {pack.badge}
                      </span>
                    </div>
                    <h3 className="text-xs font-black text-slate-900 leading-snug">
                      {pack.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                      {pack.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLaunchPracticeSet(pack)}
                    className="w-full py-2 rounded-lg bg-slate-900 hover:bg-orange-600 text-white text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Solve Practice Set ({pack.questionCount} Qs)</span>
                  </button>
                </div>
              )
            )}
          </div>

          {filteredPracticeSets.length > 12 && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowAllSetsGrid((prev) => !prev)}
                className="px-4 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-800 text-xs font-black cursor-pointer"
              >
                {showAllSetsGrid
                  ? "Show Fewer Sets"
                  : `Show All ${filteredPracticeSets.length} Practice Sets ↓`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Content Area */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            No questions found for the selected criteria
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            You can use the AI Question Generator to create unlimited new questions for this chapter or subject!
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                const sub = selectedSubject === "All" ? availableSubjects[0] || "Physics" : selectedSubject;
                const fallbackPack: PracticeSetPack = {
                  id: `instant_${sub}_${selectedChapter}`,
                  title: `${selectedChapter === "All" ? sub : selectedChapter} — Instant 25Q Practice Set`,
                  subtitle: `25 guaranteed unique ${sub} questions for ${currentExam}`,
                  subject: sub,
                  chapter: selectedChapter,
                  questionCount: 25,
                  difficulty: selectedDifficulty === "All" ? "Mixed" : selectedDifficulty,
                  category: selectedChapter === "All" ? "Subject Mega Set" : "Chapter Drill",
                  badge: "25 Qs",
                };
                handleLaunchPracticeSet(fallbackPack);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Start 25Q Practice Set</span>
            </button>
            <button
              onClick={() => {
                setActivePracticeSetPack(null);
                setSelectedSubject("All");
                setSelectedChapter("All");
                setSelectedDifficulty("All");
                setSearchQuery("");
                setOnlyBookmarks(false);
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs hover:bg-slate-200 cursor-pointer"
            >
              Clear Filters
            </button>
            <button
              onClick={onOpenAiGenerator}
              className="px-4 py-2 rounded-xl bg-purple-600 text-white font-semibold text-xs hover:bg-purple-700 shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Generator</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Main Panel (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              {/* Question Header Status */}
              <div className="bg-slate-50/90 border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    Question {currentIndex + 1} / {filteredQuestions.length}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {currentQuestion.subject}
                  </span>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                      currentQuestion.difficulty === "Easy"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : currentQuestion.difficulty === "Hard"
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    {currentQuestion.difficulty}
                  </span>
                  {currentQuestion.pyqYear && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
                      <Award className="w-3 h-3 text-indigo-500" />
                      <span>{currentQuestion.pyqYear}</span>
                    </span>
                  )}
                  {currentQuestion.isAiGenerated && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>AI Generated</span>
                    </span>
                  )}
                </div>

                {/* Right actions: Bookmark & Reset */}
                <div className="flex items-center gap-2">
                  <button
                    id="btn-bookmark-question"
                    onClick={() => {
                      triggerHaptic("selection");
                      onToggleBookmark(currentQuestion);
                    }}
                    className={`p-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                      isBookmarked
                        ? "bg-amber-50 text-amber-700 border-amber-300"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                    title={isBookmarked ? "Remove Bookmark" : "Add Bookmark"}
                  >
                    {isBookmarked ? (
                      <BookmarkCheck className="w-4 h-4 text-amber-600 fill-amber-600" />
                    ) : (
                      <Bookmark className="w-4 h-4 text-slate-400" />
                    )}
                    <span className="hidden sm:inline">
                      {isBookmarked ? "Saved" : "Save"}
                    </span>
                  </button>

                  {isAnswered && (
                    <button
                      id="btn-reset-question"
                      onClick={handleResetCurrent}
                      className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium flex items-center gap-1"
                      title="Try Again"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Reset</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Question Statement */}
              <div className="p-5 sm:p-7 space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-400">
                    Chapter: <span className="text-slate-700 font-semibold">{currentQuestion.chapter}</span>
                    {currentQuestion.topic && (
                      <span className="ml-2 text-slate-500">• {currentQuestion.topic}</span>
                    )}
                  </div>

                  {/* Primary Language Question Text */}
                  {(language === "en" || language === "bilingual") && (
                    <div className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
                      {currentQuestion.questionText}
                    </div>
                  )}

                  {/* Marathi Translation if bilingual or mr */}

                </div>

                {/* Options List */}
                <div className="space-y-3 pt-2">
                  {currentQuestion.options.map((optText, optIndex) => {
                    const optLetter = String.fromCharCode(65 + optIndex);
                    const isSelected = userAnswer === optIndex;
                    const isOptionCorrect = optIndex === currentQuestion.correctOption;

                    let optionStyle =
                      "bg-white border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 text-slate-800";
                    let badgeStyle = "bg-slate-100 text-slate-700 border-slate-200";

                    if (isAnswered) {
                      if (isOptionCorrect) {
                        optionStyle =
                          "bg-emerald-50 border-emerald-400 text-emerald-950 font-medium shadow-xs ring-1 ring-emerald-400";
                        badgeStyle = "bg-emerald-600 text-white border-emerald-600";
                      } else if (isSelected) {
                        optionStyle =
                          "bg-rose-50 border-rose-400 text-rose-950 font-medium ring-1 ring-rose-400";
                        badgeStyle = "bg-rose-600 text-white border-rose-600";
                      } else {
                        optionStyle = "bg-slate-50/60 border-slate-200 text-slate-400 opacity-60";
                        badgeStyle = "bg-slate-100 text-slate-400 border-slate-200";
                      }
                    }

                    const optMrText = currentQuestion.optionsMr?.[optIndex];

                    return (
                      <button
                        key={optIndex}
                        id={`option-btn-${optIndex}`}
                        disabled={isAnswered}
                        onClick={() => handleOptionSelect(optIndex)}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start justify-between gap-3 ${optionStyle}`}
                      >
                        <div className="flex items-start gap-3 flex-1">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 border ${badgeStyle}`}
                          >
                            {optLetter}
                          </span>
                          <div className="space-y-1">
                            <div className="text-sm font-medium leading-snug">{optText}</div>

                          </div>
                        </div>

                        {/* Result Icon on Answered */}
                        {isAnswered && (
                          <div className="shrink-0 pt-0.5">
                            {isOptionCorrect ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            ) : isSelected ? (
                              <XCircle className="w-5 h-5 text-rose-600" />
                            ) : null}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Feedback Notice */}
                {isAnswered && (
                  <div
                    className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                      isCorrect
                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                        : "bg-rose-50 border-rose-200 text-rose-900"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                      <div>
                        <div className="text-sm font-bold">
                          {isCorrect ? "Congratulations! Correct Answer (+4)" : "Incorrect Answer! (-1 / 0)"}
                        </div>
                        <div className="text-xs opacity-80">
                          Correct option is {String.fromCharCode(65 + currentQuestion.correctOption)}.
                        </div>
                      </div>
                    </div>

                    {/* Ask AI Doubt Button */}
                    <button
                      id="btn-ask-ai-doubt"
                      onClick={() => setIsAiDoubtOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-white shadow-xs border border-purple-200 text-purple-700 hover:bg-purple-50 text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                      <span>Ask AI Doubt</span>
                    </button>
                  </div>
                )}

                {/* Step-by-Step Detailed Solution */}
                {showExplanation && (
                  <div className="mt-4 p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                        <Lightbulb className="w-4 h-4 text-amber-500" />
                        <span>Detailed Solution & Formula</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {/* Audio Explanation Button */}
                        <button
                          type="button"
                          onClick={() => handleToggleAudio(currentQuestion)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                            isAudioPlaying
                              ? "bg-rose-600 text-white"
                              : "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200"
                          }`}
                        >
                          {isAudioPlaying ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5" />
                              <span>Stop Audio</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
                              <span>🔊 Listen to Explanation</span>
                            </>
                          )}
                        </button>

                        {marking && (
                          <span className="hidden sm:inline text-[11px] font-semibold text-slate-500">
                            Marking: {marking.description}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Formula Callout */}
                    {currentQuestion.formula && (
                      <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-blue-900 font-mono text-xs">
                        <span className="font-bold block text-blue-800 mb-0.5">Important Formula:</span>
                        {currentQuestion.formula}
                      </div>
                    )}

                    {/* English Explanation */}
                    {(language === "en" || language === "bilingual") && (
                      <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        <strong className="text-slate-900 block mb-1">Step-by-step Explanation:</strong>
                        {currentQuestion.explanation}
                      </div>
                    )}

                    {/* Marathi Explanation */}

                  </div>
                )}
              </div>

              {/* Navigation Footer */}
              <div className="bg-slate-50 border-t border-slate-200 px-5 py-3.5 flex items-center justify-between gap-3">
                <button
                  id="btn-prev-question"
                  disabled={currentIndex === 0}
                  onClick={handlePrev}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="text-xs text-slate-500 font-medium">
                  {currentIndex + 1} of {filteredQuestions.length}
                </div>

                <button
                  id="btn-next-question"
                  disabled={currentIndex === filteredQuestions.length - 1}
                  onClick={handleNext}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold text-xs hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 shadow-xs transition-colors"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* AI Doubt Resolution Box (When Open) */}
            {isAiDoubtOpen && (
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50/50 rounded-2xl border-2 border-purple-200 p-5 space-y-4 shadow-sm animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center shadow-xs">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-purple-950">
                        AI Doubt Solver Assistant
                      </h4>
                      <p className="text-[11px] text-purple-700">
                        Ask any doubt, shortcut trick, or detailed explanation about this question
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsAiDoubtOpen(false)}
                    className="text-purple-400 hover:text-purple-700 text-xs font-bold"
                  >
                    Close ✕
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    id="ai-doubt-input"
                    type="text"
                    value={doubtQuery}
                    onChange={(e) => setDoubtQuery(e.target.value)}
                    placeholder="e.g. How was this formula applied? Or share a quick shortcut..."
                    className="flex-1 bg-white border border-purple-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !isAiLoading) handleAskAiDoubt();
                    }}
                  />
                  <button
                    id="btn-submit-ai-doubt"
                    disabled={isAiLoading}
                    onClick={handleAskAiDoubt}
                    className="px-4 py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs hover:bg-purple-700 disabled:opacity-50 flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
                  >
                    {isAiLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>Ask</span>
                  </button>
                </div>

                {/* AI Response Box */}
                {aiDoubtResponse && (
                  <div className="bg-white rounded-xl p-4 border border-purple-200 text-xs sm:text-sm text-slate-800 space-y-2 leading-relaxed">
                    <div className="text-xs font-bold text-purple-800 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Step-by-Step Mentor Answer:</span>
                    </div>
                    <div className="whitespace-pre-wrap">{aiDoubtResponse}</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Question Palette (1 col) */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Question Palette
                </h4>
                <span className="text-[11px] font-semibold text-slate-500">
                  {Object.keys(selectedAnswers).length}/{filteredQuestions.length} Completed
                </span>
              </div>

              {/* Grid of question buttons */}
              <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 max-h-72 overflow-y-auto pr-1">
                {filteredQuestions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const ans = selectedAnswers[q.id];
                  const hasAnswered = ans !== undefined;
                  const isAnsCorrect = hasAnswered && ans === q.correctOption;
                  const isMarked = bookmarkedIds.has(q.id);

                  let btnBg = "bg-slate-100 text-slate-700 hover:bg-slate-200";
                  if (hasAnswered) {
                    btnBg = isAnsCorrect
                      ? "bg-emerald-600 text-white font-bold"
                      : "bg-rose-600 text-white font-bold";
                  }

                  return (
                    <button
                      key={q.id}
                      id={`jump-q-${idx}`}
                      onClick={() => {
                        setCurrentIndex(idx);
                        setIsAiDoubtOpen(false);
                      }}
                      className={`relative w-9 h-9 rounded-lg text-xs font-semibold flex items-center justify-center transition-all ${btnBg} ${
                        isCurrent ? "ring-2 ring-blue-600 ring-offset-2" : ""
                      }`}
                    >
                      {idx + 1}
                      {isMarked && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full ring-2 ring-white"></span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-emerald-600 shrink-0"></span>
                  <span>Correct</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-rose-600 shrink-0"></span>
                  <span>Incorrect</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-slate-100 border border-slate-300 shrink-0"></span>
                  <span>Unattempted</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-400 shrink-0"></span>
                  <span>Bookmark</span>
                </div>
              </div>
            </div>

            {/* Quick Tips Card */}
            <div className="bg-gradient-to-br from-blue-50 to-slate-50 rounded-2xl border border-blue-200/80 p-4 space-y-2 text-xs">
              <div className="font-bold text-blue-950 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-blue-600" />
                <span>Smart Practice Tip</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Time management is crucial in NEET and JEE. Do not spend more than 1 to 1.5 minutes on each question.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Auto Question Set Generator Modal (12.5 Lakhs Engine) */}
      {showAutoSetModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300">
                  <Zap className="w-6 h-6 fill-amber-300" />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">
                    Auto Question Set Generator (12.5L+ MCQs)
                  </h3>
                  <p className="text-xs text-emerald-200">
                    Unlimited practice sets based on the latest {currentExam} pattern
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAutoSetModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Subject Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Select Subject:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {availableSubjects.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setAutoSubj(sub)}
                      className={`p-3 rounded-xl border text-xs font-bold text-left transition-all cursor-pointer ${
                        autoSubj === sub
                          ? "bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/20"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {sub === "Physics"
                        ? "⚛️ Physics"
                        : sub === "Chemistry"
                        ? "🧪 Chemistry"
                        : sub === "Mathematics"
                        ? "📐 Mathematics"
                        : "🧬 Biology"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Number of Questions */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Number of Questions:
                </label>
                <div className="grid grid-cols-4 gap-2 font-mono-numbers">
                  {[10, 25, 50, 100].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setAutoCount(cnt)}
                      className={`py-2 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                        autoCount === cnt
                          ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {cnt} MCQs
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty Level */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Difficulty Level:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Easy", "Medium", "Hard"] as DifficultyLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setAutoDiff(lvl)}
                      className={`py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        autoDiff === lvl
                          ? "bg-blue-50 border-blue-500 text-blue-900 ring-2 ring-blue-500/20"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {lvl === "Easy" ? "Easy" : lvl === "Medium" ? "Medium" : "Hard"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Info box */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  These questions are generated by an algorithm and include detailed English explanations and required formulas for every question.
                </p>
              </div>

              {/* Action Submit */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAutoSetModal(false)}
                  className="flex-1 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleGenerateAutoSet}
                  className="flex-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-black shadow-lg shadow-emerald-700/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Practice ({autoCount} Questions)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
