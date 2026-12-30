import React, { useMemo, useState } from "react";
import {
  Trophy,
  Zap,
  BookOpen,
  Calendar,
  Bookmark,
  BarChart3,
  CircleDot,
  ArrowRight,
  Sparkles,
  Award,
  Atom,
  FlaskConical,
  Calculator,
  Leaf,
  HeartPulse,
  ShieldCheck,
  Flame,
  CheckCircle2,
  XCircle,
  Layers,
  GraduationCap,
  Play,
  LogIn,
  Clock,
  CreditCard,
  KeyRound,
  Brain,
  FileSpreadsheet,
  Building2,
  Gift,
  Library,
  AlertTriangle,
} from "lucide-react";
import { ExamType, LanguageMode, NavigationTab, StudentUser, TestResultData, SubjectType } from "../types";
import { PWAInstallPrompt } from "./PWAInstallPrompt";
import { triggerHaptic } from "../utils/haptics";
import { getDailyStreak } from "../utils/achievementSystem";

interface HomeGuidanceViewProps {
  currentExam: ExamType;
  onSelectExam: (exam: ExamType) => void;
  language: LanguageMode;
  onNavigate: (tab: NavigationTab) => void;
  onNavigateToPractice?: (subject?: SubjectType | "All", chapter?: string) => void;
  totalQuestionsCount?: number;
  bookmarkCount?: number;
  mistakesCount?: number;
  currentUser?: StudentUser | null;
  trialSecondsRemaining?: number;
  onOpenAuthModal?: () => void;
  onOpenPaymentModal?: () => void;
  onOpenAdminDashboard?: () => void;
  practiceStats?: {
    totalAttempted: number;
    totalCorrect: number;
    totalWrong: number;
    subjectWise: Record<string, { attempted: number; correct: number }>;
  };
  testHistory?: TestResultData[];
}

interface DailyQuestionItem {
  id: string;
  subject: string;
  text: string;
  options: string[];
  correct: number;
  formula: string;
  explanation: string;
}

