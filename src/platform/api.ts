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
  return token ? { Authorization: `Bearer ${token}` } : {};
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
  // Detect static SPA deployments (e.g. Vercel static build) where /api/* returns 404 or index.html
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

export const platformApi = {
  // Public
  getPublicCatalog: () =>
    withFallback(
      () => requestJson<PublicCatalog & { success: boolean }>("/api/public/catalog", { method: "GET" }),
      () => localFallback.getPublicCatalog()
    ),

  getMockTestQuestions: (testId: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; questions: PlatformQuestion[] }>(
          `/api/mock-tests/${encodeURIComponent(testId)}/questions`,
          { method: "GET" }
        ),
      () => localFallback.getMockTestQuestions(testId)
    ),

  getNoteById: (noteId: string) =>
    withFallback(
      () => requestJson<{ success: boolean; note: StudyNote }>(`/api/notes/${encodeURIComponent(noteId)}`),
      () => localFallback.getNoteById(noteId)
    ),

  // Student Auth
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

  requestPasswordReset: (mobile: string, note?: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; message: string }>("/api/students/forgot-password", {
          method: "POST",
          body: JSON.stringify({ mobile, note }),
        }),
      () => localFallback.requestPasswordReset(mobile, note)
    ),

  updateStudentProfile: (payload: {
    name: string;
    email?: string;
    className?: string;
    examTarget: string;
  }) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; student: PlatformStudent }>(
          "/api/students/profile",
          { method: "PUT", body: JSON.stringify(payload) },
          "student"
        ),
      () => localFallback.updateStudentProfile(studentCache?.id || "", payload)
    ),

  changeStudentPassword: (currentPassword: string, newPassword: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean }>(
          "/api/students/change-password",
          { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) },
          "student"
        ),
      () => localFallback.changeStudentPassword(studentCache?.id || "", currentPassword, newPassword)
    ),

  deleteSelfAccount: (mobile: string, password: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; deleted: boolean }>("/api/students/delete-self", {
          method: "POST",
          body: JSON.stringify({ mobile, password }),
        }),
      () => localFallback.deleteSelfAccount(mobile, password)
    ),

  // Enrollments, Attempts, Bookmarks
  getEnrollments: () =>
    withFallback(
      () =>
        requestJson<{ success: boolean; enrollments: Enrollment[] }>(
          "/api/enrollments",
          { method: "GET" },
          "any"
        ),
      () => localFallback.getEnrollments(adminToken ? undefined : studentCache?.id)
    ),

  enrollInCourse: (courseId: string, studentId?: string, studentMobile?: string) =>
    withFallback(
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
    ),

  getAttempts: () =>
    withFallback(
      () =>
        requestJson<{ success: boolean; attempts: TestAttempt[] }>(
          "/api/attempts",
          { method: "GET" },
          "any"
        ),
      () => localFallback.getAttempts(adminToken ? undefined : studentCache?.id)
    ),

  saveAttempt: (attempt: Partial<TestAttempt>) =>
    withFallback(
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
    ),

  getBookmarks: () =>
    withFallback(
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
    ),

  toggleBookmark: (item: {
    itemId: string;
    itemType: "note" | "question";
    title: string;
    meta: string;
  }) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; bookmarked: boolean }>(
          "/api/bookmarks/toggle",
          { method: "POST", body: JSON.stringify(item) },
          "student"
        ),
      () => localFallback.toggleBookmark(studentCache?.id || "guest", item)
    ),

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

  logoutAdmin: () =>
    withFallback(
      () => requestJson<{ success: boolean }>("/api/admin/logout", { method: "POST" }, "admin"),
      () => ({ success: true })
    ),

  changeAdminPassword: (currentPassword: string, newPassword: string) =>
    requestJson<{ success: boolean }>(
      "/api/admin/change-password",
      { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) },
      "admin"
    ),

  // Admin Resources
  getAdminAnalytics: () =>
    withFallback(
      () =>
        requestJson<{ success: boolean; analytics: AdminAnalyticsOverview }>(
          "/api/admin/analytics",
          { method: "GET" },
          "admin"
        ),
      () => localFallback.getAdminAnalytics()
    ),

  getAdminStudents: () =>
    withFallback(
      () =>
        requestJson<{ success: boolean; students: PlatformStudent[] }>(
          "/api/students",
          { method: "GET" },
          "admin"
        ),
      () => localFallback.getAdminStudents()
    ),

  saveStudentAdmin: (student: Partial<PlatformStudent> & { password?: string }) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; students: PlatformStudent[] }>(
          "/api/students",
          { method: "POST", body: JSON.stringify({ student }) },
          "admin"
        ),
      () => localFallback.saveStudentAdmin(student)
    ),

  toggleStudentActive: (id: string, isActive: boolean) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; student: PlatformStudent }>(
          `/api/admin/students/${encodeURIComponent(id)}/toggle-active`,
          { method: "POST", body: JSON.stringify({ isActive }) },
          "admin"
        ),
      () => localFallback.toggleStudentActive(id, isActive)
    ),

  resetStudentPasswordAdmin: (id: string, newPassword: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/students/${encodeURIComponent(id)}/reset-password`,
          { method: "POST", body: JSON.stringify({ newPassword }) },
          "admin"
        ),
      () => localFallback.resetStudentPasswordAdmin(id, newPassword)
    ),

  deleteStudentAdmin: (id: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/students/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteStudentAdmin(id)
    ),

  getPasswordResets: () =>
    withFallback(
      () =>
        requestJson<{ success: boolean; requests: PasswordResetRequest[] }>(
          "/api/admin/password-resets",
          { method: "GET" },
          "admin"
        ),
      () => localFallback.getPasswordResets()
    ),

  resolvePasswordReset: (id: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/password-resets/${encodeURIComponent(id)}/resolve`,
          { method: "POST" },
          "admin"
        ),
      () => localFallback.resolvePasswordReset(id)
    ),

  getAdminCourses: () =>
    withFallback(
      () => requestJson<{ success: boolean; courses: Course[] }>("/api/courses", { method: "GET" }, "admin"),
      () => localFallback.getAdminCourses()
    ),

  createCourse: (course: Partial<Course>) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; course: Course }>(
          "/api/admin/courses",
          { method: "POST", body: JSON.stringify(course) },
          "admin"
        ),
      () => localFallback.createCourse(course)
    ),

  updateCourse: (id: string, course: Partial<Course>) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; course: Course }>(
          `/api/admin/courses/${encodeURIComponent(id)}`,
          { method: "PUT", body: JSON.stringify(course) },
          "admin"
        ),
      () => localFallback.updateCourse(id, course)
    ),

  deleteCourse: (id: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/courses/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteCourse(id)
    ),

  deleteEnrollment: (id: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/enrollments/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteEnrollment(id)
    ),

  getAdminMockTests: () =>
    withFallback(
      () =>
        requestJson<{ success: boolean; mockTests: PlatformMockTest[] }>(
          "/api/mock-tests",
          { method: "GET" },
          "admin"
        ),
      () => localFallback.getAdminMockTests()
    ),

  createMockTest: (test: Partial<PlatformMockTest>) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; mockTest: PlatformMockTest }>(
          "/api/admin/mock-tests",
          { method: "POST", body: JSON.stringify(test) },
          "admin"
        ),
      () => localFallback.createMockTest(test)
    ),

  updateMockTest: (id: string, test: Partial<PlatformMockTest>) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; mockTest: PlatformMockTest }>(
          `/api/admin/mock-tests/${encodeURIComponent(id)}`,
          { method: "PUT", body: JSON.stringify(test) },
          "admin"
        ),
      () => localFallback.updateMockTest(id, test)
    ),

  deleteMockTest: (id: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/mock-tests/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteMockTest(id)
    ),

  addQuestionAdmin: (q: Partial<PlatformQuestion>) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; question: PlatformQuestion }>(
          "/api/admin/questions",
          { method: "POST", body: JSON.stringify(q) },
          "admin"
        ),
      () => localFallback.addQuestionAdmin(q)
    ),

  deleteQuestionAdmin: (id: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/questions/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteQuestionAdmin(id)
    ),

  createNoteAdmin: (note: Partial<StudyNote>) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; note: StudyNote }>(
          "/api/admin/notes",
          { method: "POST", body: JSON.stringify(note) },
          "admin"
        ),
      () => localFallback.createNoteAdmin(note)
    ),

  updateNoteAdmin: (id: string, note: Partial<StudyNote>) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; note: StudyNote }>(
          `/api/admin/notes/${encodeURIComponent(id)}`,
          { method: "PUT", body: JSON.stringify(note) },
          "admin"
        ),
      () => localFallback.updateNoteAdmin(id, note)
    ),

  deleteNoteAdmin: (id: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/notes/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteNoteAdmin(id)
    ),

  createAnnouncement: (payload: { title: string; message: string; audience: string }) =>
    withFallback(
      () =>
        requestJson<{ success: boolean; announcement: Announcement }>(
          "/api/admin/announcements",
          { method: "POST", body: JSON.stringify(payload) },
          "admin"
        ),
      () => localFallback.createAnnouncement(payload)
    ),

  deleteAnnouncement: (id: string) =>
    withFallback(
      () =>
        requestJson<{ success: boolean }>(
          `/api/admin/announcements/${encodeURIComponent(id)}`,
          { method: "DELETE" },
          "admin"
        ),
      () => localFallback.deleteAnnouncement(id)
    ),
};
