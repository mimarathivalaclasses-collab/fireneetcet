import {
  AdminAnalyticsOverview,
  Announcement,
  Course,
  Enrollment,
  PasswordResetRequest,
  PlatformAdmin,
  PlatformMockTest,
  PlatformQuestion,
  PlatformStudent,
  PublicCatalog,
  StudyNote,
  TestAttempt,
} from "./types";
import { localFallback } from "./localFallbackStore";
import {
  auth as fbAuth,
  cleanFirestoreError,
  fbAddQuestion,
  fbChangePassword,
  fbCreateAnnouncement,
  fbDeleteAnnouncement,
  fbDeleteCourse,
  fbDeleteEnrollment,
  fbDeleteMockTest,
  fbDeleteNote,
  fbDeleteQuestion,
  fbDeleteSelfAccount,
  fbDeleteStudentAdmin,
  fbEnrollCourse,
  fbGetAdminAnalytics,
  fbGetAdminCourses,
  fbGetAdminMockTests,
  fbGetAllStudents,
  fbGetBookmarks,
  fbGetEnrollments,
  fbGetMyAttempts,
  fbGetNoteById,
  fbGetPasswordResets,
  fbGetPublicCatalog,
  fbGetQuestions,
  fbReloadCurrentStudent,
  fbResolvePasswordReset,
  fbSaveAttempt,
  fbSaveCourse,
  fbSaveMockTest,
  fbSaveNote,
  fbSaveStudentAdmin,
  fbSubmitPaymentUtr,
  fbToggleBookmark,
  fbToggleStudentActive,
  fbToggleStudentApproved,
  fbUpdateStudentProfile,
  fbSyncPlatformDataToFirebase,
  firebaseRequestPasswordReset,
  firebaseSignOut,
  isFirebaseAdminUser,
  waitForAuthReady,
} from "./firebaseBackend";

const STUDENT_SESSION_KEY = "mm_student_session_v1";
const DRAFT_ATTEMPT_PREFIX = "mm_draft_attempt_";

let studentToken: string | null = null;
let studentCache: PlatformStudent | null = null;
let adminToken: string | null = null;
let staticBackendDetected = false;

export class ApiError extends Error {
  status: number;
  needsSetup?: boolean;
  constructor(message: string, status: number, needsSetup?: boolean) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.needsSetup = needsSetup;
  }
}

export function isStaticFallbackActive(): boolean {
  return staticBackendDetected;
}

export function isFirebaseSessionActive(role: "student" | "admin" | "any" = "any"): boolean {
  const user = fbAuth.currentUser;
  if (role === "admin") return adminToken === "firebase" || isFirebaseAdminUser(user);
  if (role === "student") return studentToken === "firebase" || Boolean(user && !isFirebaseAdminUser(user));
  return adminToken === "firebase" || studentToken === "firebase" || Boolean(user);
}

export function getStudentToken(): string | null {
  return studentToken;
}

export function getAdminToken(): string | null {
  return adminToken;
}

export function setStudentSession(token: string | null, student: PlatformStudent | null): void {
  studentToken = token;
  studentCache = student;
  try {
    if (student && token) {
      sessionStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify({ student, token }));
    } else {
      sessionStorage.removeItem(STUDENT_SESSION_KEY);
    }
  } catch {}
}

export function loadSavedStudentSession(): { student: PlatformStudent; token: string } | null {
  try {
    const raw = sessionStorage.getItem(STUDENT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.student && parsed?.token) {
      studentToken = parsed.token;
      studentCache = parsed.student;
      return parsed;
    }
  } catch {}
  return null;
}

export function setAdminSessionToken(token: string | null): void {
  adminToken = token;
}

function authHeaders(role: "student" | "admin" | "any" = "any"): Record<string, string> {
  const token =
    role === "admin" ? adminToken : role === "student" ? studentToken : adminToken || studentToken;
  return token && token !== "firebase" ? { Authorization: `Bearer ${token}` } : {};
}