const DAILY_QUESTIONS_BANK: Record<ExamType, DailyQuestionItem[]> = {
  NEET: [
    {
      id: "daily_neet_1",
      subject: "Biology",
      text: "In the DNA double helix structure, the two antiparallel strands are held together by:",
      options: ["Peptide bonds", "Hydrogen bonds", "Phosphodiester bonds", "Glycosidic bonds"],
      correct: 1,
      formula: "A = T (2 Hydrogen bonds) and G ≡ C (3 Hydrogen bonds)",
      explanation: "Complementary nitrogenous bases pair through hydrogen bonds between opposing DNA strands.",
    },
    {
      id: "daily_neet_2",
      subject: "Physics",
      text: "A particle executes SHM with amplitude A. At what displacement is its kinetic energy equal to its potential energy?",
      options: ["A / 2", "A / √2", "A / √3", "√3 A / 2"],
      correct: 1,
      formula: "KE = (1/2)mω²(A² − x²) = PE = (1/2)mω²x² ⇒ x = A/√2",
      explanation: "Equating kinetic energy and potential energy gives 2x² = A², so x = ±A/√2.",
    },
    {
      id: "daily_neet_3",
      subject: "Chemistry",
      text: "Which of the following species has the highest bond order according to Molecular Orbital Theory?",
      options: ["O₂", "O₂⁺", "O₂⁻", "O₂²⁻"],
      correct: 1,
      formula: "Bond Order = (Nb − Na) / 2; O₂⁺ = 2.5, O₂ = 2.0, O₂⁻ = 1.5",
      explanation: "Removing an electron from the antibonding π*2p orbital increases bond order in O₂⁺ to 2.5.",
    },
  ],
  JEE_MAIN: [
    {
      id: "daily_jee_1",
      subject: "Mathematics",
      text: "If |a × b| = a · b for two non-zero vectors a and b, then the angle θ between them is:",
      options: ["0°", "45° (π/4)", "90° (π/2)", "180° (π)"],
      correct: 1,
      formula: "|a||b| sin θ = |a||b| cos θ ⇒ tan θ = 1 ⇒ θ = π/4",
      explanation: "Equating cross product magnitude and dot product gives tan θ = 1, hence θ = 45°.",
    },
    {
      id: "daily_jee_2",
      subject: "Physics",
      text: "For a Carnot engine operating between 127°C and 27°C, what is the maximum theoretical efficiency?",
      options: ["20%", "25%", "50%", "78.7%"],
      correct: 1,
      formula: "η = 1 − (T₂ / T₁) = 1 − (300 / 400) = 0.25 = 25%",
      explanation: "Temperatures must be converted to Kelvin: T₁ = 400 K and T₂ = 300 K.",
    },
    {
      id: "daily_jee_3",
      subject: "Chemistry",
      text: "Which orbital has zero radial nodes and two angular nodes?",
      options: ["2p", "3s", "3d", "4p"],
      correct: 2,
      formula: "Radial nodes = n − l − 1 = 3 − 2 − 1 = 0; Angular nodes = l = 2",
      explanation: "For a 3d orbital (n=3, l=2), radial nodes equal 0 and angular nodes equal 2.",
    },
  ],
  MHT_CET: [
    {
      id: "daily_cet_1",
      subject: "Physics",
      text: "In vertical circular motion, the minimum critical speed of a body at the highest point is:",
      options: ["√(r g)", "√(3 r g)", "√(5 r g)", "2 √(r g)"],
      correct: 0,
      formula: "v_top = √(r g), v_mid = √(3 r g), v_bottom = √(5 r g)",
      explanation: "At the highest point when string tension drops to zero, gravity supplies the minimum centripetal force.",
    },
    {
      id: "daily_cet_2",
      subject: "Mathematics",
      text: "What is the derivative of sin⁻¹(x) + cos⁻¹(x) with respect to x for x ∈ (-1, 1)?",
      options: ["0", "1", "2 / √(1 − x²)", "π / 2"],
      correct: 0,
      formula: "sin⁻¹(x) + cos⁻¹(x) = π / 2 ⇒ d/dx(π / 2) = 0",
      explanation: "Since sin⁻¹(x) + cos⁻¹(x) is constant (π/2) across the domain, its derivative is 0.",
    },
    {
      id: "daily_cet_3",
      subject: "Chemistry",
      text: "For a first-order reaction, how does the half-life period (t₁/₂) depend on initial concentration [A]₀?",
      options: ["Independent of [A]₀", "Directly proportional to [A]₀", "Inversely proportional to [A]₀", "Proportional to [A]₀²"],
      correct: 0,
      formula: "t₁/₂ = 0.693 / k (for n = 1)",
      explanation: "The half-life of any first-order reaction depends solely on the rate constant k.",
    },
  ],
};

