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

const STUDENT_SESSION_KEY = "mm_student_session_v1";
const DRAFT_ATTEMPT_PREFIX = "mm_draft_attempt_";

let studentToken: string | null = null;
let adminToken: string | null = null;

export function getStudentToken(): string | null {
  return studentToken;
}

export function getAdminToken(): string | null {
  return adminToken;
}

export function setStudentSession(token: string | null, student: PlatformStudent | null): void {
  studentToken = token;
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

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  role: "student" | "admin" | "any" = "any"
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(role),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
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
    requestJson<PublicCatalog & { success: boolean }>("/api/public/catalog", { method: "GET" }),

  getMockTestQuestions: (testId: string) =>
    requestJson<{ success: boolean; questions: PlatformQuestion[] }>(
      `/api/mock-tests/${encodeURIComponent(testId)}/questions`,
      { method: "GET" }
    ),

  getNoteById: (noteId: string) =>
    requestJson<{ success: boolean; note: StudyNote }>(`/api/notes/${encodeURIComponent(noteId)}`),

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
    requestJson<{ success: boolean; token: string; student: PlatformStudent }>(
      "/api/students/register",
      { method: "POST", body: JSON.stringify(payload) }
    ),

  loginStudent: (mobile: string, password: string) =>
    requestJson<{ success: boolean; token: string; student: PlatformStudent }>(
      "/api/students/login",
      { method: "POST", body: JSON.stringify({ mobile, password }) }
    ),

  requestPasswordReset: (mobile: string, note?: string) =>
    requestJson<{ success: boolean; message: string }>("/api/students/forgot-password", {
      method: "POST",
      body: JSON.stringify({ mobile, note }),
    }),

  updateStudentProfile: (payload: {
    name: string;
    email?: string;
    className?: string;
    examTarget: string;
  }) =>
    requestJson<{ success: boolean; student: PlatformStudent }>(
      "/api/students/profile",
      { method: "PUT", body: JSON.stringify(payload) },
      "student"
    ),

  changeStudentPassword: (currentPassword: string, newPassword: string) =>
    requestJson<{ success: boolean }>(
      "/api/students/change-password",
      { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) },
      "student"
    ),

  deleteSelfAccount: (mobile: string, password: string) =>
    requestJson<{ success: boolean; deleted: boolean }>("/api/students/delete-self", {
      method: "POST",
      body: JSON.stringify({ mobile, password }),
    }),

  // Enrollments, Attempts, Bookmarks
  getEnrollments: () =>
    requestJson<{ success: boolean; enrollments: Enrollment[] }>(
      "/api/enrollments",
      { method: "GET" },
      "any"
    ),

  enrollInCourse: (courseId: string, studentId?: string, studentMobile?: string) =>
    requestJson<{ success: boolean; enrollment: Enrollment }>(
      "/api/enrollments",
      { method: "POST", body: JSON.stringify({ courseId, studentId, studentMobile }) },
      "any"
    ),

  getAttempts: () =>
    requestJson<{ success: boolean; attempts: TestAttempt[] }>(
      "/api/attempts",
      { method: "GET" },
      "any"
    ),

  saveAttempt: (attempt: Partial<TestAttempt>) =>
    requestJson<{ success: boolean; attempt: TestAttempt }>(
      "/api/attempts/save",
      { method: "POST", body: JSON.stringify({ attempt }) },
      "student"
    ),

  getBookmarks: () =>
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

  toggleBookmark: (item: {
    itemId: string;
    itemType: "note" | "question";
    title: string;
    meta: string;
  }) =>
    requestJson<{ success: boolean; bookmarked: boolean }>(
      "/api/bookmarks/toggle",
      { method: "POST", body: JSON.stringify(item) },
      "student"
    ),

  // Admin Auth
  getAdminStatus: () =>
    requestJson<{
      configured: boolean;
      source: "env" | "claimed" | "none";
      authenticated: boolean;
      admin: PlatformAdmin | null;
    }>("/api/admin/status", { method: "GET" }, "admin"),

  setupAdmin: (name: string, email: string, passcode: string) =>
    requestJson<{ success: boolean; token: string; admin: PlatformAdmin }>("/api/admin/setup", {
      method: "POST",
      body: JSON.stringify({ name, email, passcode }),
    }),

  loginAdmin: (passcode: string) =>
    requestJson<{ success: boolean; token: string; admin: PlatformAdmin }>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ passcode }),
    }),

  logoutAdmin: () =>
    requestJson<{ success: boolean }>("/api/admin/logout", { method: "POST" }, "admin"),

  // Admin Resources
  getAdminAnalytics: () =>
    requestJson<{ success: boolean; analytics: AdminAnalyticsOverview }>(
      "/api/admin/analytics",
      { method: "GET" },
      "admin"
    ),

  getAdminStudents: () =>
    requestJson<{ success: boolean; students: PlatformStudent[] }>(
      "/api/students",
      { method: "GET" },
      "admin"
    ),

  saveStudentAdmin: (student: Partial<PlatformStudent> & { password?: string }) =>
    requestJson<{ success: boolean; students: PlatformStudent[] }>(
      "/api/students",
      { method: "POST", body: JSON.stringify({ student }) },
      "admin"
    ),

  toggleStudentActive: (id: string, isActive: boolean) =>
    requestJson<{ success: boolean; student: PlatformStudent }>(
      `/api/admin/students/${encodeURIComponent(id)}/toggle-active`,
      { method: "POST", body: JSON.stringify({ isActive }) },
      "admin"
    ),

  resetStudentPasswordAdmin: (id: string, newPassword: string) =>
    requestJson<{ success: boolean }>(
      `/api/admin/students/${encodeURIComponent(id)}/reset-password`,
      { method: "POST", body: JSON.stringify({ newPassword }) },
      "admin"
    ),

  deleteStudentAdmin: (id: string) =>
    requestJson<{ success: boolean }>(
      `/api/students/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      "admin"
    ),

  getPasswordResets: () =>
    requestJson<{ success: boolean; requests: PasswordResetRequest[] }>(
      "/api/admin/password-resets",
      { method: "GET" },
      "admin"
    ),

  resolvePasswordReset: (id: string) =>
    requestJson<{ success: boolean }>(
      `/api/admin/password-resets/${encodeURIComponent(id)}/resolve`,
      { method: "POST" },
      "admin"
    ),

  getAdminCourses: () =>
    requestJson<{ success: boolean; courses: Course[] }>("/api/courses", { method: "GET" }, "admin"),

  createCourse: (course: Partial<Course>) =>
    requestJson<{ success: boolean; course: Course }>(
      "/api/admin/courses",
      { method: "POST", body: JSON.stringify(course) },
      "admin"
    ),

  updateCourse: (id: string, course: Partial<Course>) =>
    requestJson<{ success: boolean; course: Course }>(
      `/api/admin/courses/${encodeURIComponent(id)}`,
      { method: "PUT", body: JSON.stringify(course) },
      "admin"
    ),

  deleteCourse: (id: string) =>
    requestJson<{ success: boolean }>(
      `/api/admin/courses/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      "admin"
    ),

  deleteEnrollment: (id: string) =>
    requestJson<{ success: boolean }>(
      `/api/admin/enrollments/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      "admin"
    ),

  getAdminMockTests: () =>
    requestJson<{ success: boolean; mockTests: PlatformMockTest[] }>(
      "/api/mock-tests",
      { method: "GET" },
      "admin"
    ),

  createMockTest: (test: Partial<PlatformMockTest>) =>
    requestJson<{ success: boolean; mockTest: PlatformMockTest }>(
      "/api/admin/mock-tests",
      { method: "POST", body: JSON.stringify(test) },
      "admin"
    ),

  updateMockTest: (id: string, test: Partial<PlatformMockTest>) =>
    requestJson<{ success: boolean; mockTest: PlatformMockTest }>(
      `/api/admin/mock-tests/${encodeURIComponent(id)}`,
      { method: "PUT", body: JSON.stringify(test) },
      "admin"
    ),

  deleteMockTest: (id: string) =>
    requestJson<{ success: boolean }>(
      `/api/admin/mock-tests/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      "admin"
    ),

  addQuestionAdmin: (q: Partial<PlatformQuestion>) =>
    requestJson<{ success: boolean; question: PlatformQuestion }>(
      "/api/admin/questions",
      { method: "POST", body: JSON.stringify(q) },
      "admin"
    ),

  deleteQuestionAdmin: (id: string) =>
    requestJson<{ success: boolean }>(
      `/api/admin/questions/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      "admin"
    ),

  createNoteAdmin: (note: Partial<StudyNote>) =>
    requestJson<{ success: boolean; note: StudyNote }>(
      "/api/admin/notes",
      { method: "POST", body: JSON.stringify(note) },
      "admin"
    ),

  updateNoteAdmin: (id: string, note: Partial<StudyNote>) =>
    requestJson<{ success: boolean; note: StudyNote }>(
      `/api/admin/notes/${encodeURIComponent(id)}`,
      { method: "PUT", body: JSON.stringify(note) },
      "admin"
    ),

  deleteNoteAdmin: (id: string) =>
    requestJson<{ success: boolean }>(
      `/api/admin/notes/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      "admin"
    ),

  createAnnouncement: (payload: { title: string; message: string; audience: string }) =>
    requestJson<{ success: boolean; announcement: Announcement }>(
      "/api/admin/announcements",
      { method: "POST", body: JSON.stringify(payload) },
      "admin"
    ),

  deleteAnnouncement: (id: string) =>
    requestJson<{ success: boolean }>(
      `/api/admin/announcements/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      "admin"
    ),
};
