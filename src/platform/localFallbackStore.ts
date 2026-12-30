import {
  AdminAnalyticsOverview,
  Announcement,
  Course,
  Enrollment,
  ExamCategory,
  PasswordResetRequest,
  PlatformAdmin,
  PlatformMockTest,
  PlatformQuestion,
  PlatformStudent,
  PublicCatalog,
  StudyNote,
  TestAttempt,
} from "./types";

const STORAGE_KEYS = {
  students: "mm_static_students_v1",
  admin: "mm_static_admin_v1",
  courses: "mm_static_courses_v1",
  enrollments: "mm_static_enrollments_v1",
  mockTests: "mm_static_tests_v1",
  questions: "mm_static_questions_v1",
  attempts: "mm_static_attempts_v1",
  notes: "mm_static_notes_v1",
  bookmarks: "mm_static_bookmarks_v1",
  announcements: "mm_static_announcements_v1",
  resets: "mm_static_resets_v1",
};

interface StoredStudent extends PlatformStudent {
  passwordHash: string;
}

interface StoredAdmin extends PlatformAdmin {
  passcodeHash: string;
}

interface StoredBookmark {
  id: string;
  userId: string;
  itemId: string;
  itemType: "note" | "question";
  title: string;
  meta: string;
  createdAt: number;
}

function readList<T>(key: string, fallback: T[] = []): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeList<T>(key: string, list: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {}
}

function readObj<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeObj<T>(key: string, obj: T | null): void {
  try {
    if (obj === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(obj));
  } catch {}
}

function randomHex(bytes = 12): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

function safeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${randomHex(4)}`;
}

async function hashPassword(plain: string, existingSalt?: string): Promise<string> {
  const salt = existingSalt || randomHex(16);
  const enc = new TextEncoder().encode(`${salt}:${plain}`);
  const digest = await crypto.subtle.digest("SHA-256", enc);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return `sha256:${salt}:${hex}`;
}

async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  if (!plain || !stored || !stored.startsWith("sha256:")) return false;
  const parts = stored.split(":");
  if (parts.length !== 3) return false;
  const expected = await hashPassword(plain, parts[1]);
  return expected === stored;
}

function normalizeExam(exam?: string): ExamCategory {
  const s = String(exam || "").toUpperCase();
  if (s.includes("NEET")) return "NEET";
  if (s.includes("JEE")) return "JEE";
  if (s === "11TH") return "11th";
  if (s === "12TH") return "12th";
  return "MHT-CET";
}

function sanitizeStudent(s: StoredStudent): PlatformStudent {
  const { passwordHash: _omit, ...rest } = s;
  return rest;
}

function sanitizeAdmin(a: StoredAdmin): PlatformAdmin {
  const { passcodeHash: _omit, ...rest } = a;
  return rest;
}

function ensureSeedCourses(): Course[] {
  const existing = readList<Course>(STORAGE_KEYS.courses);
  if (existing.length > 0) return existing;
  const now = Date.now();
  const seeded: Course[] = [
    {
      id: "course_mhtcet_pcm",
      title: "MHT-CET PCM Complete Batch",
      examCategory: "MHT-CET",
      batchName: "Target Engineering 2026",
      description:
        "Structured Physics, Chemistry, and Mathematics preparation tailored to the Maharashtra CET Cell syllabus with chapter-wise notes, daily MCQs, and full-length mock tests.",
      subjects: ["Physics", "Chemistry", "Mathematics"],
      fee: 29,
      durationLabel: "Full Academic Year",
      totalLessons: 96,
      totalTests: 25,
      instructor: "Mi Marathiwala Faculty",
      isPublished: true,
      createdAt: now - 30 * 86400000,
    },
    {
      id: "course_mhtcet_pcb",
      title: "MHT-CET PCB Pharmacy & Agri Batch",
      examCategory: "MHT-CET",
      batchName: "Target Pharmacy 2026",
      description:
        "Complete Physics, Chemistry, and Biology coverage for Pharmacy and Agriculture entrance aspirants with rapid revision sheets and high-yield PYQs.",
      subjects: ["Physics", "Chemistry", "Biology"],
      fee: 29,
      durationLabel: "Full Academic Year",
      totalLessons: 92,
      totalTests: 22,
      instructor: "Mi Marathiwala Faculty",
      isPublished: true,
      createdAt: now - 28 * 86400000,
    },
    {
      id: "course_neet_ug",
      title: "NEET UG Medical Foundation & Test Series",
      examCategory: "NEET",
      batchName: "MBBS Target Batch",
      description:
        "NCERT-aligned Biology, Physics, and Chemistry preparation featuring 180-question full mocks, accuracy tracking, and step-by-step error analysis.",
      subjects: ["Biology", "Physics", "Chemistry"],
      fee: 49,
      durationLabel: "Full Academic Year",
      totalLessons: 110,
      totalTests: 20,
      instructor: "Mi Marathiwala Faculty",
      isPublished: true,
      createdAt: now - 25 * 86400000,
    },
    {
      id: "course_jee_main",
      title: "JEE Main Concept & Speed Program",
      examCategory: "JEE",
      batchName: "NIT / IIIT Target Batch",
      description:
        "Deep conceptual clarity and numerical problem-solving drills for JEE Main Physics, Chemistry, and Mathematics with timed mock practice.",
      subjects: ["Physics", "Chemistry", "Mathematics"],
      fee: 49,
      durationLabel: "Full Academic Year",
      totalLessons: 105,
      totalTests: 18,
      instructor: "Mi Marathiwala Faculty",
      isPublished: true,
      createdAt: now - 20 * 86400000,
    },
    {
      id: "course_11_12_boards",
      title: "11th & 12th Standard Science Mastery",
      examCategory: "12th",
      batchName: "HSC Board + CET Bridge",
      description:
        "Board-aligned theory chapters, formula booklets, solved examples, and conceptual checkpoints bridging 11th and 12th Standard smoothly.",
      subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
      fee: 29,
      durationLabel: "Annual Access",
      totalLessons: 88,
      totalTests: 16,
      instructor: "Mi Marathiwala Faculty",
      isPublished: true,
      createdAt: now - 14 * 86400000,
    },
  ];
  writeList(STORAGE_KEYS.courses, seeded);
  return seeded;
}

function ensureSeedAnnouncements(): Announcement[] {
  const existing = readList<Announcement>(STORAGE_KEYS.announcements);
  if (existing.length > 0) return existing;
  const seeded: Announcement[] = [
    {
      id: "ann_welcome",
      title: "Welcome to Mi Marathiwala Classes",
      message:
        "Explore structured courses, auto-saved mock tests with analytics, and chapter-wise study notes across Physics, Chemistry, Mathematics, and Biology.",
      audience: "all",
      createdBy: "Mi Marathiwala Classes",
      createdAt: Date.now() - 3600000,
    },
  ];
  writeList(STORAGE_KEYS.announcements, seeded);
  return seeded;
}

export const localFallback = {
  getPublicCatalog(): PublicCatalog & { success: boolean } {
    const courses = ensureSeedCourses().filter((c) => c.isPublished !== false);
    const mockTests = readList<PlatformMockTest>(STORAGE_KEYS.mockTests).filter(
      (t) => t.isPublished !== false
    );
    const rawNotes = readList<StudyNote>(STORAGE_KEYS.notes);
    const notes = rawNotes.map(({ pdfDataUrl: _p, ...meta }) => meta);
    const announcements = ensureSeedAnnouncements();
    const students = readList<StoredStudent>(STORAGE_KEYS.students);
    const attempts = readList<TestAttempt>(STORAGE_KEYS.attempts).filter(
      (a) => a.status === "submitted"
    );
    const leaderboard = attempts
      .sort((a, b) => (b.accuracy || 0) - (a.accuracy || 0))
      .slice(0, 12)
      .map((a) => ({
        name: a.studentName,
        exam: a.exam,
        testTitle: a.testTitle,
        score: a.score,
        totalMarks: a.totalMarks,
        accuracy: a.accuracy,
        submittedAt: a.submittedAt || a.updatedAt,
      }));
    return {
      success: true,
      courses,
      mockTests,
      notes,
      announcements,
      leaderboard,
      stats: {
        totalStudents: students.length,
        totalCourses: courses.length,
        totalMockTests: mockTests.length,
        totalNotes: rawNotes.length,
      },
    };
  },

  getMockTestQuestions(testId: string) {
    const questions = readList<PlatformQuestion>(STORAGE_KEYS.questions).filter(
      (q) => q.testId === testId
    );
    return { success: true, questions };
  },

  getNoteById(noteId: string) {
    const note = readList<StudyNote>(STORAGE_KEYS.notes).find((n) => n.id === noteId);
    if (!note) throw new Error("Note not found.");
    return { success: true, note };
  },

  // Admin auth (disabled in static-only browser mode for security)
  getAdminStatus() {
    return {
      configured: false,
      source: "none" as const,
      setupAllowed: false,
      authenticated: false,
      admin: null as PlatformAdmin | null,
      staticMode: true,
    };
  },

  async setupAdmin(_name: string, _email: string, _passcode: string, _setupToken?: string) {
    throw new Error(
      "Admin setup is disabled on static hosts for security. Run the backend server with ADMIN_EMAIL and ADMIN_PASSCODE configured in environment Secrets."
    );
    return { success: false, token: "", admin: { id: "", name: "", email: "", role: "admin" as const, createdAt: 0 } };
  },

  async loginAdmin(_email: string, _passcode: string) {
    throw new Error(
      "Admin login requires the secure backend server (set ADMIN_EMAIL and ADMIN_PASSCODE in server Secrets)."
    );
    return { success: false, token: "", admin: { id: "", name: "", email: "", role: "admin" as const, createdAt: 0 } };
  },

  // Student auth
  async registerStudent(payload: {
    name: string;
    mobile: string;
    email?: string;
    password: string;
    examTarget: string;
    className?: string;
    consentAccepted: boolean;
    parentalConsent?: boolean;
  }) {
    const digits = String(payload.mobile || "").replace(/\D/g, "").slice(-10);
    if (!payload.name.trim() || digits.length !== 10) {
      throw new Error("Please enter a valid full name and 10-digit mobile number.");
    }
    if (payload.password.trim().length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }
    if (!payload.consentAccepted) {
      throw new Error("Please accept the Privacy Policy and Terms to register.");
    }
    const list = readList<StoredStudent>(STORAGE_KEYS.students);
    if (list.some((s) => s.mobile === digits)) {
      throw new Error("This mobile number is already registered. Please sign in.");
    }
    const record: StoredStudent = {
      id: safeId("student"),
      name: payload.name.trim(),
      mobile: digits,
      email: payload.email?.trim() || undefined,
      role: "student",
      examTarget: normalizeExam(payload.examTarget),
      className: payload.className?.trim() || "12th Standard",
      isActive: true,
      isApproved: false,
      paymentStatus: "unpaid",
      passwordHash: await hashPassword(payload.password.trim()),
      registeredAt: Date.now(),
      lastLoginAt: Date.now(),
      consentAcceptedAt: Date.now(),
      parentalConsent: Boolean(payload.parentalConsent),
    };
    list.unshift(record);
    writeList(STORAGE_KEYS.students, list);
    return {
      success: true,
      token: `local_student_${record.id}`,
      student: sanitizeStudent(record),
    };
  },

  async loginStudent(mobile: string, password: string) {
    const digits = String(mobile || "").replace(/\D/g, "").slice(-10);
    const list = readList<StoredStudent>(STORAGE_KEYS.students);
    const idx = list.findIndex((s) => s.mobile === digits);
    if (idx < 0) {
      throw new Error("No student account found with this mobile number.");
    }
    if (list[idx].isActive === false) {
      throw new Error("Your account is currently deactivated. Please contact the administrator.");
    }
    const ok = await verifyPassword(password.trim(), list[idx].passwordHash);
    if (!ok) {
      throw new Error("Incorrect password. Please try again.");
    }
    list[idx] = { ...list[idx], lastLoginAt: Date.now() };
    writeList(STORAGE_KEYS.students, list);
    return {
      success: true,
      token: `local_student_${list[idx].id}`,
      student: sanitizeStudent(list[idx]),
    };
  },

  getStudentProfile(id: string) {
    const list = readList<StoredStudent>(STORAGE_KEYS.students);
    const found = list.find((s) => s.id === id);
    if (!found) throw new Error("Student not found");
    return sanitizeStudent(found);
  },

  requestPasswordReset(mobile: string, note?: string) {
    const digits = String(mobile || "").replace(/\D/g, "").slice(-10);
    const list = readList<PasswordResetRequest>(STORAGE_KEYS.resets);
    const student = readList<StoredStudent>(STORAGE_KEYS.students).find((s) => s.mobile === digits);
    list.unshift({
      id: safeId("pwr"),
      mobile: digits,
      name: student?.name || "Visitor",
      note,
      status: "pending",
      requestedAt: Date.now(),
    });
    writeList(STORAGE_KEYS.resets, list);
    return {
      success: true,
      message:
        "Password reset request saved locally. Contact +91 93072 20454 if your account is on the live server.",
    };
  },

  updateStudentProfile(
    studentId: string,
    payload: { name: string; email?: string; className?: string; examTarget: string }
  ) {
    const list = readList<StoredStudent>(STORAGE_KEYS.students);
    const idx = list.findIndex((s) => s.id === studentId);
    if (idx < 0) throw new Error("Student profile not found.");
    list[idx] = {
      ...list[idx],
      name: payload.name.trim(),
      email: payload.email?.trim() || undefined,
      className: payload.className?.trim(),
      examTarget: normalizeExam(payload.examTarget),
    };
    writeList(STORAGE_KEYS.students, list);
    return { success: true, student: sanitizeStudent(list[idx]) };
  },

  async changeStudentPassword(studentId: string, currentPassword: string, newPassword: string) {
    const list = readList<StoredStudent>(STORAGE_KEYS.students);
    const idx = list.findIndex((s) => s.id === studentId);
    if (idx < 0) throw new Error("Account not found.");
    const ok = await verifyPassword(currentPassword.trim(), list[idx].passwordHash);
    if (!ok) throw new Error("Current password is incorrect.");
    list[idx] = { ...list[idx], passwordHash: await hashPassword(newPassword.trim()) };
    writeList(STORAGE_KEYS.students, list);
    return { success: true };
  },

  async deleteSelfAccount(mobile: string, password: string) {
    const digits = String(mobile || "").replace(/\D/g, "").slice(-10);
    const list = readList<StoredStudent>(STORAGE_KEYS.students);
    const match = list.find((s) => s.mobile === digits);
    if (!match) return { success: true, deleted: false };
    const ok = await verifyPassword(password.trim(), match.passwordHash);
    if (!ok) throw new Error("Please confirm your current password.");
    writeList(
      STORAGE_KEYS.students,
      list.filter((s) => s.mobile !== digits)
    );
    return { success: true, deleted: true };
  },

  // Enrollments, attempts, bookmarks
  getEnrollments(studentId?: string) {
    const all = readList<Enrollment>(STORAGE_KEYS.enrollments);
    return {
      success: true,
      enrollments: studentId ? all.filter((e) => e.studentId === studentId) : all,
    };
  },

  enrollInCourse(courseId: string, studentId: string, studentMobile?: string) {
    const all = readList<Enrollment>(STORAGE_KEYS.enrollments);
    const existing = all.find((e) => e.courseId === courseId && e.studentId === studentId);
    if (existing) return { success: true, enrollment: existing };
    const enrollment: Enrollment = {
      id: safeId("enr"),
      studentId,
      studentMobile,
      courseId,
      enrolledAt: Date.now(),
      status: "active",
      progressPercent: 0,
    };
    all.unshift(enrollment);
    writeList(STORAGE_KEYS.enrollments, all);
    return { success: true, enrollment };
  },

  getAttempts(studentId?: string) {
    const all = readList<TestAttempt>(STORAGE_KEYS.attempts);
    return {
      success: true,
      attempts: studentId ? all.filter((a) => a.studentId === studentId) : all,
    };
  },

  saveAttempt(attempt: Partial<TestAttempt>, studentId: string, studentName: string) {
    const all = readList<TestAttempt>(STORAGE_KEYS.attempts);
    const id = String(attempt.id || safeId("att"));
    const idx = all.findIndex((a) => a.id === id);
    const record: TestAttempt = {
      id,
      testId: String(attempt.testId || ""),
      testTitle: String(attempt.testTitle || "Mock Test"),
      exam: normalizeExam(attempt.exam),
      studentId,
      studentName,
      status: attempt.status === "submitted" ? "submitted" : "in_progress",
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
      subjectBreakdown: attempt.subjectBreakdown,
      startedAt: attempt.startedAt || Date.now(),
      updatedAt: Date.now(),
      ...(attempt.status === "submitted" ? { submittedAt: Date.now() } : {}),
    };
    if (idx >= 0) all[idx] = record;
    else all.unshift(record);
    writeList(STORAGE_KEYS.attempts, all);
    return { success: true, attempt: record };
  },

  getBookmarks(userId: string) {
    const all = readList<StoredBookmark>(STORAGE_KEYS.bookmarks).filter((b) => b.userId === userId);
    return { success: true, bookmarks: all };
  },

  toggleBookmark(
    userId: string,
    item: { itemId: string; itemType: "note" | "question"; title: string; meta: string }
  ) {
    const all = readList<StoredBookmark>(STORAGE_KEYS.bookmarks);
    const idx = all.findIndex(
      (b) => b.userId === userId && b.itemId === item.itemId && b.itemType === item.itemType
    );
    if (idx >= 0) {
      all.splice(idx, 1);
      writeList(STORAGE_KEYS.bookmarks, all);
      return { success: true, bookmarked: false };
    }
    all.unshift({ id: safeId("bm"), userId, ...item, createdAt: Date.now() });
    writeList(STORAGE_KEYS.bookmarks, all);
    return { success: true, bookmarked: true };
  },

  // Admin resources
  getAdminAnalytics(): { success: boolean; analytics: AdminAnalyticsOverview } {
    const students = readList<StoredStudent>(STORAGE_KEYS.students);
    const courses = ensureSeedCourses();
    const tests = readList<PlatformMockTest>(STORAGE_KEYS.mockTests);
    const notes = readList<StudyNote>(STORAGE_KEYS.notes);
    const enrollments = readList<Enrollment>(STORAGE_KEYS.enrollments);
    const attempts = readList<TestAttempt>(STORAGE_KEYS.attempts).filter(
      (a) => a.status === "submitted"
    );
    const resets = readList<PasswordResetRequest>(STORAGE_KEYS.resets).filter(
      (r) => r.status === "pending"
    );
    const avgScorePercent =
      attempts.length > 0
        ? Math.round(
            attempts.reduce(
              (s, a) => s + (a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : a.accuracy || 0),
              0
            ) / attempts.length
          )
        : 0;
    return {
      success: true,
      analytics: {
        totalStudents: students.length,
        activeStudents: students.filter((s) => s.isActive !== false).length,
        totalCourses: courses.length,
        totalTests: tests.length,
        publishedTests: tests.filter((t) => t.isPublished !== false).length,
        totalNotes: notes.length,
        totalEnrollments: enrollments.length,
        totalAttempts: attempts.length,
        averageScorePercent: avgScorePercent,
        pendingPasswordResets: resets.length,
        courseStats: courses.map((c) => ({
          courseId: c.id,
          title: c.title,
          examCategory: c.examCategory,
          enrolledCount: enrollments.filter((e) => e.courseId === c.id).length,
          avgScorePercent: 0,
        })),
        testParticipation: tests.map((t) => {
          const tAtt = attempts.filter((a) => a.testId === t.id);
          return {
            testId: t.id,
            title: t.title,
            exam: t.exam,
            attempts: tAtt.length,
            avgAccuracy:
              tAtt.length > 0
                ? Math.round(tAtt.reduce((s, a) => s + a.accuracy, 0) / tAtt.length)
                : 0,
          };
        }),
        studentPerformance: students.map((st) => {
          const stAtt = attempts.filter((a) => a.studentId === st.id);
          return {
            studentId: st.id,
            name: st.name,
            mobile: st.mobile,
            examTarget: st.examTarget,
            attempts: stAtt.length,
            avgScorePercent:
              stAtt.length > 0
                ? Math.round(
                    stAtt.reduce(
                      (s, a) => s + (a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : 0),
                      0
                    ) / stAtt.length
                  )
                : 0,
            bestAccuracy: stAtt.length > 0 ? Math.max(...stAtt.map((a) => a.accuracy || 0)) : 0,
          };
        }),
      },
    };
  },

  getAdminStudents() {
    return {
      success: true,
      students: readList<StoredStudent>(STORAGE_KEYS.students).map(sanitizeStudent),
    };
  },

  async saveStudentAdmin(student: Partial<PlatformStudent> & { password?: string }) {
    const list = readList<StoredStudent>(STORAGE_KEYS.students);
    const digits = String(student.mobile || "").replace(/\D/g, "").slice(-10);
    const idx = list.findIndex((s) => s.id === student.id || (digits && s.mobile === digits));
    if (idx >= 0) {
      list[idx] = {
        ...list[idx],
        ...student,
        mobile: digits || list[idx].mobile,
        passwordHash: student.password
          ? await hashPassword(student.password.trim())
          : list[idx].passwordHash,
      };
    } else {
      list.unshift({
        id: safeId("student"),
        name: String(student.name || "Student").trim(),
        mobile: digits,
        email: student.email,
        role: "student",
        examTarget: normalizeExam(student.examTarget),
        className: student.className || "12th Standard",
        batchName: student.batchName || "Regular Batch",
        isActive: student.isActive !== false,
        isApproved: true,
        passwordHash: await hashPassword(String(student.password || randomHex(8))),
        registeredAt: Date.now(),
      });
    }
    writeList(STORAGE_KEYS.students, list);
    return { success: true, students: list.map(sanitizeStudent) };
  },

  toggleStudentActive(id: string, isActive: boolean) {
    const list = readList<StoredStudent>(STORAGE_KEYS.students);
    const idx = list.findIndex((s) => s.id === id);
    if (idx < 0) throw new Error("Student not found.");
    list[idx] = { ...list[idx], isActive };
    writeList(STORAGE_KEYS.students, list);
    return { success: true, student: sanitizeStudent(list[idx]) };
  },

  async resetStudentPasswordAdmin(id: string, newPassword: string) {
    const list = readList<StoredStudent>(STORAGE_KEYS.students);
    const idx = list.findIndex((s) => s.id === id);
    if (idx < 0) throw new Error("Student not found.");
    list[idx] = { ...list[idx], passwordHash: await hashPassword(newPassword.trim()) };
    writeList(STORAGE_KEYS.students, list);
    return { success: true };
  },

  deleteStudentAdmin(id: string) {
    writeList(
      STORAGE_KEYS.students,
      readList<StoredStudent>(STORAGE_KEYS.students).filter((s) => s.id !== id)
    );
    return { success: true };
  },

  getPasswordResets() {
    return { success: true, requests: readList<PasswordResetRequest>(STORAGE_KEYS.resets) };
  },

  resolvePasswordReset(id: string) {
    const list = readList<PasswordResetRequest>(STORAGE_KEYS.resets).map((r) =>
      r.id === id ? { ...r, status: "resolved" as const, resolvedAt: Date.now() } : r
    );
    writeList(STORAGE_KEYS.resets, list);
    return { success: true };
  },

  getAdminCourses() {
    return { success: true, courses: ensureSeedCourses() };
  },

  createCourse(c: Partial<Course>) {
    const list = ensureSeedCourses();
    const course: Course = {
      id: safeId("course"),
      title: String(c.title || "New Course"),
      examCategory: normalizeExam(c.examCategory),
      batchName: String(c.batchName || "Batch"),
      description: String(c.description || ""),
      subjects: c.subjects || ["Physics", "Chemistry"],
      fee: Number(c.fee) || 0,
      durationLabel: String(c.durationLabel || "Full Academic Year"),
      totalLessons: Number(c.totalLessons) || 0,
      totalTests: Number(c.totalTests) || 0,
      instructor: String(c.instructor || "Mi Marathiwala Faculty"),
      isPublished: c.isPublished !== false,
      createdAt: Date.now(),
    };
    list.unshift(course);
    writeList(STORAGE_KEYS.courses, list);
    return { success: true, course };
  },

  updateCourse(id: string, c: Partial<Course>) {
    const list = ensureSeedCourses();
    const idx = list.findIndex((x) => x.id === id);
    if (idx < 0) throw new Error("Course not found.");
    list[idx] = { ...list[idx], ...c, updatedAt: Date.now() };
    writeList(STORAGE_KEYS.courses, list);
    return { success: true, course: list[idx] };
  },

  deleteCourse(id: string) {
    writeList(
      STORAGE_KEYS.courses,
      ensureSeedCourses().filter((c) => c.id !== id)
    );
    return { success: true };
  },

  deleteEnrollment(id: string) {
    writeList(
      STORAGE_KEYS.enrollments,
      readList<Enrollment>(STORAGE_KEYS.enrollments).filter((e) => e.id !== id)
    );
    return { success: true };
  },

  getAdminMockTests() {
    return { success: true, mockTests: readList<PlatformMockTest>(STORAGE_KEYS.mockTests) };
  },

  createMockTest(t: Partial<PlatformMockTest>) {
    const list = readList<PlatformMockTest>(STORAGE_KEYS.mockTests);
    const mockTest: PlatformMockTest = {
      id: safeId("test"),
      title: String(t.title || "Mock Test"),
      exam: normalizeExam(t.exam),
      testType: t.testType || "Full-Length",
      subjects: t.subjects || ["Physics", "Chemistry"],
      chapter: t.chapter,
      courseId: t.courseId,
      durationMinutes: Number(t.durationMinutes) || 60,
      totalMarks: Number(t.totalMarks) || 100,
      positiveMarks: Number(t.positiveMarks) || 4,
      negativeMarks: Number(t.negativeMarks) || 0,
      questionCount: 0,
      isPublished: Boolean(t.isPublished),
      description: String(t.description || ""),
      createdAt: Date.now(),
    };
    list.unshift(mockTest);
    writeList(STORAGE_KEYS.mockTests, list);
    return { success: true, mockTest };
  },

  updateMockTest(id: string, t: Partial<PlatformMockTest>) {
    const list = readList<PlatformMockTest>(STORAGE_KEYS.mockTests);
    const idx = list.findIndex((x) => x.id === id);
    if (idx < 0) throw new Error("Test not found.");
    list[idx] = { ...list[idx], ...t, updatedAt: Date.now() };
    writeList(STORAGE_KEYS.mockTests, list);
    return { success: true, mockTest: list[idx] };
  },

  deleteMockTest(id: string) {
    writeList(
      STORAGE_KEYS.mockTests,
      readList<PlatformMockTest>(STORAGE_KEYS.mockTests).filter((t) => t.id !== id)
    );
    writeList(
      STORAGE_KEYS.questions,
      readList<PlatformQuestion>(STORAGE_KEYS.questions).filter((q) => q.testId !== id)
    );
    return { success: true };
  },

  addQuestionAdmin(q: Partial<PlatformQuestion>) {
    const list = readList<PlatformQuestion>(STORAGE_KEYS.questions);
    const question: PlatformQuestion = {
      id: safeId("q"),
      testId: q.testId,
      exam: normalizeExam(q.exam),
      subject: q.subject || "Physics",
      chapter: q.chapter || "General",
      difficulty: q.difficulty || "Medium",
      questionText: String(q.questionText || ""),
      options: q.options || ["A", "B", "C", "D"],
      correctOption: Number(q.correctOption) || 0,
      explanation: String(q.explanation || ""),
      formula: q.formula,
      marks: Number(q.marks) || 4,
      negativeMarks: Number(q.negativeMarks) || 0,
      createdAt: Date.now(),
    };
    list.push(question);
    writeList(STORAGE_KEYS.questions, list);
    if (question.testId) {
      const tests = readList<PlatformMockTest>(STORAGE_KEYS.mockTests);
      const tIdx = tests.findIndex((t) => t.id === question.testId);
      if (tIdx >= 0) {
        tests[tIdx].questionCount = list.filter((x) => x.testId === question.testId).length;
        writeList(STORAGE_KEYS.mockTests, tests);
      }
    }
    return { success: true, question };
  },

  deleteQuestionAdmin(id: string) {
    const list = readList<PlatformQuestion>(STORAGE_KEYS.questions);
    const target = list.find((q) => q.id === id);
    const next = list.filter((q) => q.id !== id);
    writeList(STORAGE_KEYS.questions, next);
    if (target?.testId) {
      const tests = readList<PlatformMockTest>(STORAGE_KEYS.mockTests);
      const tIdx = tests.findIndex((t) => t.id === target.testId);
      if (tIdx >= 0) {
        tests[tIdx].questionCount = next.filter((x) => x.testId === target.testId).length;
        writeList(STORAGE_KEYS.mockTests, tests);
      }
    }
    return { success: true };
  },

  createNoteAdmin(n: Partial<StudyNote>) {
    const list = readList<StudyNote>(STORAGE_KEYS.notes);
    const note: StudyNote = {
      id: safeId("note"),
      title: String(n.title || ""),
      subject: n.subject || "Physics",
      chapter: String(n.chapter || ""),
      examCategory: normalizeExam(n.examCategory),
      courseId: n.courseId,
      description: n.description,
      pdfUrl: n.pdfUrl,
      pdfDataUrl: n.pdfDataUrl,
      fileName: n.fileName,
      allowDownload: n.allowDownload !== false,
      uploadedAt: Date.now(),
    };
    list.unshift(note);
    writeList(STORAGE_KEYS.notes, list);
    const { pdfDataUrl: _omit, ...meta } = note;
    return { success: true, note: meta };
  },

  updateNoteAdmin(id: string, n: Partial<StudyNote>) {
    const list = readList<StudyNote>(STORAGE_KEYS.notes);
    const idx = list.findIndex((x) => x.id === id);
    if (idx < 0) throw new Error("Note not found.");
    list[idx] = { ...list[idx], ...n, updatedAt: Date.now() };
    writeList(STORAGE_KEYS.notes, list);
    const { pdfDataUrl: _omit, ...meta } = list[idx];
    return { success: true, note: meta };
  },

  deleteNoteAdmin(id: string) {
    writeList(
      STORAGE_KEYS.notes,
      readList<StudyNote>(STORAGE_KEYS.notes).filter((n) => n.id !== id)
    );
    return { success: true };
  },

  createAnnouncement(payload: { title: string; message: string; audience: string }) {
    const list = ensureSeedAnnouncements();
    const announcement: Announcement = {
      id: safeId("ann"),
      title: payload.title,
      message: payload.message,
      audience: payload.audience === "all" ? "all" : normalizeExam(payload.audience),
      createdBy: "Admin",
      createdAt: Date.now(),
    };
    list.unshift(announcement);
    writeList(STORAGE_KEYS.announcements, list);
    return { success: true, announcement };
  },

  deleteAnnouncement(id: string) {
    writeList(
      STORAGE_KEYS.announcements,
      ensureSeedAnnouncements().filter((a) => a.id !== id)
    );
    return { success: true };
  },
};