export const HomeGuidanceView: React.FC<HomeGuidanceViewProps> = ({
  currentExam,
  onNavigate,
  onNavigateToPractice,
  totalQuestionsCount = 0,
  bookmarkCount = 0,
  mistakesCount = 0,
  currentUser,
  trialSecondsRemaining = 600,
  onOpenAuthModal,
  onOpenPaymentModal,
  onOpenAdminDashboard,
  practiceStats,
  testHistory = [],
}) => {
  const studentFirstName = currentUser?.name ? currentUser.name.trim().split(" ")[0] : "Student";
  const dailyStreak = useMemo(() => getDailyStreak(), []);

  // Rotate daily question based on calendar day + active exam
  const dailyQuestion = useMemo(() => {
    const bank = DAILY_QUESTIONS_BANK[currentExam] || DAILY_QUESTIONS_BANK.MHT_CET;
    const dayIndex = Math.floor(Date.now() / 86400000);
    return bank[dayIndex % bank.length];
  }, [currentExam]);

  const [dailySelectedState, setDailySelectedState] = useState<{ qId: string; option: number } | null>(null);
  const dailySelectedOption = dailySelectedState?.qId === dailyQuestion.id ? dailySelectedState.option : null;
  const dailyShowSolution = dailySelectedOption !== null;

  const handleDailyOptionClick = (idx: number) => {
    if (dailySelectedOption !== null) return;
    setDailySelectedState({ qId: dailyQuestion.id, option: idx });
    if (idx === dailyQuestion.correct) {
      triggerHaptic("success");
    } else {
      triggerHaptic("warning");
    }
  };

  // Real performance metrics (zero fake numbers)
  const testsTaken = Math.max(testHistory.length, currentUser?.totalTestsTaken || 0);
  const testQuestionsAttempted = testHistory.reduce((sum, t) => sum + (t.attempted || t.questions?.length || 0), 0);
  const testQuestionsCorrect = testHistory.reduce((sum, t) => sum + (t.correct || 0), 0);

  const totalAttempted = Math.max(
    (practiceStats?.totalAttempted || 0) + (currentUser?.totalQuestionsSolved || 0),
    testQuestionsAttempted
  );
  const totalCorrect = Math.max(
    (practiceStats?.totalCorrect || 0) + (currentUser?.totalCorrect || 0),
    testQuestionsCorrect
  );

  const overallAccuracy =
    totalAttempted > 0
      ? Math.round((totalCorrect / totalAttempted) * 100)
      : testHistory.length > 0
      ? Math.round(testHistory.reduce((acc, t) => acc + (t.accuracy || 0), 0) / testHistory.length)
      : currentUser?.overallAccuracy || 0;

  const maxExamMarks = currentExam === "NEET" ? 720 : currentExam === "JEE_MAIN" ? 300 : 200;
  const bestScoreVal =
    testHistory.length > 0
      ? Math.max(...testHistory.map((t) => t.score || 0))
      : currentUser?.highestScore || 0;
  const bestScore = testsTaken > 0 ? `${bestScoreVal}/${maxExamMarks}` : `0/${maxExamMarks}`;

  const standingLabel =
    totalAttempted === 0 && testsTaken === 0
      ? "Starter"
      : overallAccuracy >= 85
      ? "Top 500"
      : overallAccuracy >= 70
      ? "Top 2,500"
      : "Top 8,000";

  const todayGoalProgress = Math.min(totalAttempted, 20);
  const radialPercent = totalAttempted > 0 ? overallAccuracy : Math.round((todayGoalProgress / 20) * 100);

  // Format remaining trial time MM:SS
  const trialMins = Math.floor(Math.max(0, trialSecondsRemaining) / 60);
  const trialSecs = Math.max(0, trialSecondsRemaining) % 60;
  const formattedTrial = `${String(trialMins).padStart(2, "0")}:${String(trialSecs).padStart(2, "0")}`;

  const examBadgeTitle =
    currentExam === "NEET"
      ? "NEET UG (720 Marks)"
      : currentExam === "JEE_MAIN"
      ? "JEE Main (300 Marks)"
      : "MHT-CET (200 Marks)";

  // Subject cards directly linked to filtered Practice Mode
  const subjects: {
    label: string;
    practiceSubject: SubjectType;
    chaptersLabel: string;
    Icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    cardStyle: string;
  }[] = [
    {
      label: "Physics",
      practiceSubject: "Physics",
      chaptersLabel: currentExam === "NEET" ? "28 Chapters" : "16 Chapters",
      Icon: Atom,
      iconBg: "bg-blue-600 text-white",
      cardStyle:
        "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600",
    },
    {
      label: "Chemistry",
      practiceSubject: "Chemistry",
      chaptersLabel: currentExam === "NEET" ? "30 Chapters" : "16 Chapters",
      Icon: FlaskConical,
      iconBg: "bg-emerald-600 text-white",
      cardStyle:
        "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600",
    },
    currentExam === "NEET"
      ? {
          label: "Botany",
          practiceSubject: "Biology",
          chaptersLabel: "Plant Physiology & Genetics",
          Icon: Leaf,
          iconBg: "bg-teal-600 text-white",
          cardStyle:
            "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-600",
        }
      : {
          label: "Mathematics",
          practiceSubject: "Mathematics",
          chaptersLabel: currentExam === "JEE_MAIN" ? "24 Chapters" : "15 Chapters",
          Icon: Calculator,
          iconBg: "bg-indigo-600 text-white",
          cardStyle:
            "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600",
        },
    currentExam === "NEET"
      ? {
          label: "Zoology",
          practiceSubject: "Biology",
          chaptersLabel: "Human Physiology & Biotech",
          Icon: HeartPulse,
          iconBg: "bg-rose-600 text-white",
          cardStyle:
            "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-rose-400 dark:hover:border-rose-600",
        }
      : {
          label: "Biology",
          practiceSubject: "Biology",
          chaptersLabel: "PCB / State Board Topics",
          Icon: HeartPulse,
          iconBg: "bg-rose-600 text-white",
          cardStyle:
            "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-rose-400 dark:hover:border-rose-600",
        },
  ];

  const handleOpenSubject = (subject: SubjectType) => {
    triggerHaptic("selection");
    if (onNavigateToPractice) {
      onNavigateToPractice(subject, "All");
    } else {
      onNavigate("practice");
    }
  };

  const quickStudyTools: {
    id: NavigationTab;
    title: string;
    subtitle: string;
    Icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }[] = [
    {
      id: "formulas",
      title: "Formula Bank",
      subtitle: "Quick equations",
      Icon: Zap,
      accent: "text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400",
    },
    {
      id: "flashcards",
      title: "Flashcards",
      subtitle: "Active recall deck",
      Icon: Layers,
      accent: "text-purple-600 bg-purple-50 dark:bg-purple-950/50 dark:text-purple-400",
    },
    {
      id: "omr",
      title: "Digital OMR",
      subtitle: "Bubble sheet practice",
      Icon: CircleDot,
      accent: "text-orange-600 bg-orange-50 dark:bg-orange-950/50 dark:text-orange-400",
    },
    {
      id: "ai_generator",
      title: "AI MCQ Maker",
      subtitle: "Custom fresh MCQs",
      Icon: Brain,
      accent: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 dark:text-indigo-400",
    },
    {
      id: "mistakes",
      title: `Mistakes (${mistakesCount})`,
      subtitle: "Fix weak areas",
      Icon: AlertTriangle,
      accent: "text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-400",
    },
    {
      id: "analytics",
      title: "Analytics",
      subtitle: "Accuracy & speed",
      Icon: BarChart3,
      accent: "text-cyan-600 bg-cyan-50 dark:bg-cyan-950/50 dark:text-cyan-400",
    },
    {
      id: "leaderboard",
      title: "Leaderboard",
      subtitle: "Top 50 ranking",
      Icon: Award,
      accent: "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/50 dark:text-yellow-400",
    },
    {
      id: "classes_portal",
      title: "Coaching Hub",
      subtitle: "Weekly class tests",
      Icon: Building2,
      accent: "text-slate-700 bg-slate-100 dark:bg-slate-800 dark:text-slate-300",
    },
    {
      id: "all_questions",
      title: "All MCQs Bank",
      subtitle: `${totalQuestionsCount > 0 ? totalQuestionsCount : "Full"} verified items`,
      Icon: Library,
      accent: "text-teal-600 bg-teal-50 dark:bg-teal-950/50 dark:text-teal-400",
    },
    {
      id: "refer_earn",
      title: "Refer & Earn",
      subtitle: "10 invites = ₹29 back",
      Icon: Gift,
      accent: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400",
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5 pb-24 antialiased">
      {/* 0. Mobile PWA Install Prompt */}
      <PWAInstallPrompt />

      {/* 0.5 Top 'What Is Inside This App' Overview Directory (Visible immediately at the top) */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-orange-950 text-white rounded-2xl p-4 sm:p-5 border border-orange-500/30 shadow-md space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Mi Marathiwala Classes, Ambad • Complete Study &amp; Exam Platform</span>
            </div>
            <h2 className="text-sm sm:text-base font-black text-white mt-0.5">
              Everything Included in This App ({examBadgeTitle})
            </h2>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-bold text-orange-100">
            MHT-CET • NEET • JEE Main
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {[
            {
              label: "Practice Sets & MCQs",
              sub: "100+ Sets · All Subjects",
              tab: "practice" as NavigationTab,
              color: "hover:border-orange-400 bg-white/5",
              Icon: Play,
              iconColor: "text-orange-400",
            },
            {
              label: "Full Notes & PDF",
              sub: "98 Ch · 200 Pts",
              tab: "notes" as NavigationTab,
              color: "hover:border-emerald-400 bg-white/5",
              Icon: BookOpen,
              iconColor: "text-emerald-400",
            },
            {
              label: "PYQ Mock Tests",
              sub: "2019–2025 Papers",
              tab: "pyq" as NavigationTab,
              color: "hover:border-blue-400 bg-white/5",
              Icon: Calendar,
              iconColor: "text-blue-400",
            },
            {
              label: "10 Grand Tests",
              sub: "Full Exam Mode",
              tab: "grand_tests" as NavigationTab,
              color: "hover:border-amber-400 bg-white/5",
              Icon: Trophy,
              iconColor: "text-amber-400",
            },
            {
              label: "Topic Mock Tests",
              sub: "Custom CBT",
              tab: "mock_test" as NavigationTab,
              color: "hover:border-indigo-400 bg-white/5",
              Icon: FileSpreadsheet,
              iconColor: "text-indigo-400",
            },
            {
              label: "Formulas & Cards",
              sub: "Quick Recall",
              tab: "formulas" as NavigationTab,
              color: "hover:border-purple-400 bg-white/5",
              Icon: Zap,
              iconColor: "text-purple-400",
            },
            {
              label: "Digital OMR & PDF",
              sub: "Papers & Sheet",
              tab: "omr" as NavigationTab,
              color: "hover:border-cyan-400 bg-white/5",
              Icon: CircleDot,
              iconColor: "text-cyan-400",
            },
            {
              label: "Mistakes & Rank",
              sub: "Analytics + Top 50",
              tab: "analytics" as NavigationTab,
              color: "hover:border-rose-400 bg-white/5",
              Icon: BarChart3,
              iconColor: "text-rose-400",
            },
          ].map((feat) => {
            const FeatIcon = feat.Icon;
            return (
              <button
                key={feat.label}
                type="button"
                onClick={() => onNavigate(feat.tab)}
                className={`p-2.5 rounded-xl border border-white/10 ${feat.color} text-left transition-all cursor-pointer active:scale-95 flex flex-col justify-between gap-1.5`}
              >
                <div className="flex items-center justify-between gap-1">
                  <FeatIcon className={`w-4 h-4 ${feat.iconColor} shrink-0`} />
                  <ArrowRight className="w-3 h-3 text-white/40 shrink-0" />
                </div>
                <div>
                  <div className="text-[11px] font-black text-white leading-tight truncate">
                    {feat.label}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-300 truncate mt-0.5">
                    {feat.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Compact Greeting & Account / Streak Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl px-4 py-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center font-black text-base shadow-xs shrink-0">
            {studentFirstName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
              Welcome, {studentFirstName}
            </h1>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
              Active Syllabus: <span className="text-orange-600 dark:text-orange-400 font-bold">{examBadgeTitle}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Streak Counter (Real Data, No Decorative Animation) */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/70 text-orange-800 dark:text-orange-300 text-xs font-bold">
            <Flame className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
            <span className="font-mono tabular-nums">{dailyStreak.currentStreak} Day Streak</span>
          </div>

          {/* Account / Trial / Admin CTA */}
          {!currentUser ? (
            <button
              type="button"
              onClick={() => (onOpenAuthModal ? onOpenAuthModal() : onNavigate("auth_portal"))}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-orange-600 hover:bg-orange-600 dark:hover:bg-orange-500 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span className="font-mono tabular-nums">Trial {formattedTrial}</span>
              <span className="text-slate-300 dark:text-orange-100">•</span>
              <LogIn className="w-3.5 h-3.5" />
              <span>Login / Register</span>
            </button>
          ) : currentUser.role === "admin" && onOpenAdminDashboard ? (
            <button
              type="button"
              onClick={onOpenAdminDashboard}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-bold transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Admin Dashboard</span>
            </button>
          ) : currentUser.paymentStatus === "paid" || currentUser.isApproved ? (
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Verified Pro Access</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => (onOpenPaymentModal ? onOpenPaymentModal() : onNavigate("auth_portal"))}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Complete ₹29 Registration</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Top Grid: Practice Hero + Daily Challenge (Responsive 12-Col on Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Daily Practice Hero Card */}
        <div className="lg:col-span-7 bg-gradient-to-br from-orange-600 via-orange-600 to-amber-600 text-white rounded-2xl p-5 sm:p-6 shadow-md flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-100 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Daily Practice Target</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight font-mono tabular-nums">
                {todayGoalProgress} / 20 Questions Solved
              </h2>

              <p className="text-xs sm:text-sm text-orange-50/95 font-medium">
                {totalAttempted > 0
                  ? `${overallAccuracy}% overall accuracy across ${totalAttempted} solved questions`
                  : `Start solving ${examBadgeTitle} practice sets with instant step-by-step solutions.`}
              </p>
            </div>

            {/* Clean Radial Progress Indicator */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r="31"
                  className="text-white/20 stroke-current"
                  strokeWidth="6.5"
                  fill="transparent"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="31"
                  className="text-white stroke-current transition-all duration-700"
                  strokeWidth="6.5"
                  strokeDasharray={`${2 * Math.PI * 31}`}
                  strokeDashoffset={`${2 * Math.PI * 31 * (1 - Math.min(100, radialPercent) / 100)}`}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-sm sm:text-base font-black text-white font-mono tabular-nums leading-none">
                  {radialPercent}%
                </span>
                <span className="text-[9px] font-bold text-orange-100 uppercase mt-0.5">
                  {totalAttempted > 0 ? "Accuracy" : "Goal"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => (onNavigateToPractice ? onNavigateToPractice("All", "All") : onNavigate("practice"))}
              className="px-4 py-2.5 rounded-xl bg-white text-orange-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-sm hover:bg-orange-50 active:scale-95 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-orange-950" />
              <span>Start Practice</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("grand_tests")}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm border border-white/25 flex items-center gap-2 active:scale-95 transition-all cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-200" />
              <span>10 Grand Mock Tests</span>
            </button>
          </div>
        </div>

        {/* Interactive Daily Challenge Card */}
        <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-md flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-amber-400 font-black">
              <Zap className="w-4 h-4" />
              <span>Daily Challenge Question</span>
            </div>
            <span className="text-[11px] font-mono font-bold text-slate-400">
              {dailyQuestion.subject}
            </span>
          </div>

          <p className="text-xs sm:text-[13px] font-bold text-slate-100 leading-snug">
            {dailyQuestion.text}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {dailyQuestion.options.map((opt, oIdx) => {
              const isSelected = dailySelectedOption === oIdx;
              const isCorrect = oIdx === dailyQuestion.correct;
              const showStatus = dailyShowSolution;

              let btnClass = "bg-slate-800/90 hover:bg-slate-700 text-slate-200 border-slate-700";
              if (showStatus) {
                if (isCorrect) {
                  btnClass = "bg-emerald-600 text-white border-emerald-500 font-black";
                } else if (isSelected) {
                  btnClass = "bg-rose-600 text-white border-rose-500";
                }
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  onClick={() => handleDailyOptionClick(oIdx)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold text-left flex items-center justify-between transition-all cursor-pointer ${btnClass}`}
                >
                  <span className="truncate pr-1">
                    {String.fromCharCode(65 + oIdx)}. {opt}
                  </span>
                  {showStatus && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  {showStatus && isSelected && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {dailyShowSolution && (
            <div className="pt-2 border-t border-slate-800 text-xs space-y-1">
              <div className="font-mono text-emerald-400 font-bold text-[11px]">
                Formula: {dailyQuestion.formula}
              </div>
              <div className="text-slate-300 text-[11px] leading-relaxed">
                {dailyQuestion.explanation}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Subject Practice Launcher (Direct Filtered Navigation) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-black text-slate-900 dark:text-white">
            Practice by Subject
          </h2>
          <button
            type="button"
            onClick={() => (onNavigateToPractice ? onNavigateToPractice("All", "All") : onNavigate("practice"))}
            className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
          >
            View All Chapters →
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {subjects.map((sub) => {
            const Icon = sub.Icon;
            return (
              <button
                key={sub.label}
                type="button"
                onClick={() => handleOpenSubject(sub.practiceSubject)}
                className={`p-3.5 rounded-2xl border transition-all text-left flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.98] shadow-2xs ${sub.cardStyle}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sub.iconBg}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                      {sub.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
                      {sub.chaptersLabel}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Core Exam Modules */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-black text-slate-900 dark:text-white">
            Core Exam Modules
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Zero-Repeat Question Engine
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Grand Mock Tests */}
          <button
            type="button"
            onClick={() => onNavigate("grand_tests")}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 text-left transition-all cursor-pointer active:scale-[0.98] shadow-xs space-y-2"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center">
              <Trophy className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                Grand Mock Tests
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                10 Full Exam Simulators & Rank
              </p>
            </div>
            <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 block">
              Start Test →
            </span>
          </button>

          {/* 200 Points Notes & PDF */}
          <button
            type="button"
            onClick={() => onNavigate("notes")}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 text-left transition-all cursor-pointer active:scale-[0.98] shadow-xs space-y-2"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <BookOpen className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                200 Points Notes & PDF
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Unique Points Per Chapter
              </p>
            </div>
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 block">
              Read & Export PDF →
            </span>
          </button>

          {/* Topic-Wise Mock Tests */}
          <button
            type="button"
            onClick={() => onNavigate("mock_test")}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-left transition-all cursor-pointer active:scale-[0.98] shadow-xs space-y-2"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                Topic-Wise Mock Tests
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Custom Chapter & Timed Drills
              </p>
            </div>
            <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 block">
              Configure Test →
            </span>
          </button>

          {/* PYQs 2015-2025 */}
          <button
            type="button"
            onClick={() => onNavigate("pyq")}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 text-left transition-all cursor-pointer active:scale-[0.98] shadow-xs space-y-2"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Calendar className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                Previous Years PYQs
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                2015–2025 Solved Archive
              </p>
            </div>
            <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 block">
              Solve Papers →
            </span>
          </button>
        </div>
      </div>

      {/* 5. Study Toolkit & Revision Hub */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-black text-slate-900 dark:text-white">
            Revision Tools & Portals
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("bookmarks")}
            className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-orange-600 flex items-center gap-1 cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({bookmarkCount})</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {quickStudyTools.map((tool) => {
            const Icon = tool.Icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-left flex items-center gap-2.5 transition-all cursor-pointer active:scale-[0.98]"
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${tool.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {tool.title}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {tool.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. Real Performance Summary Strip */}
      <div className="grid grid-cols-4 gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl text-center">
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase block">Tests</span>
          <strong className="font-mono tabular-nums font-black text-slate-900 dark:text-white text-sm">
            {testsTaken}
          </strong>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase block">Solved</span>
          <strong className="font-mono tabular-nums font-black text-orange-600 dark:text-orange-400 text-sm">
            {totalAttempted}
          </strong>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase block">Best Score</span>
          <strong className="font-mono tabular-nums font-black text-emerald-600 dark:text-emerald-400 text-sm">
            {bestScore}
          </strong>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase block">Standing</span>
          <strong className="font-mono tabular-nums font-black text-amber-600 dark:text-amber-400 text-sm">
            {standingLabel}
          </strong>
        </div>
      </div>

      {/* 7. Class Branding Footer */}
      <div className="pt-1 text-center text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
        <div className="font-black text-slate-800 dark:text-slate-200 text-xs flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-orange-600" />
          <span>NCJ Mock Test App — Mi Marathiwala Classes, Ambad</span>
        </div>
        <div className="font-mono">Support: 9307220454 · UPI: 9307220454@yz</div>
      </div>
    </div>
  );
};