class BackendUnavailableError extends Error {
  constructor() {
    super("BACKEND_UNAVAILABLE");
  }
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  role: "student" | "admin" | "any" = "any"
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(role),
        ...(options.headers || {}),
      },
    });
  } catch {
    staticBackendDetected = true;
    throw new BackendUnavailableError();
  }

  const contentType = String(res.headers.get("content-type") || "").toLowerCase();
  if (
    res.status === 404 ||
    res.status === 405 ||
    (url.startsWith("/api/") && !contentType.includes("application/json"))
  ) {
    staticBackendDetected = true;
    throw new BackendUnavailableError();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      data?.error || `Request failed (${res.status})`,
      res.status,
      Boolean(data?.needsSetup)
    );
  }
  staticBackendDetected = false;
  return data as T;
}

async function withFallback<T>(apiCall: () => Promise<T>, fallbackCall: () => T | Promise<T>): Promise<T> {
  try {
    return await apiCall();
  } catch (err) {
    if (err instanceof BackendUnavailableError) {
      return await fallbackCall();
    }
    throw err;
  }
}

async function fbCall<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    throw new Error(cleanFirestoreError(err));
  }
}

function makeAttemptId(): string {
  return `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// Draft auto-save helpers (prevents accidental loss of mock test progress)
export function saveLocalDraftAttempt(attempt: TestAttempt): void {
  try {
    localStorage.setItem(`${DRAFT_ATTEMPT_PREFIX}${attempt.testId}`, JSON.stringify(attempt));
  } catch {}
}

export function loadLocalDraftAttempt(testId: string): TestAttempt | null {
  try {
    const raw = localStorage.getItem(`${DRAFT_ATTEMPT_PREFIX}${testId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.status === "in_progress") return parsed as TestAttempt;
  } catch {}
  return null;
}

export function clearLocalDraftAttempt(testId: string): void {
  try {
    localStorage.removeItem(`${DRAFT_ATTEMPT_PREFIX}${testId}`);
  } catch {}
}

// Completed attempt cache so solved tests stay locked immediately (single-attempt policy)
const SUBMITTED_ATTEMPTS_PREFIX = "mm_submitted_attempts_v1_";

function submittedStorageKey(studentId?: string): string {
  return `${SUBMITTED_ATTEMPTS_PREFIX}${studentId || "guest"}`;
}

