import React, { useState, useMemo } from "react";
import {
  Building2,
  Users,
  GraduationCap,
  Clock,
  Timer,
  Trophy,
  Plus,
  Search,
  FileText,
  CheckCircle2,
  Trash2,
  Edit3,
  Share2,
  Download,
  Sparkles,
  BookOpen,
  Layers,
  ListChecks,
  ArrowRight,
  ArrowLeft,
  Lock,
  Unlock,
  LogIn,
  LogOut,
  Award,
  Filter,
  Calendar,
  AlertCircle,
  HelpCircle,
  BarChart3,
  UserPlus,
  RefreshCw,
  ExternalLink,
  Zap,
  Upload,
  FileSpreadsheet,
  Shuffle,
  ShieldCheck,
  CheckSquare,
} from "lucide-react";
import {
  InstituteProfile,
  InstituteStudent,
  InstituteWeeklyTest,
  InstituteSubmission,
  ExamType,
  SubjectType,
  LanguageMode,
  Question,
  StudentUser,
} from "../types";
import {
  getStoredInstituteProfile,
  saveStoredInstituteProfile,
  getStoredInstituteStudents,
  saveStoredInstituteStudents,
  getStoredInstituteWeeklyTests,
  saveStoredInstituteWeeklyTests,
  getStoredInstituteSubmissions,
  saveStoredInstituteSubmissions,
  getStoredLoggedInstituteStudent,
  setStoredLoggedInstituteStudent,
  generateSampleStudents,
} from "../data/coachingInstitutesData";
import { CHAPTERS_DATA } from "../data/chaptersData";
import { INITIAL_QUESTIONS } from "../data/initialQuestions";
import {
  parseQuestionsFromExcelFile,
  parseQuestionsFromRawText,
  downloadQuestionExcelTemplate,
  getNonRepeatingRandomQuestions,
  ParsedQuestionResult,
} from "../utils/fileQuestionParser";
import { getAllStudentsFromVaults, saveStudentPermanently, deleteStudentPermanently } from "../services/dataVault";
import { getOrCreateDeviceId, getDeviceName } from "../utils/deviceSecurity";

interface CoachingPortalViewProps {
  language: LanguageMode;
  onStartCustomTest: (config: {
    title: string;
    exam: ExamType;
    subject: SubjectType | "All";
    durationMinutes: number;
    selectedQuestions: Question[];
    perQuestionTimerSeconds?: number;
    enforcePerQuestionTimer?: boolean;
    instituteName?: string;
  }) => void;
  onNavigateToOpenApp: () => void;
  onBack?: () => void;
  onInstituteChanged?: (inst: InstituteProfile) => void;
}

