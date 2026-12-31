export type UserRole = "super_admin" | "admin" | "student";

export type ExamCategory = "MHT-CET" | "NEET" | "JEE" | "11th" | "12th";

export type SubjectName = "Physics" | "Chemistry" | "Mathematics" | "Biology";

export type TestCategory =
  | "Full-Length"
  | "Subject-wise"
  | "Chapter-wise"
  | "Previous Year";

export type TopView =
  | "home"
  | "courses"
  | "mock_tests"
  | "notes"
  | "results"
  | "about_us"
  | "privacy_policy"
  | "terms_conditions"
  | "refund_policy"
  | "cookie_policy"
  | "contact_us"
  | "login"
  | "register"
  | "admin_login"
  | "student_dashboard"
  | "admin_dashboard"
  | "take_test";

export type StudentTab =
  | "overview"
  | "my_courses"
  | "mock_tests"
  | "imp_pyq"
  | "must_do"
  | "practice"
  | "notes"
  | "pyq"
  | "results"
  | "bookmarks"
  | "profile";

export type AdminTab =
  | "overview"
  | "students"
  | "courses"
  | "mock_tests"
  | "notes"
  | "announcements"
  | "analytics";

export interface PlatformStudent {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  role: "student";
  examTarget: ExamCategory;
  className?: string;
  batchName?: string;
  isActive: boolean;
  isApproved: boolean;
  paymentStatus?: string;
  paymentUtr?: string;
  enrolledCourseIds?: string[];
  registeredAt: number;
  lastLoginAt?: number;
  consentAcceptedAt?: number;
  parentalConsent?: boolean;
  privacyPolicyVersion?: string;
}

export interface PlatformAdmin {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "admin";
  createdAt: number;
}

export interface Course {
  id: string;
  title: string;
  examCategory: ExamCategory;
  batchName: string;
  description: string;
  subjects: SubjectName[];
  fee: number;
  durationLabel: string;
  totalLessons: number;
  totalTests: number;
  instructor: string;
  isPublished: boolean;
  createdAt: number;
  updatedAt?: number;
}

export interface Enrollment {
  id: string;
  studentId: string;
  studentMobile?: string;
  courseId: string;
  enrolledAt: number;
  status: "active" | "completed" | "paused";
  progressPercent: number;
}

export interface PlatformQuestion {
  id: string;
  testId?: string;
  exam: ExamCategory;
  subject: SubjectName;
  chapter: string;
  difficulty: "Easy" | "Medium" | "Hard";
  questionText: string;
  options: [string, string, string, string];
  correctOption: number; // 0-3
  explanation: string;
  formula?: string;
  marks: number;
  negativeMarks: number;
  pyqYear?: string;
  createdAt?: number;
}

export interface PlatformMockTest {
  id: string;
  title: string;
  exam: ExamCategory;
  testType: TestCategory;
  subjects: SubjectName[];
  chapter?: string;
  courseId?: string;
  durationMinutes: number;
  totalMarks: number;
  positiveMarks: number;
  negativeMarks: number;
  questionCount: number;
  isPublished: boolean;
  isBuiltIn?: boolean;
  isFree?: boolean;
  price?: number;
  description: string;
  createdAt: number;
  updatedAt?: number;
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  exam: ExamCategory;
  studentId: string;
  studentName: string;
  studentMobile?: string;
  status: "in_progress" | "submitted";
  answers: Record<string, number>;
  markedForReview: string[];
  currentQuestionIndex: number;
  remainingSeconds: number;
  timeTakenSeconds: number;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  score: number;
  totalMarks: number;
  accuracy: number;
  subjectBreakdown?: Array<{
    subject: string;
    total: number;
    correct: number;
    incorrect: number;
    unattempted: number;
    score: number;
    maxScore: number;
  }>;
  startedAt: number;
  updatedAt: number;
  submittedAt?: number;
}

export interface StudyNote {
  id: string;
  title: string;
  subject: SubjectName;
  chapter: string;
  examCategory: ExamCategory;
  courseId?: string;
  description?: string;
  pdfUrl?: string;
  pdfDataUrl?: string; // base64 PDF uploaded via Admin
  fileName?: string;
  allowDownload: boolean;
  importantQuestionsCount?: number;
  pyqCount?: number;
  isBuiltIn?: boolean;
  builtInNoteId?: string;
  uploadedAt: number;
  updatedAt?: number;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  audience: "all" | ExamCategory;
  createdBy: string;
  createdAt: number;
}

export interface PasswordResetRequest {
  id: string;
  mobile: string;
  name?: string;
  note?: string;
  status: "pending" | "resolved";
  requestedAt: number;
  resolvedAt?: number;
}

export interface PublicCatalog {
  courses: Course[];
  mockTests: PlatformMockTest[];
  notes: StudyNote[];
  announcements: Announcement[];
  stats: {
    totalStudents: number;
    totalCourses: number;
    totalMockTests: number;
    totalNotes: number;
  };
  leaderboard: Array<{
    name: string;
    exam: ExamCategory;
    testTitle: string;
    score: number;
    totalMarks: number;
    accuracy: number;
    submittedAt: number;
  }>;
}

export interface AdminAnalyticsOverview {
  totalStudents: number;
  activeStudents: number;
  totalCourses: number;
  totalTests: number;
  publishedTests: number;
  totalNotes: number;
  totalEnrollments: number;
  totalAttempts: number;
  averageScorePercent: number;
  pendingPasswordResets: number;
  courseStats: Array<{
    courseId: string;
    title: string;
    examCategory: ExamCategory;
    enrolledCount: number;
    avgScorePercent: number;
  }>;
  testParticipation: Array<{
    testId: string;
    title: string;
    exam: ExamCategory;
    attempts: number;
    avgAccuracy: number;
  }>;
  studentPerformance: Array<{
    studentId: string;
    name: string;
    mobile: string;
    examTarget: string;
    attempts: number;
    avgScorePercent: number;
    bestAccuracy: number;
  }>;
}