export function loadLocalSubmittedAttempts(studentId?: string): TestAttempt[] {
  try {
    const raw = localStorage.getItem(submittedStorageKey(studentId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TestAttempt[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalSubmittedAttempt(attempt: TestAttempt): void {
  if (!attempt || attempt.status !== "submitted" || !attempt.testId) return;
  try {
    const key = submittedStorageKey(attempt.studentId);
    const existing = loadLocalSubmittedAttempts(attempt.studentId).filter(
      (a) => a.testId !== attempt.testId
    );
    const next = [attempt, ...existing].slice(0, 200);
    localStorage.setItem(key, JSON.stringify(next));
  } catch {}
}

export function getLocalSubmittedAttemptForTest(
  testId: string,
  studentId?: string
): TestAttempt | null {
  if (!testId) return null;
  const list = loadLocalSubmittedAttempts(studentId);
  return list.find((a) => a.testId === testId && a.status === "submitted") || null;
}

function mergeById<T extends { id: string }>(primary: T[], secondary: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of [...primary, ...secondary]) {
    if (!item?.id || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export const platformApi = {
  // Public
  getPublicCatalog: async (): Promise<PublicCatalog & { success: boolean }> => {
    const [fbCatalog, baseCatalog] = await Promise.all([
      fbGetPublicCatalog().catch(() => null),
      withFallback(
        () => requestJson<PublicCatalog & { success: boolean }>("/api/public/catalog", { method: "GET" }),
        () => localFallback.getPublicCatalog()
      ),
    ]);
    if (!fbCatalog) return baseCatalog;
    const courses = mergeById(fbCatalog.courses || [], baseCatalog.courses || []);
    const mockTests = mergeById(fbCatalog.mockTests || [], baseCatalog.mockTests || []);
    const notes = mergeById(fbCatalog.notes || [], baseCatalog.notes || []);
    const announcements = mergeById(fbCatalog.announcements || [], baseCatalog.announcements || []);
    const leaderboard = (fbCatalog.leaderboard?.length ? fbCatalog.leaderboard : baseCatalog.leaderboard) || [];
    return {
      success: true,
      courses,
      mockTests,
      notes,
      announcements,
      leaderboard,
      stats: {
        totalStudents: Math.max(fbCatalog.stats?.totalStudents || 0, baseCatalog.stats?.totalStudents || 0),
        totalCourses: courses.length,
        totalMockTests: mockTests.length,
        totalNotes: notes.length,
      },
    };
  },

  getMockTestQuestions: async (testId: string) => {
    if (isFirebaseSessionActive("any") || staticBackendDetected) {
      const fbQuestions = await fbGetQuestions(testId).catch(() => []);
      if (fbQuestions.length > 0) return { success: true, questions: fbQuestions };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; questions: PlatformQuestion[] }>(
          `/api/mock-tests/${encodeURIComponent(testId)}/questions`,
          { method: "GET" }
        ),
      async () => {
        const fbQuestions = await fbGetQuestions(testId).catch(() => []);
        if (fbQuestions.length > 0) return { success: true, questions: fbQuestions };
        return localFallback.getMockTestQuestions(testId);
      }
    );
  },

  getNoteById: async (noteId: string) => {
    if (isFirebaseSessionActive("any") || staticBackendDetected) {
      const fbNote = await fbGetNoteById(noteId);
      if (fbNote) return { success: true, note: fbNote };
    }
    return withFallback(
      () => requestJson<{ success: boolean; note: StudyNote }>(`/api/notes/${encodeURIComponent(noteId)}`),
      () => localFallback.getNoteById(noteId)
    );
  },

  // Student Auth (kept for Express compatibility; AuthPage uses Firebase directly)
  registerStudent: (payload: {
    name: string;
    mobile: string;
    email?: string;
    password: string;
    examTarget: string;
    className?: string;
    consentAccepted: boolean;
    parentalConsent?: boolean;
  }) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; token: string; student: PlatformStudent }>(
          "/api/students/register",
          { method: "POST", body: JSON.stringify(payload) }
        ),
      () => localFallback.registerStudent(payload)
    ),

  loginStudent: (mobile: string, password: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; token: string; student: PlatformStudent }>(
          "/api/students/login",
          { method: "POST", body: JSON.stringify({ mobile, password }) }
        ),
      () => localFallback.loginStudent(mobile, password)
    ),

  requestPasswordReset: async (mobile: string, note?: string) => {
    const message = await firebaseRequestPasswordReset(mobile, note);
    return { success: true, message };
  },

  updateStudentProfile: async (payload: {
    name: string;
    email?: string;
    className?: string;
    examTarget: string;
  }) => {
    if (isFirebaseSessionActive("student")) {
      const student = await fbCall(() => fbUpdateStudentProfile(payload));
      return { success: true, student };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; student: PlatformStudent }>(
          "/api/students/profile",
          { method: "PUT", body: JSON.stringify(payload) },
          "student"
        ),
      () => localFallback.updateStudentProfile(studentCache?.id || "", payload)
    );
  },

  changeStudentPassword: async (currentPassword: string, newPassword: string) => {
    if (isFirebaseSessionActive("student")) {
      await fbCall(() => fbChangePassword(currentPassword, newPassword));
      return { success: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          "/api/students/change-password",
          { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) },
          "student"
        ),
      () => localFallback.changeStudentPassword(studentCache?.id || "", currentPassword, newPassword)
    );
  },

  deleteSelfAccount: async (mobile: string, password: string) => {
    if (isFirebaseSessionActive("student")) {
      await fbCall(() => fbDeleteSelfAccount(password));
      return { success: true, deleted: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; deleted: boolean }>("/api/students/delete-self", {
          method: "POST",
          body: JSON.stringify({ mobile, password }),
        }),
      () => localFallback.deleteSelfAccount(mobile, password)
    );
  },

  getStudentProfile: async (studentId?: string): Promise<{ success: boolean; student: PlatformStudent }> => {
    if (fbAuth.currentUser) {
      const student = await fbCall(() => fbReloadCurrentStudent());
      if (student) {
        studentCache = student;
        return { success: true, student };
      }
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; student: PlatformStudent }>(
          "/api/students/profile",
          { method: "GET" },
          "student"
        ),
      () => ({
        success: true,
        student: localFallback.getStudentProfile(studentId || studentCache?.id || ""),
      })
    );
  },

  // Enrollments, Attempts, Bookmarks
  getEnrollments: async () => {
    if (isFirebaseSessionActive("any")) {
      const list = await fbGetEnrollments();
      return { success: true, enrollments: list || [] };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; enrollments: Enrollment[] }>(
          "/api/enrollments",
          { method: "GET" },
          "any"
        ),
      () => localFallback.getEnrollments(adminToken ? undefined : studentCache?.id)
    );
  },

  enrollInCourse: async (courseId: string, studentId?: string, studentMobile?: string) => {
    if (isFirebaseSessionActive("any")) {
      const enrollment = await fbCall(() =>
        fbEnrollCourse(courseId, studentMobile || studentCache?.mobile)
      );
      if (enrollment) return { success: true, enrollment };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; enrollment: Enrollment }>(
          "/api/enrollments",
          { method: "POST", body: JSON.stringify({ courseId, studentId, studentMobile }) },
          "any"
        ),
      () =>
        localFallback.enrollInCourse(
          courseId,
          studentId || studentCache?.id || "guest",
          studentMobile || studentCache?.mobile
        )
    );
  },

  getAttempts: async () => {
    if (isFirebaseSessionActive("any")) {
      const attempts = await fbGetMyAttempts();
      return { success: true, attempts: attempts || [] };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; attempts: TestAttempt[] }>(
          "/api/attempts",
          { method: "GET" },
          "any"
        ),
      () => localFallback.getAttempts(adminToken ? undefined : studentCache?.id)
    );
  },

  saveAttempt: async (attempt: Partial<TestAttempt>) => {
    if (isFirebaseSessionActive("student")) {
      const user = await waitForAuthReady();
      const fullAttempt: TestAttempt = {
        id: attempt.id || makeAttemptId(),
        studentId: user?.uid || studentCache?.id || "guest",
        studentName: attempt.studentName || studentCache?.name || "Student",
        testId: attempt.testId || "",
        testTitle: attempt.testTitle || "Mock Test",
        exam: attempt.exam || "MHT-CET",
        status: attempt.status || "in_progress",
        answers: attempt.answers || {},
        markedForReview: attempt.markedForReview || [],
        currentQuestionIndex: attempt.currentQuestionIndex || 0,
        remainingSeconds: attempt.remainingSeconds || 0,
        timeTakenSeconds: attempt.timeTakenSeconds || 0,
        totalQuestions: attempt.totalQuestions || 0,
        correctCount: attempt.correctCount || 0,
        incorrectCount: attempt.incorrectCount || 0,
        unattemptedCount: attempt.unattemptedCount || 0,
        score: attempt.score || 0,
        totalMarks: attempt.totalMarks || 0,
        accuracy: attempt.accuracy || 0,
        subjectBreakdown: attempt.subjectBreakdown || [],
        startedAt: attempt.startedAt || Date.now(),
        updatedAt: Date.now(),
        submittedAt: attempt.submittedAt,
      };
      const savedOk = await fbCall(() => fbSaveAttempt(fullAttempt));
      if (!savedOk) {
        throw new Error("Please sign in again to save your test progress to Firebase.");
      }
      return { success: true, attempt: fullAttempt };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; attempt: TestAttempt }>(
          "/api/attempts/save",
          { method: "POST", body: JSON.stringify({ attempt }) },
          "student"
        ),
      () =>
        localFallback.saveAttempt(
          attempt,
          studentCache?.id || "guest",
          studentCache?.name || "Student"
        )
    );
  },

  getBookmarks: async () => {
    if (isFirebaseSessionActive("student")) {
      const bookmarks = await fbGetBookmarks();
      return { success: true, bookmarks: bookmarks || [] };
    }
    return withFallback(
      () =>
        requestJson<{
          success: boolean;
          bookmarks: Array<{
            id: string;
            itemId: string;
            itemType: "note" | "question";
            title: string;
            meta: string;
            createdAt: number;
          }>;
        }>("/api/bookmarks", { method: "GET" }, "student"),
      () => localFallback.getBookmarks(studentCache?.id || "guest")
    );
  },

  toggleBookmark: async (item: {
    itemId: string;
    itemType: "note" | "question";
    title: string;
    meta: string;
  }) => {
    if (isFirebaseSessionActive("student")) {
      const bookmarked = await fbCall(() => fbToggleBookmark(item));
      return { success: true, bookmarked };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; bookmarked: boolean }>(
          "/api/bookmarks/toggle",
          { method: "POST", body: JSON.stringify(item) },
          "student"
        ),
      () => localFallback.toggleBookmark(studentCache?.id || "guest", item)
    );
  },

  // Admin Auth
  getAdminStatus: () =>
    withFallback(
      () =>
        requestJson<{
          configured: boolean;
          source: "env" | "claimed" | "none";
          setupAllowed?: boolean;
          authenticated: boolean;
          admin: PlatformAdmin | null;
          staticMode?: boolean;
        }>("/api/admin/status", { method: "GET" }, "admin"),
      () => localFallback.getAdminStatus()
    ),

  setupAdmin: (name: string, email: string, passcode: string, setupToken?: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; token: string; admin: PlatformAdmin }>("/api/admin/setup", {
          method: "POST",
          body: JSON.stringify({ name, email, passcode, setupToken }),
        }),
      () => localFallback.setupAdmin(name, email, passcode, setupToken)
    ),

  loginAdmin: (email: string, passcode: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; token: string; admin: PlatformAdmin }>("/api/admin/login", {
          method: "POST",
          body: JSON.stringify({ email, passcode }),
        }),
      () => localFallback.loginAdmin(email, passcode)
    ),

  logoutAdmin: async () => {
    if (isFirebaseSessionActive("admin")) {
      await firebaseSignOut().catch(() => {});
      return { success: true };
    }
    return withFallback(
      () => requestJson<{ success: boolean }>("/api/admin/logout", { method: "POST" }, "admin"),
      () => ({ success: true })
    );
  },

  changeAdminPassword: (currentPassword: string, newPassword: string) =>
    requestJson<{ success: boolean }>(
      "/api/admin/change-password",
      { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) },
      "admin"
    ),

  // Admin Resources
  getAdminAnalytics: async (): Promise<{ success: boolean; analytics: AdminAnalyticsOverview }> => {
    if (isFirebaseSessionActive("admin")) {
      const analytics = await fbCall(() => fbGetAdminAnalytics());
      return { success: true, analytics };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; analytics: AdminAnalyticsOverview }>(
          "/api/admin/analytics",
          { method: "GET" },
          "admin"
        ),
      () => localFallback.getAdminAnalytics()
    );
  },

  getAdminStudents: async () => {
    if (isFirebaseSessionActive("admin")) {
      const students = await fbCall(() => fbGetAllStudents());
      return { success: true, students };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; students: PlatformStudent[] }>(
          "/api/students",
          { method: "GET" },
          "admin"
        ),
      () => localFallback.getAdminStudents()
    );
  },

  saveStudentAdmin: async (student: Partial<PlatformStudent> & { password?: string }) => {
    if (isFirebaseSessionActive("admin")) {
      const students = await fbCall(() => fbSaveStudentAdmin(student));
      return { success: true, students };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; students: PlatformStudent[] }>(
          "/api/students",
          { method: "POST", body: JSON.stringify({ student }) },
          "admin"
        ),
      () => localFallback.saveStudentAdmin(student)
    );
  },

  toggleStudentActive: async (id: string, isActive: boolean) => {
    if (isFirebaseSessionActive("admin")) {
      const student = await fbCall(() => fbToggleStudentActive(id, isActive));
      return { success: true, student };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; student: PlatformStudent }>(
          `/api/admin/students/${encodeURIComponent(id)}/toggle-active`,
          { method: "POST", body: JSON.stringify({ isActive }) },
          "admin"
        ),
      () => localFallback.toggleStudentActive(id, isActive)
    );
  },

  submitPaymentUtr: async (utr: string, amount: number) => {
    if (isFirebaseSessionActive("student")) {
      await fbCall(() => fbSubmitPaymentUtr(utr, amount));
      return { success: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          "/api/students/payment-utr",
          { method: "POST", body: JSON.stringify({ utr, amount }) },
          "student"
        ),
      () => ({ success: true })
    );
  },

  toggleStudentApproved: async (id: string, isApproved: boolean) => {
    if (isFirebaseSessionActive("admin")) {
      const student = await fbCall(() => fbToggleStudentApproved(id, isApproved));
      return { success: true, student };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; student: PlatformStudent }>(
          `/api/admin/students/${encodeURIComponent(id)}/toggle-approved`,
          { method: "POST", body: JSON.stringify({ isApproved }) },
          "admin"
        ),
      () => ({
        success: true,
        student: { id, isApproved } as PlatformStudent,
      })
    );
  },

  resetStudentPasswordAdmin: async (id: string, newPassword: string) => {
    if (isFirebaseSessionActive("admin")) {
      throw new Error(
        "With Firebase Auth, students can reset their own password using 'Forgot password?' (email) or via Firebase Console -> Authentication."
      );
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/students/${encodeURIComponent(id)}/reset-password`,
          { method: "POST", body: JSON.stringify({ newPassword }) },
          "admin"
        ),
      () => localFallback.resetStudentPasswordAdmin(id, newPassword)
    );
  },

  deleteStudentAdmin: async (id: string) => {
    if (isFirebaseSessionActive("admin")) {
      await fbCall(() => fbDeleteStudentAdmin(id));
      return { success: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/students/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteStudentAdmin(id)
    );
  },

  getPasswordResets: async () => {
    if (isFirebaseSessionActive("admin")) {
      const requests = await fbGetPasswordResets();
      return { success: true, requests };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; requests: PasswordResetRequest[] }>(
          "/api/admin/password-resets",
          { method: "GET" },
          "admin"
        ),
      () => localFallback.getPasswordResets()
    );
  },

  resolvePasswordReset: async (id: string) => {
    if (isFirebaseSessionActive("admin")) {
      await fbCall(() => fbResolvePasswordReset(id));
      return { success: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/password-resets/${encodeURIComponent(id)}/resolve`,
          { method: "POST" },
          "admin"
        ),
      () => localFallback.resolvePasswordReset(id)
    );
  },

  getAdminCourses: async () => {
    if (isFirebaseSessionActive("admin")) {
      const courses = await fbCall(() => fbGetAdminCourses());
      return { success: true, courses };
    }
    return withFallback(
      () => requestJson<{ success: boolean; courses: Course[] }>("/api/courses", { method: "GET" }, "admin"),
      () => localFallback.getAdminCourses()
    );
  },

  createCourse: async (course: Partial<Course>) => {
    if (isFirebaseSessionActive("admin")) {
      const saved = await fbCall(() => fbSaveCourse(course as Course));
      return { success: true, course: saved };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; course: Course }>(
          "/api/admin/courses",
          { method: "POST", body: JSON.stringify(course) },
          "admin"
        ),
      () => localFallback.createCourse(course)
    );
  },

  updateCourse: async (id: string, course: Partial<Course>) => {
    if (isFirebaseSessionActive("admin")) {
      const saved = await fbCall(() => fbSaveCourse({ ...(course as Course), id }));
      return { success: true, course: saved };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; course: Course }>(
          `/api/admin/courses/${encodeURIComponent(id)}`,
          { method: "PUT", body: JSON.stringify(course) },
          "admin"
        ),
      () => localFallback.updateCourse(id, course)
    );
  },

  deleteCourse: async (id: string) => {
    if (isFirebaseSessionActive("admin")) {
      await fbCall(() => fbDeleteCourse(id));
      return { success: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/courses/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteCourse(id)
    );
  },

  deleteEnrollment: async (id: string) => {
    if (isFirebaseSessionActive("admin")) {
      await fbCall(() => fbDeleteEnrollment(id));
      return { success: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/enrollments/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteEnrollment(id)
    );
  },

  getAdminMockTests: async () => {
    if (isFirebaseSessionActive("admin")) {
      const mockTests = await fbCall(() => fbGetAdminMockTests());
      return { success: true, mockTests };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; mockTests: PlatformMockTest[] }>(
          "/api/mock-tests",
          { method: "GET" },
          "admin"
        ),
      () => localFallback.getAdminMockTests()
    );
  },

  createMockTest: async (test: Partial<PlatformMockTest>) => {
    if (isFirebaseSessionActive("admin")) {
      const mockTest = await fbCall(() => fbSaveMockTest(test as PlatformMockTest));
      return { success: true, mockTest };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; mockTest: PlatformMockTest }>(
          "/api/admin/mock-tests",
          { method: "POST", body: JSON.stringify(test) },
          "admin"
        ),
      () => localFallback.createMockTest(test)
    );
  },

  updateMockTest: async (id: string, test: Partial<PlatformMockTest>) => {
    if (isFirebaseSessionActive("admin")) {
      const mockTest = await fbCall(() => fbSaveMockTest({ ...(test as PlatformMockTest), id }));
      return { success: true, mockTest };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; mockTest: PlatformMockTest }>(
          `/api/admin/mock-tests/${encodeURIComponent(id)}`,
          { method: "PUT", body: JSON.stringify(test) },
          "admin"
        ),
      () => localFallback.updateMockTest(id, test)
    );
  },

  deleteMockTest: async (id: string) => {
    if (isFirebaseSessionActive("admin")) {
      await fbCall(() => fbDeleteMockTest(id));
      return { success: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/mock-tests/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteMockTest(id)
    );
  },

  addQuestionAdmin: async (q: Partial<PlatformQuestion>) => {
    if (isFirebaseSessionActive("admin")) {
      const question = await fbCall(() => fbAddQuestion(q));
      return { success: true, question };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; question: PlatformQuestion }>(
          "/api/admin/questions",
          { method: "POST", body: JSON.stringify(q) },
          "admin"
        ),
      () => localFallback.addQuestionAdmin(q)
    );
  },

  deleteQuestionAdmin: async (id: string) => {
    if (isFirebaseSessionActive("admin")) {
      await fbCall(() => fbDeleteQuestion(id));
      return { success: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/questions/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteQuestionAdmin(id)
    );
  },

  createNoteAdmin: async (note: Partial<StudyNote>) => {
    if (isFirebaseSessionActive("admin")) {
      const saved = await fbCall(() => fbSaveNote(note));
      return { success: true, note: saved };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; note: StudyNote }>(
          "/api/admin/notes",
          { method: "POST", body: JSON.stringify(note) },
          "admin"
        ),
      () => localFallback.createNoteAdmin(note)
    );
  },

  updateNoteAdmin: async (id: string, note: Partial<StudyNote>) => {
    if (isFirebaseSessionActive("admin")) {
      const saved = await fbCall(() => fbSaveNote({ ...note, id }));
      return { success: true, note: saved };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; note: StudyNote }>(
          `/api/admin/notes/${encodeURIComponent(id)}`,
          { method: "PUT", body: JSON.stringify(note) },
          "admin"
        ),
      () => localFallback.updateNoteAdmin(id, note)
    );
  },

  deleteNoteAdmin: async (id: string) => {
    if (isFirebaseSessionActive("admin")) {
      await fbCall(() => fbDeleteNote(id));
      return { success: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/notes/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteNoteAdmin(id)
    );
  },

  createAnnouncement: async (payload: { title: string; message: string; audience: string }) => {
    if (isFirebaseSessionActive("admin")) {
      const announcement = await fbCall(() => fbCreateAnnouncement(payload));
      return { success: true, announcement };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean; announcement: Announcement }>(
          "/api/admin/announcements",
          { method: "POST", body: JSON.stringify(payload) },
          "admin"
        ),
      () => localFallback.createAnnouncement(payload)
    );
  },

  deleteAnnouncement: async (id: string) => {
    if (isFirebaseSessionActive("admin")) {
      await fbCall(() => fbDeleteAnnouncement(id));
      return { success: true };
    }
    return withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/announcements/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteAnnouncement(id)
    );
  },

  syncToFirebase: async (forceFull = true) => {
    if (!isFirebaseSessionActive("admin")) {
      return { success: false, syncedItems: 0 };
    }
    const res = await fbCall(() => fbSyncPlatformDataToFirebase({ forceFull }));
    return { success: true, syncedItems: res.syncedItems };
  },
};