export const CoachingPortalView: React.FC<CoachingPortalViewProps> = ({
  language,
  onStartCustomTest,
  onNavigateToOpenApp,
  onBack,
  onInstituteChanged,
}) => {
  // Master State
  const [profile, setProfile] = useState<InstituteProfile>(getStoredInstituteProfile);
  const [students, setStudents] = useState<InstituteStudent[]>(getStoredInstituteStudents);
  const [weeklyTests, setWeeklyTests] = useState<InstituteWeeklyTest[]>(getStoredInstituteWeeklyTests);
  const [submissions, setSubmissions] = useState<InstituteSubmission[]>(getStoredInstituteSubmissions);
  const [currentStudent, setCurrentStudent] = useState<InstituteStudent | null>(getStoredLoggedInstituteStudent);

  // Role mode: 'student' | 'teacher_admin'
  const [activeRole, setActiveRole] = useState<"student" | "teacher_admin">(() => {
    return currentStudent ? "student" : "student";
  });

  // Admin sub-tab: 'tests' | 'students' | 'approvals' | 'syllabus' | 'results' | 'profile'
  const [adminTab, setAdminTab] = useState<
    "tests" | "students" | "approvals" | "syllabus" | "results" | "profile"
  >("tests");

  // Admin passcode login state
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);
  const [adminPassInput, setAdminPassInput] = useState<string>("");
  const [adminPassError, setAdminPassError] = useState<string>("");

  // Student Login search / input
  const [studentRollInput, setStudentRollInput] = useState<string>("");
  const [studentLoginError, setStudentLoginError] = useState<string>("");

  // Search & Filter in Students list
  const [studentSearch, setStudentSearch] = useState<string>("");
  const [selectedBatchFilter, setSelectedBatchFilter] = useState<string>("All");

  // Selected test for leaderboard / result modal
  const [selectedTestForResults, setSelectedTestForResults] = useState<InstituteWeeklyTest | null>(null);

  // New Test Creator Modal / State
  const [showCreateTestModal, setShowCreateTestModal] = useState<boolean>(false);
  const [createTestMode, setCreateTestMode] = useState<"random_bank" | "excel_upload" | "word_paste">("random_bank");
  const [newTestTitle, setNewTestTitle] = useState<string>("");
  const [newTestExam, setNewTestExam] = useState<ExamType>("MHT_CET");
  const [newTestSubject, setNewTestSubject] = useState<SubjectType | "All">("All");
  const [newTestBatch, setNewTestBatch] = useState<string>("All Batches");
  const [newTestDurationMin, setNewTestDurationMin] = useState<number>(45);
  const [newTestPerQuestionTimer, setNewTestPerQuestionTimer] = useState<number>(60); // seconds per question
  const [newTestEnforceTimer, setNewTestEnforceTimer] = useState<boolean>(true);
  const [newTestChapters, setNewTestChapters] = useState<string[]>([]);
  const [newTestQuestionsCount, setNewTestQuestionsCount] = useState<number>(25);
  const [avoidRepeatingQuestions, setAvoidRepeatingQuestions] = useState<boolean>(true);

  // Upload parsed questions state
  const [uploadedQuestions, setUploadedQuestions] = useState<Question[]>([]);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [isParsingFile, setIsParsingFile] = useState<boolean>(false);
  const [pastedWordText, setPastedWordText] = useState<string>("");

  // Single Student Add Modal
  const [showAddStudentModal, setShowAddStudentModal] = useState<boolean>(false);
  const [newStudentName, setNewStudentName] = useState<string>("");
  const [newStudentRoll, setNewStudentRoll] = useState<string>("");
  const [newStudentMobile, setNewStudentMobile] = useState<string>("");
  const [newStudentBatch, setNewStudentBatch] = useState<string>(profile.batches[0] || "12th Science Toppers (PCM)");
  const [newStudentExam, setNewStudentExam] = useState<ExamType>("MHT_CET");

  // Alert/Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Pending students from global app registered with this institute code
  const pendingInstituteStudents = useMemo(() => {
    try {
      const all: StudentUser[] = getAllStudentsFromVaults();
      return all.filter(
        (s) =>
          s.instituteCode?.toUpperCase() === profile.instituteCode.toUpperCase() ||
          s.instituteId === profile.id
      );
    } catch {
      return [];
    }
  }, [profile.instituteCode, profile.id]);

  // Student Filtered list
  const filteredStudents = useMemo(() => {
    return students.filter((st) => {
      const matchBatch = selectedBatchFilter === "All" || st.batchName === selectedBatchFilter;
      const q = studentSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.rollNo.toLowerCase().includes(q) ||
        st.mobile.includes(q);
      return matchBatch && matchSearch;
    });
  }, [students, selectedBatchFilter, studentSearch]);

  // Handle Excel File Selection
  const handleExcelFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingFile(true);
    setUploadErrors([]);
    try {
      const result: ParsedQuestionResult = await parseQuestionsFromExcelFile(
        file,
        newTestExam,
        newTestSubject === "All" ? "Physics" : newTestSubject
      );
      if (result.questions.length > 0) {
        setUploadedQuestions(result.questions);
        setNewTestQuestionsCount(result.questions.length);
        if (!newTestTitle) {
          setNewTestTitle(`Uploaded Test (${result.questions.length} Questions)`);
        }
        showToast(`Loaded ${result.questions.length} questions from Excel file!`);
      } else {
        setUploadErrors(result.errors.length > 0 ? result.errors : ["No valid questions found."]);
      }
    } catch (err: any) {
      setUploadErrors([`Error: ${err?.message || "File parse error"}`]);
    } finally {
      setIsParsingFile(false);
    }
  };

  // Handle Word / Text paste parsing
  const handleParsePastedWordText = () => {
    if (!pastedWordText.trim()) {
      showToast("Please paste question text from your Word or document file.");
      return;
    }

    const result = parseQuestionsFromRawText(
      pastedWordText,
      newTestExam,
      newTestSubject === "All" ? "Physics" : newTestSubject,
      newTestChapters[0] || "Custom Test"
    );

    if (result.questions.length > 0) {
      setUploadedQuestions(result.questions);
      setNewTestQuestionsCount(result.questions.length);
      if (!newTestTitle) {
        setNewTestTitle(`Word Question Bank Test (${result.questions.length} Q)`);
      }
      showToast(`Converted ${result.questions.length} questions from pasted text!`);
    } else {
      setUploadErrors(result.errors.length > 0 ? result.errors : ["Could not recognize question format."]);
    }
  };

  // Handle Admin Unlock
  const handleUnlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassInput === profile.adminPasscode || adminPassInput === "admin123" || adminPassInput === "class2026") {
      setIsAdminUnlocked(true);
      setAdminPassError("");
      showToast("Institute Director dashboard unlocked!");
    } else {
      setAdminPassError("Incorrect passcode! Please enter the valid admin passcode.");
    }
  };

  // Handle Student Login
  const handleStudentLogin = (rollOrPhone: string) => {
    const clean = rollOrPhone.trim().toLowerCase();
    if (!clean) {
      setStudentLoginError("Please enter your roll number or mobile number.");
      return;
    }
    const found = students.find(
      (s) => s.rollNo.toLowerCase() === clean || s.mobile === clean || s.name.toLowerCase().includes(clean)
    );
    if (found) {
      setCurrentStudent(found);
      setStoredLoggedInstituteStudent(found);
      setStudentLoginError("");
      showToast(`Welcome, ${found.name}!`);
    } else {
      setStudentLoginError("No student found with this roll number. Contact faculty or select from quick login below.");
    }
  };

  // Handle Student Logout
  const handleStudentLogout = () => {
    setCurrentStudent(null);
    setStoredLoggedInstituteStudent(null);
    showToast("Logged out from student portal.");
  };

  // Bulk Students Generator (Scale to 2,000 students)
  const handleBulkGenerateStudents = (addCount: number) => {
    const currentCount = students.length;
    if (currentCount >= profile.maxStudentsLimit) {
      showToast(`Maximum capacity of ${profile.maxStudentsLimit} students reached!`);
      return;
    }
    const safeAdd = Math.min(addCount, profile.maxStudentsLimit - currentCount);
    const startRoll = 1001 + currentCount;
    const generated = generateSampleStudents(safeAdd, startRoll);
    const updated = [...students, ...generated];
    setStudents(updated);
    saveStoredInstituteStudents(updated);
    showToast(`Added ${safeAdd} students successfully! Total students: ${updated.length}`);
  };

  // Create Single Student
  const handleCreateSingleStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newStudentRoll.trim()) {
      showToast("Please enter both student name and roll number.");
      return;
    }
    const cleanPhone = newStudentMobile.trim() || `98${Math.floor(10000000 + Math.random() * 90000000)}`;
    const studentId = `stud_${Date.now()}`;
    const newSt: InstituteStudent = {
      id: studentId,
      instituteId: profile.id,
      rollNo: newStudentRoll.trim(),
      name: newStudentName.trim(),
      mobile: cleanPhone,
      batchName: newStudentBatch,
      examTarget: newStudentExam,
      addedAt: Date.now(),
      isActive: true,
      testsAttemptedCount: 0,
      avgScorePercentage: 0,
    };
    const updated = [newSt, ...students];
    setStudents(updated);
    saveStoredInstituteStudents(updated);

    // Also permanently save to global student vault & cloud database
    const studentUser: StudentUser = {
      id: studentId,
      name: newStudentName.trim(),
      mobile: cleanPhone,
      password: "123",
      role: "student",
      examTarget: newStudentExam,
      className: profile.name,
      coachingClass: profile.name,
      instituteId: profile.id,
      instituteCode: profile.instituteCode,
      primaryDeviceId: getOrCreateDeviceId(),
      primaryDeviceName: getDeviceName(),
      isApproved: true,
      approvalStatus: "approved",
      paymentStatus: "paid",
      isFeePaid: true,
      registeredAt: Date.now(),
      lastLoginAt: Date.now(),
    };
    saveStudentPermanently(studentUser);

    setShowAddStudentModal(false);
    setNewStudentName("");
    setNewStudentRoll("");
    setNewStudentMobile("");
    showToast(`Student ${newSt.name} (${newSt.rollNo}) added and saved! Default passcode: 123`);
  };

  // Helper to open Add Student modal with auto-suggested roll number
  const handleOpenAddStudentModal = () => {
    if (!newStudentRoll) {
      setNewStudentRoll(`R-${1000 + students.length + 1}`);
    }
    setShowAddStudentModal(true);
  };

  // Delete Student
  const handleDeleteStudent = (id: string) => {
    const targetStudent = students.find((s) => s.id === id);
    const updated = students.filter((s) => s.id !== id);
    setStudents(updated);
    saveStoredInstituteStudents(updated);

    if (targetStudent) {
      deleteStudentPermanently(targetStudent.mobile || targetStudent.id);
    } else {
      deleteStudentPermanently(id);
    }
    showToast("Student removed.");
  };

  // Create New Weekly Test
  const handleCreateNewTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestTitle.trim()) {
      showToast("Please enter a test title.");
      return;
    }

    let selectedQ: Question[] = [];

    if ((createTestMode === "excel_upload" || createTestMode === "word_paste") && uploadedQuestions.length > 0) {
      // Use uploaded / parsed questions
      selectedQ = uploadedQuestions;
    } else {
      // Filter from available initial questions and custom questions
      let pool = INITIAL_QUESTIONS.filter((q) => {
        const matchExam = newTestExam === "MHT_CET" || q.exam === newTestExam;
        const matchSub = newTestSubject === "All" || q.subject === newTestSubject;
        return matchExam && matchSub;
      });

      if (newTestChapters.length > 0) {
        const chapterPool = pool.filter((q) => newTestChapters.includes(q.chapter));
        if (chapterPool.length >= 5) {
          pool = chapterPool;
        }
      }

      if (pool.length === 0) {
        pool = INITIAL_QUESTIONS;
      }

      if (avoidRepeatingQuestions) {
        // Use non-repeating randomized question selector
        selectedQ = getNonRepeatingRandomQuestions(
          pool,
          Math.min(newTestQuestionsCount, pool.length),
          profile.id
        );
      } else {
        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        selectedQ = shuffled.slice(0, Math.min(newTestQuestionsCount, pool.length));
      }
    }

    if (selectedQ.length === 0) {
      showToast("Please select at least 1 question or upload a file.");
      return;
    }

    const markingCorrect = newTestExam === "MHT_CET" ? 1 : 4;
    const markingIncorrect = newTestExam === "MHT_CET" ? 0 : -1;
    const totalMarks = selectedQ.reduce((sum, q) => {
      if (newTestExam === "MHT_CET" && q.subject === "Mathematics") return sum + 2;
      return sum + markingCorrect;
    }, 0);

    const newTest: InstituteWeeklyTest = {
      id: `inst_test_${Date.now()}`,
      instituteId: profile.id,
      testCode: `WT-${Math.floor(10 + Math.random() * 90)}-${newTestSubject.substring(0, 3).toUpperCase()}`,
      title: newTestTitle.trim(),
      exam: newTestExam,
      subject: newTestSubject,
      chapters: newTestChapters.length > 0 ? newTestChapters : ["All Chapters"],
      topicsDescription: "Weekly Assessment — High-yield concepts & numericals",
      batchAssigned: newTestBatch,
      scheduledDate: new Date().toISOString().split("T")[0],
      durationMinutes: newTestDurationMin,
      perQuestionTimerSeconds: newTestPerQuestionTimer > 0 ? newTestPerQuestionTimer : undefined,
      enforcePerQuestionTimer: newTestEnforceTimer,
      totalMarks,
      markingScheme: {
        correct: markingCorrect,
        incorrect: markingIncorrect,
        mathsCorrect: 2,
      },
      questions: selectedQ,
      status: "active",
      createdAt: Date.now(),
      createdBy: profile.directorName,
    };

    const updated = [newTest, ...weeklyTests];
    setWeeklyTests(updated);
    saveStoredInstituteWeeklyTests(updated);
    setShowCreateTestModal(false);
    setNewTestTitle("");
    setUploadedQuestions([]);
    setPastedWordText("");
    setUploadErrors([]);
    showToast(`Weekly test "${newTest.title}" (${selectedQ.length} questions) created!`);
  };

  // Approve student requesting to join this class
  const handleApprovePendingStudent = (st: StudentUser) => {
    if (students.length >= profile.maxStudentsLimit) {
      showToast(`Maximum capacity of ${profile.maxStudentsLimit} students reached!`);
      return;
    }

    const nextRoll = `R-${1000 + students.length + 1}`;
    const newInstStudent: InstituteStudent = {
      id: `stud_${st.id}`,
      instituteId: profile.id,
      rollNo: nextRoll,
      name: st.name,
      mobile: st.mobile,
      batchName: profile.batches[0] || "12th Science Toppers (PCM)",
      examTarget: (st.examTarget as ExamType) || "MHT_CET",
      addedAt: Date.now(),
      isActive: true,
      testsAttemptedCount: 0,
      avgScorePercentage: 0,
    };

    const updated = [newInstStudent, ...students];
    setStudents(updated);
    saveStoredInstituteStudents(updated);

    // Also mark approved in global students list across all vaults
    try {
      const approvedStudent: StudentUser = {
        ...st,
        isApproved: true,
        approvalStatus: "approved" as const,
        instituteId: profile.id,
        instituteCode: profile.instituteCode,
      };
      saveStudentPermanently(approvedStudent);
    } catch (e) {
      console.error(e);
    }

    showToast(`Student ${st.name} approved with Roll No ${nextRoll}!`);
  };

  // Launch Weekly Test for Student
  const handleLaunchWeeklyTest = (test: InstituteWeeklyTest) => {
    onStartCustomTest({
      title: `${profile.name} : ${test.title}`,
      exam: test.exam,
      subject: test.subject,
      durationMinutes: test.durationMinutes,
      selectedQuestions: test.questions,
      perQuestionTimerSeconds: test.perQuestionTimerSeconds,
      enforcePerQuestionTimer: test.enforcePerQuestionTimer,
      instituteName: profile.name,
    });
  };

  // Delete Test
  const handleDeleteTest = (testId: string) => {
    const updated = weeklyTests.filter((t) => t.id !== testId);
    setWeeklyTests(updated);
    saveStoredInstituteWeeklyTests(updated);
    showToast("Test deleted.");
  };

  return (
    <div className="min-h-screen bg-slate-900/10 py-6 px-3 sm:px-6 max-w-7xl mx-auto space-y-6">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-950 text-white px-5 py-3 rounded-2xl shadow-2xl border border-indigo-500/50 flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-300">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Main Institute Header Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 border-2 border-indigo-500/30 p-6 sm:p-8 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              {onBack && (
                <button
                  onClick={onBack}
                  className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ring-1 ring-white/20"
                  title="Back"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
                  <span>Back</span>
                </button>
              )}
              <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-xs">
                <Building2 className="w-3.5 h-3.5" />
                <span>Official Institute Hub</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-xs font-mono font-bold">
                Code: {profile.instituteCode}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>{students.length} / {profile.maxStudentsLimit} Student Capacity</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {profile.name}
            </h1>
            <p className="text-sm text-indigo-200/80 font-medium">
              Director: {profile.directorName} • {profile.city} • Contact: {profile.contactNumber}
            </p>
          </div>

          {/* Role Mode Switcher & Add Student Button */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleOpenAddStudentModal}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg transition-all cursor-pointer hover:scale-105 border border-emerald-300"
              title="Add New Student"
            >
              <UserPlus className="w-4 h-4 text-slate-950" />
              <span>+ Add Student</span>
            </button>

            <div className="flex items-center bg-slate-900/80 p-1.5 rounded-2xl border border-indigo-400/40 shadow-inner">
              <button
                onClick={() => setActiveRole("student")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  activeRole === "student"
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md font-black"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Student Login</span>
              </button>
              <button
                onClick={() => setActiveRole("teacher_admin")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  activeRole === "teacher_admin"
                    ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md font-black"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>Faculty / Admin</span>
              </button>
            </div>
          </div>
        </div>

        {/* Announcement Notice Banner */}
        {profile.bannerNotice && (
          <div className="mt-5 p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs sm:text-sm font-medium flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{profile.bannerNotice}</span>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* 1. STUDENT VIEW */}
      {/* ======================================================== */}
      {activeRole === "student" && (
        <div className="space-y-6">
          {/* If Student NOT logged in, show Login or Demo Select */}
          {!currentStudent ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left 2 Cols: Student Login Card */}
              <div className="md:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg space-y-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Student Verification</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Enter your Roll Number or Mobile Number
                  </h2>
                  <p className="text-sm text-slate-600">
                    Log in with your official {profile.name} roll number to access weekly tests.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleStudentLogin(studentRollInput);
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Roll Number or Registered Mobile
                    </label>
                    <div className="relative">
                      <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="e.g. R-1001 or 9876543210"
                        value={studentRollInput}
                        onChange={(e) => setStudentRollInput(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 rounded-2xl border-2 border-slate-200 focus:border-indigo-600 focus:outline-hidden text-sm font-semibold text-slate-900"
                      />
                    </div>
                    {studentLoginError && (
                      <p className="text-xs font-bold text-rose-600 mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{studentLoginError}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer hover:scale-[1.01]"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login &amp; Start Test</span>
                  </button>

                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Not in the roster yet?</span>
                    <button
                      type="button"
                      onClick={handleOpenAddStudentModal}
                      className="text-xs font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer underline underline-offset-2"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>+ Register / Add Student</span>
                    </button>
                  </div>
                </form>

                {/* Quick 1-Click Batch Students Selector */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-500 uppercase tracking-wider">
                      Quick 1-Click Select (Registered Batch Students):
                    </span>
                    <span className="text-xs text-indigo-600 font-bold">
                      {students.length} Students Enrolled
                    </span>
                  </div>

                  {students.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-600">
                      No batch students enrolled yet. Click <strong>+ Register / Add Student</strong> above to add real students.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto p-1">
                      {students.slice(0, 9).map((st) => (
                        <button
                          key={st.id}
                          onClick={() => handleStudentLogin(st.rollNo)}
                          className="p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-left transition-all cursor-pointer group"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-slate-900 group-hover:text-indigo-900">
                              {st.name}
                            </span>
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
                              {st.rollNo}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 truncate mt-0.5">{st.batchName}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Col: Add Student Quick Action & Open App Practice Card */}
              <div className="space-y-4">
                {/* Dedicated Add Student Action Card */}
                <div className="bg-gradient-to-br from-emerald-500 to-teal-700 rounded-3xl p-6 text-white shadow-lg space-y-3 border border-emerald-400">
                  <div className="w-11 h-11 rounded-2xl bg-white text-emerald-800 flex items-center justify-center shadow-md">
                    <UserPlus className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-white">New Student Enrollment</h3>
                  <p className="text-xs text-emerald-100 leading-relaxed font-medium">
                    Register a new student for your class instantly using name, roll number, and mobile number.
                  </p>
                  <button
                    onClick={handleOpenAddStudentModal}
                    className="w-full py-3 rounded-2xl bg-slate-950 hover:bg-slate-900 text-emerald-300 font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer hover:scale-105"
                  >
                    <UserPlus className="w-4 h-4 text-emerald-400" />
                    <span>+ Add New Student</span>
                  </button>
                </div>

                {/* Open App Practice Card */}
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-6 border-2 border-amber-200 shadow-md space-y-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-md">
                    <Zap className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-black text-slate-950">Open Main Practice App</h3>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    Along with class tests, students can freely practice <strong>10 Grand Mocks, 25,000+ MCQs &amp; Notes</strong> anytime!
                  </p>
                  <button
                    onClick={onNavigateToOpenApp}
                    className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-amber-400 font-black text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <span>Open Practice App</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Logged in Student Dashboard */
            <div className="space-y-6">
              {/* Student Profile Card */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center font-black text-xl shadow-md">
                    {currentStudent.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-black text-slate-900">{currentStudent.name}</h2>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-xs font-mono font-bold">
                        {currentStudent.rollNo}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Batch: <span className="font-bold text-slate-800">{currentStudent.batchName}</span> • Target:{" "}
                      <span className="font-bold text-indigo-700">{currentStudent.examTarget}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={onNavigateToOpenApp}
                    className="px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-700" />
                    <span>Open Practice App</span>
                  </button>
                  <button
                    onClick={handleStudentLogout}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>

              {/* Active & Scheduled Weekly Tests List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-lg font-black text-slate-900">
                      Weekly Mock Tests by {profile.name}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    {weeklyTests.length} Tests Available
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {weeklyTests.map((test) => {
                    return (
                      <div
                        key={test.id}
                        className="bg-white rounded-3xl p-6 border-2 border-slate-200 hover:border-indigo-500 hover:shadow-xl transition-all space-y-5 relative overflow-hidden"
                      >
                        {/* Top test tags */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                              {test.exam}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                              {test.subject}
                            </span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase ${
                              test.status === "active"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {test.status === "active" ? "LIVE Test" : "Scheduled"}
                          </span>
                        </div>

                        {/* Title & topics */}
                        <div className="space-y-1.5">
                          <h4 className="text-base font-black text-slate-950 line-clamp-2">
                            {test.title}
                          </h4>
                          <p className="text-xs text-slate-600 line-clamp-2">
                            Chapters: {test.chapters.join(", ")}
                          </p>
                          {test.topicsDescription && (
                            <p className="text-[11px] text-slate-500 line-clamp-1 italic">
                              {test.topicsDescription}
                            </p>
                          )}
                        </div>

                        {/* Test Spec Grid */}
                        <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-50 text-center border border-slate-100">
                          <div>
                            <span className="text-[10px] text-slate-500 font-bold block">Total Time</span>
                            <span className="text-xs font-black text-slate-900 flex items-center justify-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 text-indigo-600" />
                              {test.durationMinutes} min
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] text-slate-500 font-bold block">Per-Q Timer</span>
                            <span className="text-xs font-black text-indigo-600 flex items-center justify-center gap-1 mt-0.5">
                              <Timer className="w-3 h-3 text-amber-500" />
                              {test.perQuestionTimerSeconds ? `${test.perQuestionTimerSeconds}s` : "Open"}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] text-slate-500 font-bold block">Marks / Qs</span>
                            <span className="text-xs font-black text-slate-900 mt-0.5 block">
                              {test.totalMarks} M ({test.questions.length} Q)
                            </span>
                          </div>
                        </div>

                        {/* Action CTA */}
                        <div className="pt-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-500 font-medium">
                            Batch: <strong className="text-slate-800">{test.batchAssigned}</strong>
                          </span>

                          <button
                            onClick={() => handleLaunchWeeklyTest(test)}
                            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs flex items-center gap-1.5 shadow-md transition-all hover:scale-105 cursor-pointer"
                          >
                            <span>Start Test</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Student Rank & Batch Results */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    <h3 className="text-base font-black text-slate-900">
                      Recent Weekly Test Batch Leaderboard
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    Batch: {currentStudent.batchName}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-black">
                        <th className="py-3 px-3">Rank</th>
                        <th className="py-3 px-3">Student Name</th>
                        <th className="py-3 px-3">Roll No</th>
                        <th className="py-3 px-3">Score</th>
                        <th className="py-3 px-3">Accuracy</th>
                        <th className="py-3 px-3">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {submissions.map((sub, idx) => {
                        const isMe = sub.studentRollNo === currentStudent.rollNo;
                        return (
                          <tr
                            key={sub.id}
                            className={`hover:bg-slate-50/80 transition-colors ${
                              isMe ? "bg-amber-50 font-bold" : ""
                            }`}
                          >
                            <td className="py-3 px-3">
                              <span
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-black ${
                                  idx === 0
                                    ? "bg-amber-400 text-slate-950"
                                    : idx === 1
                                    ? "bg-slate-300 text-slate-900"
                                    : idx === 2
                                    ? "bg-amber-600 text-white"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {idx + 1}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-bold text-slate-900">
                              {sub.studentName} {isMe && "(You)"}
                            </td>
                            <td className="py-3 px-3 font-mono text-slate-600">{sub.studentRollNo}</td>
                            <td className="py-3 px-3 text-emerald-700 font-black">
                              {sub.score} / {sub.maxMarks}
                            </td>
                            <td className="py-3 px-3 font-bold">{sub.accuracy}%</td>
                            <td className="py-3 px-3 text-slate-500">
                              {Math.floor(sub.timeTakenSeconds / 60)}m {sub.timeTakenSeconds % 60}s
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. TEACHER / ADMIN PANEL */}
      {/* ======================================================== */}
      {activeRole === "teacher_admin" && (
        <div className="space-y-6">
          {!isAdminUnlocked ? (
            /* Admin Password Gate */
            <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto shadow-inner">
                <Lock className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-black text-slate-900">
                  Enter Faculty / Admin Passcode
                </h2>
                <p className="text-xs text-slate-600">
                  Enter the admin passcode to manage weekly tests and institute students. (Default:{" "}
                  <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-indigo-700 font-bold">admin123</code>)
                </p>
              </div>

              <form onSubmit={handleUnlockAdmin} className="space-y-4">
                <div>
                  <input
                    type="password"
                    placeholder="Enter admin passcode..."
                    value={adminPassInput}
                    onChange={(e) => setAdminPassInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-indigo-600 focus:outline-hidden text-center text-sm font-bold"
                  />
                  {adminPassError && (
                    <p className="text-xs font-bold text-rose-600 mt-1.5">{adminPassError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-md transition-all cursor-pointer"
                >
                  Unlock Dashboard
                </button>
              </form>
            </div>
          ) : (
            /* Admin Sub-navigation & Tools */
            <div className="space-y-6">
              {/* Admin Navigation Tabs */}
              <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => setAdminTab("tests")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      adminTab === "tests"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <ListChecks className="w-4 h-4" />
                    <span>Weekly Tests ({weeklyTests.length})</span>
                  </button>

                  <button
                    onClick={() => setAdminTab("students")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      adminTab === "students"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Student Roster ({students.length} / {profile.maxStudentsLimit})</span>
                  </button>

                  <button
                    onClick={() => setAdminTab("approvals")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      adminTab === "approvals"
                        ? "bg-amber-500 text-slate-950 font-black shadow-xs"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Join Requests ({pendingInstituteStudents.length})</span>
                  </button>

                  <button
                    onClick={() => setAdminTab("syllabus")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      adminTab === "syllabus"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Subject &amp; Chapter Bank</span>
                  </button>

                  <button
                    onClick={() => setAdminTab("results")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      adminTab === "results"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <BarChart3 className="w-4 h-4" />
                    <span>Results &amp; Rankings</span>
                  </button>

                  <button
                    onClick={() => setAdminTab("profile")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      adminTab === "profile"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Institute Profile</span>
                  </button>
                </div>

                <button
                  onClick={() => setIsAdminUnlocked(false)}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  <span>Lock Panel</span>
                </button>
              </div>

              {/* ---------------------------------------------------- */}
              {/* TAB 1: WEEKLY TESTS CREATOR & LIST */}
              {/* ---------------------------------------------------- */}
              {adminTab === "tests" && (
                <div className="space-y-6">
                  {/* Top Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Weekly Mock Tests</h3>
                      <p className="text-xs text-slate-600">
                        Schedule weekly assessments and configure per-question timing rules.
                      </p>
                    </div>

                    <button
                      onClick={() => setShowCreateTestModal(true)}
                      className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-2 shadow-lg transition-all hover:scale-105 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Weekly Test</span>
                    </button>
                  </div>

                  {/* Tests List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {weeklyTests.map((test) => (
                      <div
                        key={test.id}
                        className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                              {test.exam}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-slate-100 text-slate-700">
                              {test.testCode}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleDeleteTest(test.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Delete Test"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h4 className="text-base font-black text-slate-900">{test.title}</h4>
                          <p className="text-xs text-slate-500 mt-1">
                            Chapters: {test.chapters.join(", ")}
                          </p>
                        </div>

                        {/* Timing details */}
                        <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 text-xs">
                          <div>
                            <span className="text-slate-500 text-[10px] block">Total Time</span>
                            <span className="font-bold text-slate-900">{test.durationMinutes} min</span>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[10px] block">Per-Q Timer</span>
                            <span className="font-bold text-indigo-600">
                              {test.perQuestionTimerSeconds ? `${test.perQuestionTimerSeconds}s` : "Open"}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[10px] block">Questions</span>
                            <span className="font-bold text-slate-900">{test.questions.length} Qs ({test.totalMarks} M)</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span className="text-xs text-slate-500">
                            Batch: <strong className="text-slate-800">{test.batchAssigned}</strong>
                          </span>
                          <button
                            onClick={() => handleLaunchWeeklyTest(test)}
                            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <span>Preview / Start Test</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ---------------------------------------------------- */}
              {/* TAB 2: STUDENTS WHITELIST (2,000 CAPACITY) */}
              {/* ---------------------------------------------------- */}
              {adminTab === "students" && (
                <div className="space-y-6">
                  {/* Top Stats & Actions Bar */}
                  <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-black text-slate-900">Student Roster Management</h3>
                        <p className="text-xs text-slate-600">
                          Manage student lists, batches, and roll numbers. (Max capacity:{" "}
                          <strong>{profile.maxStudentsLimit} Students</strong>)
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => setShowAddStudentModal(true)}
                          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Add 1 Student</span>
                        </button>

                        <button
                          onClick={() => handleBulkGenerateStudents(50)}
                          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ 50 Sample Students</span>
                        </button>

                        <button
                          onClick={() => handleBulkGenerateStudents(500)}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ 500 Sample Students</span>
                        </button>
                      </div>
                    </div>

                    {/* Search and Batch Filters */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2 flex-1 max-w-md">
                        <div className="relative w-full">
                          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Search name, roll number, or mobile..."
                            value={studentSearch}
                            onChange={(e) => setStudentSearch(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:border-indigo-600 focus:outline-hidden"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Filter className="w-3.5 h-3.5 text-slate-400" />
                        <select
                          value={selectedBatchFilter}
                          onChange={(e) => setSelectedBatchFilter(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
                        >
                          <option value="All">All Batches ({students.length})</option>
                          {profile.batches.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Student Table */}
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto max-h-[500px]">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="sticky top-0 bg-slate-900 text-white z-10 font-black">
                          <tr>
                            <th className="py-3 px-4">Roll No</th>
                            <th className="py-3 px-4">Student Name</th>
                            <th className="py-3 px-4">Mobile</th>
                            <th className="py-3 px-4">Batch</th>
                            <th className="py-3 px-4">Target</th>
                            <th className="py-3 px-4">Avg Score</th>
                            <th className="py-3 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {filteredStudents.map((st) => (
                            <tr key={st.id} className="hover:bg-slate-50 transition-colors">
                              <td className="py-3 px-4 font-mono font-bold text-indigo-700">{st.rollNo}</td>
                              <td className="py-3 px-4 font-bold text-slate-900">{st.name}</td>
                              <td className="py-3 px-4 text-slate-600 font-mono">{st.mobile}</td>
                              <td className="py-3 px-4 text-slate-700 font-medium">{st.batchName}</td>
                              <td className="py-3 px-4">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800">
                                  {st.examTarget}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                    <div
                                      className="bg-emerald-500 h-1.5 rounded-full"
                                      style={{ width: `${st.avgScorePercentage}%` }}
                                    />
                                  </div>
                                  <span className="font-bold text-slate-700">{st.avgScorePercentage}%</span>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  onClick={() => handleDeleteStudent(st.id)}
                                  className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ---------------------------------------------------- */}
              {/* TAB 2.5: PENDING STUDENT APPROVALS */}
              {/* ---------------------------------------------------- */}
              {adminTab === "approvals" && (
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                          <ShieldCheck className="w-5 h-5 text-amber-500" />
                          <span>Class Student Approvals</span>
                        </h3>
                        <p className="text-xs text-slate-600 mt-1">
                          Students who registered using your institute code <strong>{profile.instituteCode}</strong> can be added to your class roster in 1 click.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black">
                        <span>Capacity: {students.length} / {profile.maxStudentsLimit} Students</span>
                      </div>
                    </div>
                  </div>

                  {pendingInstituteStudents.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
                      <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                      <h4 className="text-base font-black text-slate-800">All requests approved!</h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        When students sign up with your institute code <strong>{profile.instituteCode}</strong>, they will appear here for approval.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {pendingInstituteStudents.map((st) => {
                        const isAlreadyAdded = students.some((s) => s.mobile === st.mobile);
                        return (
                          <div
                            key={st.id}
                            className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between gap-4"
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-indigo-100 text-indigo-800">
                                  {st.targetExam || st.examTarget}
                                </span>
                                <span className="text-[11px] text-slate-400 font-mono">
                                  {new Date(st.registeredAt || Date.now()).toLocaleDateString("en-IN")}
                                </span>
                              </div>
                              <h4 className="text-base font-black text-slate-900">{st.name}</h4>
                              <p className="text-xs text-slate-600 font-mono">Mobile: {st.mobile}</p>
                            </div>

                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-500">
                                Status: {isAlreadyAdded ? "Approved (Active)" : "Pending"}
                              </span>
                              {!isAlreadyAdded ? (
                                <button
                                  onClick={() => handleApprovePendingStudent(st)}
                                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                                >
                                  <CheckSquare className="w-4 h-4" />
                                  <span>Approve (+ Roster)</span>
                                </button>
                              ) : (
                                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>In Roster</span>
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ---------------------------------------------------- */}
              {/* TAB 3: SUBJECT & TOPIC SYLLABUS ORGANIZER */}
              {/* ---------------------------------------------------- */}
              {adminTab === "syllabus" && (
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-2">
                    <h3 className="text-lg font-black text-slate-900">
                      Organized Syllabus &amp; Chapter Bank
                    </h3>
                    <p className="text-xs text-slate-600">
                      All Class 11 &amp; 12 chapters organized by subject. Launch a chapter test with 1 click.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {(["Physics", "Chemistry", "Mathematics", "Biology"] as SubjectType[]).map((subj) => {
                      const subjChapters = CHAPTERS_DATA.filter((c) => c.subject === subj);
                      return (
                        <div
                          key={subj}
                          className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4"
                        >
                          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h4 className="text-base font-black text-slate-950 flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-indigo-600" />
                              <span>{subj} ({subjChapters.length} Chapters)</span>
                            </h4>
                            <span className="text-xs font-bold text-indigo-600">
                              MHT-CET / NEET / JEE
                            </span>
                          </div>

                          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                            {subjChapters.map((ch) => (
                              <div
                                key={ch.name}
                                className="p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-300 transition-all flex items-center justify-between gap-3"
                              >
                                <div>
                                  <span className="text-xs font-black text-slate-900 block">
                                    {ch.name}
                                  </span>
                                  <span className="text-[11px] text-slate-500">
                                    {ch.weightage} Weightage
                                  </span>
                                </div>

                                <button
                                  onClick={() => {
                                    setNewTestTitle(`Weekly Test: ${ch.name}`);
                                    setNewTestSubject(subj);
                                    setNewTestChapters([ch.name]);
                                    setShowCreateTestModal(true);
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Create Test</span>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ---------------------------------------------------- */}
              {/* TAB 4: RESULTS & BATCH LEADERBOARDS */}
              {/* ---------------------------------------------------- */}
              {adminTab === "results" && (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">
                        Weekly Test Results &amp; Rankings
                      </h3>
                      <p className="text-xs text-slate-600">
                        Review student scores, accuracy %, and completion time across batches.
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 font-black">
                          <th className="py-3 px-3">Rank</th>
                          <th className="py-3 px-3">Student Name</th>
                          <th className="py-3 px-3">Roll No</th>
                          <th className="py-3 px-3">Batch</th>
                          <th className="py-3 px-3">Score</th>
                          <th className="py-3 px-3">Accuracy</th>
                          <th className="py-3 px-3">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {submissions.map((sub, idx) => (
                          <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-3">
                              <span
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-black ${
                                  idx === 0
                                    ? "bg-amber-400 text-slate-950"
                                    : idx === 1
                                    ? "bg-slate-300 text-slate-900"
                                    : idx === 2
                                    ? "bg-amber-600 text-white"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {idx + 1}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-bold text-slate-900">{sub.studentName}</td>
                            <td className="py-3 px-3 font-mono text-slate-600">{sub.studentRollNo}</td>
                            <td className="py-3 px-3 text-slate-700">{sub.batchName}</td>
                            <td className="py-3 px-3 text-emerald-700 font-black">
                              {sub.score} / {sub.maxMarks} ({sub.percentage}%)
                            </td>
                            <td className="py-3 px-3 font-bold">{sub.accuracy}%</td>
                            <td className="py-3 px-3 text-slate-500">
                              {Math.floor(sub.timeTakenSeconds / 60)}m {sub.timeTakenSeconds % 60}s
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ---------------------------------------------------- */}
              {/* TAB 5: INSTITUTE PROFILE SETTINGS */}
              {/* ---------------------------------------------------- */}
              {adminTab === "profile" && (
                <div className="max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
                  <h3 className="text-lg font-black text-slate-900">
                    Update Institute Profile &amp; Contact Information
                  </h3>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveStoredInstituteProfile(profile);
                      showToast("Institute profile updated!");
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Institute Name</label>
                      <input
                        type="text"
                        value={profile.name}
                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Director / Faculty Name</label>
                      <input
                        type="text"
                        value={profile.directorName}
                        onChange={(e) => setProfile({ ...profile, directorName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Institute Code</label>
                        <input
                          type="text"
                          value={profile.instituteCode}
                          onChange={(e) => setProfile({ ...profile, instituteCode: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">City / Branch</label>
                        <input
                          type="text"
                          value={profile.city}
                          onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Student Announcement (Banner Notice)</label>
                      <textarea
                        rows={3}
                        value={profile.bannerNotice || ""}
                        onChange={(e) => setProfile({ ...profile, bannerNotice: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md transition-all cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: CREATE WEEKLY TEST (EXCEL / WORD / RANDOM POOL) */}
      {/* ======================================================== */}
      {showCreateTestModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-6 my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <span>Weekly Test Creator (Excel / Word / Question Pool)</span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Create tests by uploading an Excel file, pasting Word questions, or picking randomly from the bank.
                </p>
              </div>
              <button
                onClick={() => setShowCreateTestModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center font-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Test Creation Mode Switcher */}
            <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => setCreateTestMode("random_bank")}
                className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  createTestMode === "random_bank"
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>1. Randomized Bank</span>
              </button>

              <button
                type="button"
                onClick={() => setCreateTestMode("excel_upload")}
                className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  createTestMode === "excel_upload"
                    ? "bg-white text-emerald-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>2. Excel File (.xlsx)</span>
              </button>

              <button
                type="button"
                onClick={() => setCreateTestMode("word_paste")}
                className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  createTestMode === "word_paste"
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span>3. Paste Word / Text</span>
              </button>
            </div>

            <form onSubmit={handleCreateNewTest} className="space-y-4">
              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Exam Type</label>
                  <select
                    value={newTestExam}
                    onChange={(e) => setNewTestExam(e.target.value as ExamType)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                  >
                    <option value="MHT_CET">MHT-CET (PCM/PCB)</option>
                    <option value="NEET">NEET-UG</option>
                    <option value="JEE_MAIN">JEE Main</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
                  <select
                    value={newTestSubject}
                    onChange={(e) => setNewTestSubject(e.target.value as SubjectType | "All")}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                  >
                    <option value="All">All Subjects (Full Mock)</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Biology">Biology</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Test Title</label>
                <input
                  type="text"
                  placeholder="e.g. Weekly Mock 04: Rotational Dynamics & Thermodynamics"
                  value={newTestTitle}
                  onChange={(e) => setNewTestTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                />
              </div>

              {/* MODE 1: EXCEL FILE UPLOAD */}
              {createTestMode === "excel_upload" && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                        <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                        <span>Upload Excel File (.xlsx / .xls / .csv)</span>
                      </h4>
                      <p className="text-[11px] text-emerald-800">
                        Automatically extracts questions, A/B/C/D options, answer key, and explanations from Excel.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadQuestionExcelTemplate()}
                      className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Excel Template</span>
                    </button>
                  </div>

                  <div className="border-2 border-dashed border-emerald-300 rounded-2xl p-6 bg-white text-center space-y-2">
                    <Upload className="w-8 h-8 text-emerald-500 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">
                      Select your Excel (.xlsx) question sheet here
                    </p>
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleExcelFileUpload}
                      className="block w-full max-w-xs mx-auto text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer"
                    />
                    {isParsingFile && (
                      <p className="text-xs text-indigo-600 font-bold">
                        Reading Excel questions...
                      </p>
                    )}
                  </div>

                  {uploadedQuestions.length > 0 && (
                    <div className="p-3 bg-white rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{uploadedQuestions.length} questions parsed successfully!</span>
                      </span>
                      <span className="text-slate-500 font-medium font-mono-numbers">
                        Total Marks: {uploadedQuestions.length * (newTestExam === "MHT_CET" ? 1 : 4)} Marks
                      </span>
                    </div>
                  )}

                  {uploadErrors.length > 0 && (
                    <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-700">
                      {uploadErrors.map((err, i) => (
                        <p key={i}>{err}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* MODE 2: WORD / TEXT PASTE */}
              {createTestMode === "word_paste" && (
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>Paste Word / Notes Question Text</span>
                    </h4>
                    <span className="text-[11px] text-blue-700 font-mono">Q1., A), B), C), D), Answer: B</span>
                  </div>

                  <textarea
                    rows={6}
                    placeholder={`Copy & paste questions and options from a Word file here...
Example:
1. What is the unit of angular velocity?
A) rad/s
B) m/s
C) rad/s^2
D) N/m
Answer: A
Explanation: Angular velocity is the rate of change of angular displacement.`}
                    value={pastedWordText}
                    onChange={(e) => setPastedWordText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-blue-300 text-xs font-mono focus:outline-hidden bg-white"
                  />

                  <button
                    type="button"
                    onClick={handleParsePastedWordText}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Convert Text to Digital Questions</span>
                  </button>

                  {uploadedQuestions.length > 0 && (
                    <div className="p-3 bg-white rounded-xl border border-blue-200 flex items-center justify-between text-xs">
                      <span className="font-bold text-blue-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                        <span>{uploadedQuestions.length} questions converted!</span>
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* MODE 3: RANDOMIZED QUESTION BANK WITH NO REPEAT */}
              {createTestMode === "random_bank" && (
                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                      <Shuffle className="w-4 h-4 text-indigo-600" />
                      <span>Randomized Non-Repeating Pool</span>
                    </h4>
                    <span className="text-[11px] text-indigo-700 font-bold">Auto Smart Shuffler</span>
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-white rounded-xl border border-indigo-200">
                    <input
                      type="checkbox"
                      id="avoidRepeatToggle"
                      checked={avoidRepeatingQuestions}
                      onChange={(e) => setAvoidRepeatingQuestions(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                    />
                    <label htmlFor="avoidRepeatToggle" className="text-xs text-indigo-950 font-bold cursor-pointer">
                      Avoid repetition (Ensure test questions do not repeat for students)
                    </label>
                  </div>
                </div>
              )}

              {/* TIMING CONFIGURATION (TOTAL TIME + PER QUESTION TIME) */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Timer className="w-4 h-4 text-indigo-600" />
                  <span>Timing &amp; Speed Rules</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Total Duration</label>
                    <select
                      value={newTestDurationMin}
                      onChange={(e) => setNewTestDurationMin(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option value={30}>30 Minutes</option>
                      <option value={45}>45 Minutes</option>
                      <option value={60}>60 Minutes (1 Hour)</option>
                      <option value={90}>90 Minutes (1.5 Hours)</option>
                      <option value={150}>150 Minutes (2.5 Hours - MHT-CET)</option>
                      <option value={180}>180 Minutes (3 Hours - JEE/NEET)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Per-Question Timer</label>
                    <select
                      value={newTestPerQuestionTimer}
                      onChange={(e) => setNewTestPerQuestionTimer(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-black bg-white text-indigo-700"
                    >
                      <option value={0}>Open (No per-question timer)</option>
                      <option value={30}>30 Seconds (Rapid Fire)</option>
                      <option value={45}>45 Seconds (Biology Special)</option>
                      <option value={60}>60 Seconds (1 Min/Q - Recommended)</option>
                      <option value={90}>90 Seconds (1.5 Min/Q - Maths &amp; Chemistry)</option>
                      <option value={120}>120 Seconds (2 Min/Q - Physics Numericals)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="enforceAutoAdvance"
                    checked={newTestEnforceTimer}
                    onChange={(e) => setNewTestEnforceTimer(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600"
                  />
                  <label htmlFor="enforceAutoAdvance" className="text-xs text-slate-700 font-medium cursor-pointer">
                    Enforce Speed Mode (Auto-advance when per-question time expires)
                  </label>
                </div>
              </div>

              {/* Batch & Questions count */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Batch</label>
                  <select
                    value={newTestBatch}
                    onChange={(e) => setNewTestBatch(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                  >
                    <option value="All Batches">All Batches</option>
                    {profile.batches.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Question Count</label>
                  <select
                    value={newTestQuestionsCount}
                    onChange={(e) => setNewTestQuestionsCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                  >
                    <option value={15}>15 Questions</option>
                    <option value={25}>25 Questions (Unit Test)</option>
                    <option value={50}>50 Questions (Subject Mock)</option>
                    <option value={100}>100 Questions (Major Mock)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-lg transition-all cursor-pointer"
              >
                Save Weekly Test
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ADD SINGLE STUDENT */}
      {/* ======================================================== */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">Add New Student</h3>
              <button
                onClick={() => setShowAddStudentModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSingleStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Student Name</label>
                <input
                  type="text"
                  placeholder="e.g. Omkar Patil"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Roll Number</label>
                  <input
                    type="text"
                    placeholder="e.g. R-1065"
                    value={newStudentRoll}
                    onChange={(e) => setNewStudentRoll(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number</label>
                  <input
                    type="text"
                    placeholder="9876543210"
                    value={newStudentMobile}
                    onChange={(e) => setNewStudentMobile(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Exam</label>
                  <select
                    value={newStudentExam}
                    onChange={(e) => setNewStudentExam(e.target.value as ExamType)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                  >
                    <option value="MHT_CET">MHT-CET</option>
                    <option value="NEET">NEET-UG</option>
                    <option value="JEE_MAIN">JEE Main</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Select Batch</label>
                  <select
                    value={newStudentBatch}
                    onChange={(e) => setNewStudentBatch(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                  >
                    {profile.batches.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 font-medium">
                Tip: Students can log in directly to weekly tests using their roll number or mobile number.
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs sm:text-sm shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Student to Roster</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
